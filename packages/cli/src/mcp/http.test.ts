/**
 * Remote MCP (Streamable HTTP) tests — what only exists over HTTP: authentication, the
 * OAuth discovery hint, session binding, `?allow=` narrowing, origin checks and secret
 * refs that live in memory. The protocol behaviour shared with stdio is covered by
 * `mcp.test.ts`, which runs its server suite over both transports.
 */
import { beforeAll, describe, expect, test } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TruoClient } from "../../../sdk/src/index.ts";
import { buildCatalog } from "./catalog.ts";
import {
  apiCredentialVerifier,
  createRemoteMcp,
  effectiveAllow,
  type CredentialVerifier,
  type RemoteMcpOptions,
} from "./http.ts";

beforeAll(() => {
  // Anything that would touch the CLI profile lands in a throwaway dir.
  process.env["TRUO_CONFIG_DIR"] = mkdtempSync(join(tmpdir(), "truo-mcp-http-test-"));
});

const RESOURCE = "https://mcp.example.test/mcp";
const METADATA = "https://mcp.example.test/.well-known/oauth-protected-resource";

function fakeClient(responses: Record<string, unknown> = {}) {
  const calls: string[] = [];
  const client = {
    request: async (operationId: string) => {
      calls.push(operationId);
      if (operationId in responses) return { data: responses[operationId], status: 200, headers: new Headers() };
      return { data: { object: "ok", operationId }, status: 200, headers: new Headers() };
    },
    operations: { wait: async () => ({ object: "operation", status: "succeeded" }) },
    baseUrl: "https://api.example.test",
  } as unknown as TruoClient;
  return { client, calls };
}

/** Token → scopes. Unknown tokens are invalid. */
function verifierFor(table: Record<string, { account: string; scopes: string[] }>, client: TruoClient): CredentialVerifier {
  return async (token) => {
    const hit = table[token];
    if (!hit) return null;
    return {
      client,
      principal: { accountId: hit.account, credentialId: `key_${token}`, credentialType: "api_key", scopes: hit.scopes },
    };
  };
}

function remote(verify: CredentialVerifier, extra: Partial<RemoteMcpOptions> = {}) {
  return createRemoteMcp({
    verify,
    resourceUrl: RESOURCE,
    authorizationServers: ["https://idp.example.test"],
    serverVersion: "0.0.0-test",
    probe: async () => null,
    ...extra,
  });
}

function post(
  server: ReturnType<typeof createRemoteMcp>,
  body: unknown,
  opts: { token?: string | null; session?: string | null; query?: string; headers?: Record<string, string> } = {},
) {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
    ...(opts.token === null ? {} : { authorization: `Bearer ${opts.token ?? "good"}` }),
    ...(opts.session ? { "mcp-session-id": opts.session } : {}),
    ...(opts.headers ?? {}),
  };
  return server.fetch(new Request(`${RESOURCE}${opts.query ?? ""}`, { method: "POST", headers, body: JSON.stringify(body) }));
}

const INIT = { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } };

async function open(server: ReturnType<typeof createRemoteMcp>, token = "good", query = ""): Promise<string> {
  const res = await post(server, INIT, { token, query });
  expect(res.status).toBe(200);
  const id = res.headers.get("mcp-session-id");
  expect(id).toBeTruthy();
  return id!;
}

async function toolNames(server: ReturnType<typeof createRemoteMcp>, session: string, token = "good") {
  const res = await post(server, { jsonrpc: "2.0", id: 2, method: "tools/list" }, { token, session });
  const body = (await res.json()) as { result: { tools: { name: string; inputSchema: { properties: { action?: { enum: string[] } } } }[] } };
  return body.result.tools;
}

const vpsActions = (tools: Awaited<ReturnType<typeof toolNames>>) =>
  tools.find((t) => t.name === "truo_vps")!.inputSchema.properties.action!.enum;

describe("authentication", () => {
  const { client } = fakeClient();
  const server = remote(verifierFor({ good: { account: "acct_1", scopes: ["vps:read", "vps:write"] } }, client));

  test("no credential: 401 with the protected resource metadata hint", async () => {
    const res = await post(server, INIT, { token: null });
    expect(res.status).toBe(401);
    expect(res.headers.get("www-authenticate")).toBe(`Bearer resource_metadata="${METADATA}", scope="truo:account:read"`);
  });

  test("invalid credential: 401 invalid_token", async () => {
    const res = await post(server, INIT, { token: "nope" });
    expect(res.status).toBe(401);
    const h = res.headers.get("www-authenticate")!;
    expect(h).toContain(`resource_metadata="${METADATA}"`);
    expect(h).toContain('error="invalid_token"');
  });

  test("verifier unavailable: 503, not 401 (a valid token must not be thrown away)", async () => {
    const down = remote(async () => {
      throw new Error("api down");
    });
    const res = await post(down, INIT);
    expect(res.status).toBe(503);
  });

  test("protected resource metadata (RFC 9728) points at the authorization server", async () => {
    for (const path of ["/.well-known/oauth-protected-resource", "/.well-known/oauth-protected-resource/mcp"]) {
      const res = await server.fetch(new Request(`https://mcp.example.test${path}`));
      expect(res.status).toBe(200);
      const meta = (await res.json()) as { resource: string; authorization_servers: string[]; scopes_supported: string[] };
      expect(meta.resource).toBe(RESOURCE);
      expect(meta.authorization_servers).toEqual(["https://idp.example.test"]);
      // Named as the authorization server issues them (truo:<resource>:<action>).
      expect(meta.scopes_supported).toContain("truo:vps:write");
      expect(meta.scopes_supported).toContain("truo:account:read");
      expect(meta.scopes_supported.every((s) => s.startsWith("truo:"))).toBe(true);
    }
  });

  test("a request on an alias host gets that alias as its resource; an unknown host gets the canonical one", async () => {
    const ALIAS = "https://old.example.test/mcp";
    const dual = remote(verifierFor({}, client), { resourceUrlAliases: [ALIAS] });
    const metaOf = async (req: Request) => ((await (await dual.fetch(req)).json()) as { resource: string }).resource;

    expect(await metaOf(new Request("https://old.example.test/.well-known/oauth-protected-resource"))).toBe(ALIAS);
    expect(await metaOf(new Request("https://mcp.example.test/.well-known/oauth-protected-resource"))).toBe(RESOURCE);
    // Behind the proxy the URL carries the internal host: the Host header decides.
    expect(await metaOf(new Request("http://10.0.0.5:8080/.well-known/oauth-protected-resource", { headers: { host: "old.example.test" } }))).toBe(ALIAS);
    expect(await metaOf(new Request("https://evil.example.test/.well-known/oauth-protected-resource"))).toBe(RESOURCE);

    const anon = await dual.fetch(new Request(ALIAS, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }));
    expect(anon.status).toBe(401);
    expect(anon.headers.get("www-authenticate")).toContain('resource_metadata="https://old.example.test/.well-known/oauth-protected-resource"');
  });

  test("an alias on another path is refused at start", () => {
    expect(() => remote(verifierFor({}, client), { resourceUrlAliases: ["https://old.example.test/other"] })).toThrow(/same path/);
  });
});

describe("scopes", () => {
  const readonlyVps = [...buildCatalog({ allow: [], toolsets: [], entitled: null }).get("truo_vps")!.actions.keys()];
  const writeVps = [...buildCatalog({ allow: ["vps:write"], toolsets: [], entitled: null }).get("truo_vps")!.actions.keys()];

  test("read-only by default, even when the credential could write", async () => {
    const { client } = fakeClient();
    const server = remote(verifierFor({ good: { account: "a", scopes: ["vps:read", "vps:write"] } }, client));
    const session = await open(server);
    expect(vpsActions(await toolNames(server, session)).sort()).toEqual(readonlyVps.sort());
  });

  test("asked for and held: the writes appear", async () => {
    const { client } = fakeClient();
    const server = remote(verifierFor({ good: { account: "a", scopes: ["vps:read", "vps:write"] } }, client));
    const session = await open(server, "good", "?allow=vps:write");
    expect(vpsActions(await toolNames(server, session)).sort()).toEqual(writeVps.sort());
  });

  test("asked for but NOT held by the credential: the write tool actions do not appear", async () => {
    const { client } = fakeClient();
    const server = remote(verifierFor({ good: { account: "a", scopes: ["vps:read", "dns:write"] } }, client));
    const session = await open(server, "good", "?allow=vps:write,dns:write");
    const actions = vpsActions(await toolNames(server, session));
    expect(actions.sort()).toEqual(readonlyVps.sort());
    for (const a of writeVps.filter((x) => !readonlyVps.includes(x))) expect(actions).not.toContain(a);
  });

  test("allow=* and unknown resources are refused", async () => {
    const { client } = fakeClient();
    const server = remote(verifierFor({ good: { account: "a", scopes: ["vps:write"] } }, client));
    expect((await post(server, INIT, { query: "?allow=*" })).status).toBe(400);
    expect((await post(server, INIT, { query: "?allow=nuclear:write" })).status).toBe(400);
  });

  test("effectiveAllow never widens either side", () => {
    expect(effectiveAllow([], ["vps:write"])).toEqual([]);
    expect(effectiveAllow(["vps:write"], [])).toEqual([]);
    expect(effectiveAllow(["vps:*"], ["vps:write"])).toEqual(["vps:write"]);
    expect(effectiveAllow(["vps:write", "dns:write"], ["dns:write"])).toEqual(["dns:write"]);
  });
});

describe("sessions", () => {
  const { client } = fakeClient();
  const table = {
    good: { account: "acct_1", scopes: ["vps:read", "vps:write"] },
    other: { account: "acct_2", scopes: ["vps:read", "vps:write"] },
  };

  test("a request without a session id is refused", async () => {
    const server = remote(verifierFor(table, client));
    const res = await post(server, { jsonrpc: "2.0", id: 2, method: "tools/list" });
    expect(res.status).toBe(400);
  });

  test("a session only works with the credential that opened it", async () => {
    const server = remote(verifierFor(table, client));
    const session = await open(server, "good");
    const res = await post(server, { jsonrpc: "2.0", id: 2, method: "tools/list" }, { token: "other", session });
    expect(res.status).toBe(404);
  });

  test("DELETE ends the session", async () => {
    const server = remote(verifierFor(table, client));
    const session = await open(server);
    const del = await server.fetch(new Request(RESOURCE, { method: "DELETE", headers: { authorization: "Bearer good", "mcp-session-id": session } }));
    expect(del.status).toBe(204);
    const res = await post(server, { jsonrpc: "2.0", id: 2, method: "tools/list" }, { session });
    expect(res.status).toBe(404);
  });

  test("idle sessions expire", async () => {
    let t = 1_000_000;
    const server = remote(verifierFor(table, client), { now: () => t, sessionIdleMs: 60_000 });
    const session = await open(server);
    t += 61_000;
    expect((await post(server, { jsonrpc: "2.0", id: 2, method: "tools/list" }, { session })).status).toBe(404);
  });

  test("notifications only: 202 with no body", async () => {
    const server = remote(verifierFor(table, client));
    const session = await open(server);
    const res = await post(server, { jsonrpc: "2.0", method: "notifications/initialized" }, { session });
    expect(res.status).toBe(202);
  });

  test("unsupported protocol version header: 400", async () => {
    const server = remote(verifierFor(table, client));
    const session = await open(server);
    const res = await post(server, { jsonrpc: "2.0", id: 2, method: "tools/list" }, { session, headers: { "mcp-protocol-version": "1999-01-01" } });
    expect(res.status).toBe(400);
  });

  test("GET has no stream: 405", async () => {
    const server = remote(verifierFor(table, client));
    const res = await server.fetch(new Request(RESOURCE, { headers: { authorization: "Bearer good" } }));
    expect(res.status).toBe(405);
  });

  test("a browser origin that is not allowed is refused; an allowed one passes", async () => {
    const server = remote(verifierFor(table, client), { allowedOrigins: ["https://truo.ai"] });
    expect((await post(server, INIT, { headers: { origin: "https://evil.example" } })).status).toBe(403);
    expect((await post(server, INIT, { headers: { origin: "https://truo.ai" } })).status).toBe(200);
  });

  test("the session cap per credential drops the oldest session", async () => {
    const server = remote(verifierFor(table, client), { maxSessionsPerCredential: 2 });
    const first = await open(server);
    await open(server);
    await open(server);
    expect(server.sessionCount()).toBe(2);
    expect((await post(server, { jsonrpc: "2.0", id: 2, method: "tools/list" }, { session: first })).status).toBe(404);
  });
});

describe("confirmations and secrets across principals", () => {
  const call = (args: Record<string, unknown>) => ({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "truo_vps", arguments: args } });

  function destructiveArgs() {
    const catalog = buildCatalog({ allow: ["vps:write"], toolsets: [], entitled: null });
    const d = [...catalog.get("truo_vps")!.actions.values()].find((a) => a.danger === "destructive")!;
    const params: Record<string, unknown> = {};
    for (const name of d.pathParams.slice(1)) params[name] = "x";
    for (const q of d.queryParams) if (q.required) params[q.name] = q.schema.enum?.[0] ?? "x";
    const props = d.bodySchema?.properties ?? {};
    for (const name of d.bodySchema?.required ?? []) {
      const s = props[name]!;
      params[name] = s.enum?.[0] ?? (s.type === "number" || s.type === "integer" ? 1 : s.type === "boolean" ? true : "x");
    }
    return { action: d.action, service_id: "svc_1", params };
  }

  test("a confirmation token minted in one principal's session is refused in another's", async () => {
    const { client, calls } = fakeClient();
    const server = remote(
      verifierFor(
        { alice: { account: "acct_1", scopes: ["vps:write"] }, bob: { account: "acct_2", scopes: ["vps:write"] } },
        client,
      ),
    );
    const a = await open(server, "alice", "?allow=vps:write");
    const b = await open(server, "bob", "?allow=vps:write");
    const args = destructiveArgs();

    const first = await post(server, call(args), { token: "alice", session: a });
    const parsed = JSON.parse(((await first.json()) as { result: { content: { text: string }[] } }).result.content[0]!.text) as { confirmation_token: string };
    expect(calls.length).toBe(0);

    const stolen = await post(server, call({ ...args, confirmation_token: parsed.confirmation_token }), { token: "bob", session: b });
    expect(((await stolen.json()) as { result: { isError?: boolean } }).result.isError).toBe(true);
    expect(calls.length).toBe(0);

    const own = await post(server, call({ ...args, confirmation_token: parsed.confirmation_token }), { token: "alice", session: a });
    expect(((await own.json()) as { result: { isError?: boolean } }).result.isError).toBeUndefined();
    expect(calls.length).toBe(1);
  });

  test("secret refs live in the session, are revealed once over HTTP, never to another credential", async () => {
    const { client } = fakeClient({ "vps.get": { object: "vps", id: "svc_1", password: "topsecret" } });
    const server = remote(
      verifierFor({ good: { account: "acct_1", scopes: ["vps:read"] }, other: { account: "acct_2", scopes: ["vps:read"] } }, client),
    );
    const session = await open(server);
    const other = await open(server, "other");
    const res = await post(server, call({ action: "get", service_id: "svc_1" }), { session });
    const text = ((await res.json()) as { result: { content: { text: string }[] } }).result.content[0]!.text;
    expect(text).not.toContain("topsecret");
    expect(text).not.toContain("truo secret reveal");
    const ref = (JSON.parse(text) as { secret_refs: string[] }).secret_refs[0]!;

    const reveal = (token: string, sid: string) =>
      server.fetch(
        new Request(`${RESOURCE}/secret-refs/reveal`, {
          method: "POST",
          headers: { authorization: `Bearer ${token}`, "mcp-session-id": sid, "content-type": "application/json" },
          body: JSON.stringify({ ref }),
        }),
      );
    expect((await reveal("other", other)).status).toBe(404);
    const ok = await reveal("good", session);
    expect(ok.status).toBe(200);
    expect(((await ok.json()) as { value: string }).value).toBe("topsecret");
    expect((await reveal("good", session)).status).toBe(404);

    // Not on disk: the CLI's file store never saw it.
    const { revealSecretRef } = await import("./scrub.ts");
    expect(revealSecretRef(ref)).toBeNull();
  });
});

describe("apiCredentialVerifier", () => {
  const fakeFetch =
    (status: number, body: unknown): typeof fetch =>
    (async () =>
      new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } })) as unknown as typeof fetch;

  test("a credential the API knows becomes a principal with its scopes", async () => {
    const verify = apiCredentialVerifier({
      baseUrl: "https://api.example.test",
      fetch: fakeFetch(200, {
        object: "account",
        id: "acct_9",
        credential: { object: "credential", id: "key_9", type: "api_key", scopes: ["dns:read", "dns:write"], service_allowlist: [] },
      }),
    });
    const v = await verify("tc_test_whatever");
    expect(v?.principal).toEqual({ accountId: "acct_9", credentialId: "key_9", credentialType: "api_key", scopes: ["dns:read", "dns:write"] });
  });

  test("401 from the API: invalid credential", async () => {
    const verify = apiCredentialVerifier({
      baseUrl: "https://api.example.test",
      fetch: fakeFetch(401, { error: { type: "authentication_error", code: "invalid_credentials", message: "no" } }),
    });
    expect(await verify("tc_test_bad")).toBeNull();
  });

  test("a key without account:read gets a 403 insufficient_scope naming the scope", async () => {
    const verify = apiCredentialVerifier({
      baseUrl: "https://api.example.test",
      fetch: fakeFetch(403, { error: { type: "permission_error", code: "insufficient_scope", message: "needs account:read" } }),
    });
    const server = remote(verify);
    const res = await post(server, INIT, { token: "tc_test_narrow" });
    expect(res.status).toBe(403);
    const h = res.headers.get("www-authenticate")!;
    expect(h).toContain('error="insufficient_scope"');
    expect(h).toContain('scope="truo:account:read"');
  });

  test("an empty token never falls back to TRUO_TOKEN from the environment", async () => {
    process.env["TRUO_TOKEN"] = "tc_test_from_env";
    let called = false;
    const verify = apiCredentialVerifier({
      baseUrl: "https://api.example.test",
      fetch: (async () => {
        called = true;
        return new Response("{}", { status: 200 });
      }) as unknown as typeof fetch,
    });
    expect(await verify("")).toBeNull();
    expect(called).toBe(false);
    delete process.env["TRUO_TOKEN"];
  });
});


describe("OAuth access tokens from login.truo.cloud", () => {
  // The public API answers GET /v1/account for an OAuth token as a `session` credential
  // carrying exactly the consented scopes; a device-flow session has only the bootstrap
  // scopes; a token for another audience is a 401 there.
  const accountFor = (scopes: string[]) => ({
    object: "account",
    id: "cus_7",
    credential: { object: "credential", id: null, type: "session", scopes, service_allowlist: [] },
  });
  const fetchFor = (byToken: Record<string, { status: number; body: unknown }>): typeof fetch =>
    (async (input: string | URL | Request, init?: RequestInit) => {
      const auth = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined)).get("authorization") ?? "";
      const hit = byToken[auth.replace(/^Bearer /, "")] ?? { status: 401, body: { error: { type: "authentication_error", code: "invalid_credentials", message: "no" } } };
      return new Response(JSON.stringify(hit.body), { status: hit.status, headers: { "content-type": "application/json" } });
    }) as unknown as typeof fetch;

  const verify = apiCredentialVerifier({
    baseUrl: "https://api.example.test",
    fetch: fetchFor({
      oauth_dns: { status: 200, body: accountFor(["account:read", "dns:read", "dns:write"]) },
      device_session: { status: 200, body: accountFor(["account:read", "apikeys:read", "apikeys:write"]) },
    }),
  });
  const server = remote(verify);

  test("the verifier maps an OAuth token to a session principal with its scopes", async () => {
    const v = await verify("oauth_dns");
    expect(v?.principal).toEqual({ accountId: "cus_7", credentialId: null, credentialType: "session", scopes: ["account:read", "dns:read", "dns:write"] });
  });

  test("allow within the consented scopes opens a session with those writes", async () => {
    const res = await post(server, INIT, { token: "oauth_dns", query: "?allow=dns:write" });
    expect(res.status).toBe(200);
  });

  test("allow beyond the consented scopes is a 403 step-up naming the full set", async () => {
    const res = await post(server, INIT, { token: "oauth_dns", query: "?allow=dns:write,vps:write" });
    expect(res.status).toBe(403);
    const h = res.headers.get("www-authenticate")!;
    expect(h).toContain(`resource_metadata="${METADATA}"`);
    expect(h).toContain('error="insufficient_scope"');
    const scope = /scope="([^"]+)"/.exec(h)![1]!.split(" ");
    expect(scope).toContain("truo:account:read");
    expect(scope).toContain("truo:dns:write");
    expect(scope).toContain("truo:vps:write");
  });

  test("a device-flow session can read but asking for writes is a step-up", async () => {
    expect((await post(server, INIT, { token: "device_session" })).status).toBe(200);
    expect((await post(server, INIT, { token: "device_session", query: "?allow=dns:write" })).status).toBe(403);
  });

  test("a token for another audience (API says 401) is a 401 invalid_token", async () => {
    const res = await post(server, INIT, { token: "oauth_for_someone_else" });
    expect(res.status).toBe(401);
    expect(res.headers.get("www-authenticate")!).toContain('error="invalid_token"');
  });

  test("API keys still narrow silently: asking for more than the key has is not an error", async () => {
    const keys = remote(
      apiCredentialVerifier({
        baseUrl: "https://api.example.test",
        fetch: fetchFor({
          tc_key: { status: 200, body: { object: "account", id: "cus_7", credential: { object: "credential", id: "key_1", type: "api_key", scopes: ["dns:write"], service_allowlist: [] } } },
        }),
      }),
    );
    expect((await post(keys, INIT, { token: "tc_key", query: "?allow=dns:write,vps:write" })).status).toBe(200);
  });

  test("effective writes stay within the token: allow is narrowed to the consented scopes", () => {
    expect(effectiveAllow(["dns:write", "vps:write"], ["account:read", "dns:write"])).toEqual(["dns:write"]);
  });
});

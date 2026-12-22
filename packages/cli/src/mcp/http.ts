/**
 * The remote MCP server (`mcp.truo.cloud`): the same catalog and the same guards as
 * `truo mcp serve`, over the MCP Streamable HTTP transport, for many principals at once.
 *
 * What changes against stdio, and why:
 *
 * - **Who the server acts for comes from the request, not from a profile.** Every request
 *   carries `Authorization: Bearer <credential>`. The credential is verified against the
 *   public API itself (`GET /v1/account`), which is the single place that knows what a
 *   credential may do. The API stays the enforcement point: the MCP server only narrows.
 * - **Read-only by default still holds.** Writes are exposed only if the client asks for
 *   them in the URL (`/mcp?allow=dns:write`, the remote twin of `--allow`) AND the
 *   credential has them. A key with every write scope still gets a read-only session
 *   unless the connection asks for more; asking for more than the key has is silently
 *   narrowed, never widened.
 * - **Sessions are bound to the credential.** A session id only works with the exact
 *   credential that opened it (compared by hash). Confirmation tokens carry the
 *   principal, so a token minted for one session never validates in another.
 * - **Secret refs live in memory, per session** (there is no customer disk), single use,
 *   15 minutes, redeemable only over a plain HTTP call with the same credential — never
 *   through an MCP tool, so the model cannot redeem one.
 * - **Unauthenticated requests get the OAuth discovery hint** (RFC 9728 protected
 *   resource metadata in `WWW-Authenticate`), so standard MCP clients can find the
 *   authorization server by themselves.
 *
 * Zero dependencies, web-standard `Request`/`Response`: it runs under `Bun.serve`, Deno,
 * or any fetch-style host, and tests call it without opening a port.
 */
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { TruoClient, TruoError } from "../../../sdk/src/index.ts";
import { TOOLSETS } from "../generated/toolsets.ts";
import { scopeAllowed } from "./catalog.ts";
import { probeEntitlements } from "./entitlements.ts";
import { dispatchRpc, RPC, type MethodHandler, type RpcResponse } from "./rpc.ts";
import { createMcpHandlers } from "./server.ts";
import { memorySecretRefStore, type SecretRefStore } from "./scrub.ts";

export const SUPPORTED_PROTOCOL_VERSIONS = ["2024-11-05", "2025-03-26", "2025-06-18"];

// ── Credentials ──────────────────────────────────────────────────────────────

export interface Principal {
  /** The TruoCloud account the credential belongs to. */
  accountId: string;
  /** API key id, or null for a session credential. */
  credentialId: string | null;
  credentialType: "api_key" | "session";
  /** What the API says this credential may do. */
  scopes: string[];
}

export interface VerifiedCredential {
  principal: Principal;
  /** A client that calls the API AS this credential. */
  client: TruoClient;
}

/**
 * Returns null when the credential is not valid (the API said 401/403). Throws when the
 * answer is unknown (the API is down): that is a 503, not a 401 — telling a client its
 * valid token is invalid makes it throw the token away.
 */
export type CredentialVerifier = (token: string) => Promise<VerifiedCredential | null>;

/** The credential is valid but cannot even say who it is: it lacks `account:read`. */
export class CredentialScopeError extends Error {
  constructor(readonly scope: string) {
    super(`The credential needs the ${scope} scope.`);
  }
}

export interface ApiVerifierOptions {
  /** Default: the SDK default (`https://api.truo.cloud`). */
  baseUrl?: string;
  fetch?: typeof globalThis.fetch;
  userAgent?: string;
}

/**
 * Verifies a credential by asking the public API who it is. Works with anything the API
 * accepts as a Bearer: `tc_live_…` keys, and OAuth access tokens from login.truo.cloud
 * issued for this resource (the API maps their `truo:*` scopes; see
 * packages/mcp-remote/AUTH-DESIGN.md). An OAuth token comes back as `type: session`
 * with exactly the scopes the person consented to.
 */
export function apiCredentialVerifier(options: ApiVerifierOptions = {}): CredentialVerifier {
  return async (token) => {
    // Never let the SDK fall back to TRUO_TOKEN from the environment: the server must
    // act with the caller's credential or not at all.
    if (!token) return null;
    const client = new TruoClient({
      token,
      ...(options.baseUrl ? { baseUrl: options.baseUrl } : {}),
      ...(options.fetch ? { fetch: options.fetch } : {}),
      userAgent: options.userAgent ?? "truo-mcp-remote",
      // Verification sits in front of every new session: fail fast into a 503 instead of
      // holding the client through the SDK's retry backoff.
      maxRetries: 0,
      timeoutMs: 10_000,
    });
    try {
      const account = await client.account.get();
      return {
        client,
        principal: {
          accountId: String(account.id),
          credentialId: account.credential?.id ?? null,
          credentialType: account.credential?.type ?? "api_key",
          scopes: account.credential?.scopes ?? [],
        },
      };
    } catch (err) {
      if (err instanceof TruoError && err.status === 403 && err.code === "insufficient_scope") {
        throw new CredentialScopeError("account:read");
      }
      if (err instanceof TruoError && (err.status === 401 || err.status === 403)) return null;
      throw err;
    }
  };
}

// ── Scope narrowing ──────────────────────────────────────────────────────────

/** Prefix of the public API scopes inside an OAuth token from login.truo.cloud. */
export const OAUTH_SCOPE_PREFIX = "truo:";

/** The scope every credential needs: without it the server cannot tell who it is. */
export const BASE_SCOPE = "account:read";

/** Scopes as the authorization server names them (`truo:dns:write`). */
export function oauthScopes(scopes: string[]): string[] {
  return scopes.map((s) => `${OAUTH_SCOPE_PREFIX}${s}`);
}

/** Every scope an exposed action can require (read and write), plus `account:read`. */
function allScopes(): string[] {
  const out = new Set<string>([BASE_SCOPE]);
  for (const spec of Object.values(TOOLSETS)) {
    for (const action of Object.values(spec.actions)) {
      if (action.scope) out.add(action.scope);
    }
  }
  return [...out].sort();
}

/** Every write scope an exposed action can require, taken from the generated catalog. */
function allWriteScopes(): string[] {
  const out = new Set<string>();
  for (const spec of Object.values(TOOLSETS)) {
    for (const action of Object.values(spec.actions)) {
      if (!action.readonly && action.scope) out.add(action.scope);
    }
  }
  return [...out].sort();
}

export class AllowParamError extends Error {}

/** Parses `?allow=` / `?toolsets=` with the same rules as the CLI flags. */
export function parseConnectionParams(url: URL): { requestedAllow: string[]; toolsets: string[] } {
  const list = (name: string) =>
    url.searchParams
      .getAll(name)
      .flatMap((v) => v.split(","))
      .map((s) => s.trim())
      .filter(Boolean);
  const requestedAllow = list("allow");
  const toolsets = list("toolsets");
  for (const scope of requestedAllow) {
    if (scope === "*") throw new AllowParamError("allow=* is not accepted: name the write scopes the agent needs, e.g. allow=dns:write.");
    const [resource] = scope.split(":");
    if (!resource || !(resource in TOOLSETS)) {
      throw new AllowParamError(`allow=${scope}: unknown resource. Available: ${Object.keys(TOOLSETS).join(", ")}.`);
    }
  }
  for (const t of toolsets) {
    if (!(t in TOOLSETS)) throw new AllowParamError(`toolsets=${t}: unknown toolset. Available: ${Object.keys(TOOLSETS).join(", ")}.`);
  }
  return { requestedAllow, toolsets };
}

/**
 * The session's write scopes: what the connection asked for, intersected with what the
 * credential holds, expanded to concrete scopes. Never wider than either side.
 */
export function effectiveAllow(requested: string[], credentialScopes: string[]): string[] {
  if (!requested.length) return [];
  return allWriteScopes().filter((scope) => scopeAllowed(scope, requested) && scopeAllowed(scope, credentialScopes));
}

/**
 * Write scopes the connection asked for that the credential does not hold. For an API
 * key this is narrowed silently (keys are minted once, there is no step-up). For an
 * OAuth/session credential it becomes a 403 `insufficient_scope` naming what is needed,
 * so a standard MCP client can ask the person to authorize the extra scopes.
 */
export function missingAllow(requested: string[], credentialScopes: string[]): string[] {
  if (!requested.length) return [];
  return allWriteScopes().filter((scope) => scopeAllowed(scope, requested) && !scopeAllowed(scope, credentialScopes));
}

// ── Server ───────────────────────────────────────────────────────────────────

export interface RemoteMcpOptions {
  verify: CredentialVerifier;
  /** Canonical public URL of the MCP endpoint, e.g. `https://mcp.truo.cloud/mcp`. */
  resourceUrl: string;
  /**
   * Other public URLs that reach this same server (same path, another host), e.g. the
   * previous address kept alive for clients that stored it. A request that comes in on
   * an alias host gets that alias as its resource in the metadata and the challenges,
   * so the client still sees a resource that matches the URL it connected to.
   */
  resourceUrlAliases?: string[];
  /** OAuth authorization servers that issue tokens for this resource. */
  authorizationServers: string[];
  serverVersion: string;
  /**
   * Browser origins allowed to call the server (DNS-rebinding guard). Requests without
   * an `Origin` header (servers, CLIs, desktop clients) are not affected.
   */
  allowedOrigins?: string[];
  /** Idle time after which a session is dropped. Default 30 min. */
  sessionIdleMs?: number;
  /** Open sessions per credential. Default 10. */
  maxSessionsPerCredential?: number;
  /** Open sessions in the process. Default 2000. */
  maxSessions?: number;
  /** Entitlement probe; injected in tests. */
  probe?: (client: TruoClient) => Promise<string[] | null>;
  docsUrl?: string;
  now?: () => number;
  /** Secret ref TTL. Default 15 min. */
  secretRefTtlMs?: number;
}

interface Session {
  id: string;
  tokenHash: Buffer;
  principal: Principal;
  handlers: Record<string, MethodHandler>;
  refs: SecretRefStore;
  lastSeen: number;
  /** Requests of one session run one at a time, like stdio: tool side effects never interleave. */
  queue: Promise<unknown>;
}

const hashToken = (token: string): Buffer => createHash("sha256").update(token).digest();

const sameHash = (a: Buffer, b: Buffer): boolean => a.length === b.length && timingSafeEqual(a, b);

function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...headers },
  });
}

const rpcError = (status: number, code: number, message: string, headers: Record<string, string> = {}): Response =>
  json({ jsonrpc: "2.0", id: null, error: { code, message } }, status, headers);

function bearer(req: Request): string | null {
  const raw = req.headers.get("authorization") ?? "";
  const m = /^Bearer\s+(\S+)\s*$/i.exec(raw);
  return m ? m[1]! : null;
}

const SECRET_REF_NOTE =
  "Credentials were replaced by secret_ref values. They are NOT retrievable by you: the person " +
  "can reveal each one, once, within 15 minutes, from the application that connected this server.";

export interface RemoteMcp {
  fetch: (req: Request) => Promise<Response>;
  /** Open sessions; for health and tests. */
  sessionCount: () => number;
}

export function createRemoteMcp(options: RemoteMcpOptions): RemoteMcp {
  const now = options.now ?? Date.now;
  const idleMs = options.sessionIdleMs ?? 30 * 60_000;
  const perCredential = options.maxSessionsPerCredential ?? 10;
  const maxSessions = options.maxSessions ?? 2000;
  const probe = options.probe ?? probeEntitlements;
  const sessions = new Map<string, Session>();

  const resource = new URL(options.resourceUrl);
  const aliases = (options.resourceUrlAliases ?? []).filter((a) => a !== options.resourceUrl);
  for (const alias of aliases) {
    if (new URL(alias).pathname !== resource.pathname) {
      throw new Error(`Resource alias ${alias} must use the same path as ${options.resourceUrl}.`);
    }
  }
  // Public URLs by host. Only hosts listed here are ever echoed back, so a forged
  // Host header can do no more than pick another of our own addresses.
  const byHost = new Map<string, string>([options.resourceUrl, ...aliases].map((u) => [new URL(u).host.toLowerCase(), u]));
  /** The public URL the request came in on; the canonical one when the host is unknown. */
  const resourceFor = (req: Request): string => {
    const forwarded = (req.headers.get("x-forwarded-host") ?? "").split(",")[0]!.trim();
    const host = (forwarded || req.headers.get("host") || new URL(req.url).host).toLowerCase();
    return byHost.get(host) ?? options.resourceUrl;
  };
  const challenge = (req: Request, error?: string, description?: string, scope?: string[]): Record<string, string> => ({
    "www-authenticate":
      `Bearer resource_metadata="${new URL(resourceFor(req)).origin}/.well-known/oauth-protected-resource"` +
      (scope?.length ? `, scope="${oauthScopes(scope).join(" ")}"` : "") +
      (error ? `, error="${error}"` : "") +
      (description ? `, error_description="${description.replace(/"/g, "'")}"` : ""),
  });

  const sweep = () => {
    const t = now();
    for (const [id, s] of sessions) if (t - s.lastSeen > idleMs) sessions.delete(id);
  };

  const protectedResourceMetadata = (req: Request) => ({
    resource: resourceFor(req),
    authorization_servers: options.authorizationServers,
    bearer_methods_supported: ["header"],
    // Named as the authorization server issues them, so a client can request them as-is.
    scopes_supported: oauthScopes(allScopes()),
    resource_name: "TruoCloud MCP",
    resource_documentation: options.docsUrl ?? "https://docs.truo.cloud/mcp",
  });

  /** Resolves the session for a request that is not `initialize`. */
  const sessionFor = (req: Request, token: string): Session | Response => {
    const id = req.headers.get("mcp-session-id");
    if (!id) return rpcError(400, RPC.INVALID_REQUEST, "Missing Mcp-Session-Id header. Send initialize first.");
    const found = sessions.get(id);
    if (found && now() - found.lastSeen > idleMs) sessions.delete(id);
    const session = sessions.get(id);
    // Unknown, expired, or opened by another credential: all look the same from outside,
    // and 404 tells a well-behaved client to start a new session.
    if (!session || !sameHash(session.tokenHash, hashToken(token))) {
      return rpcError(404, RPC.INVALID_REQUEST, "Session not found. Start a new one with initialize.");
    }
    session.lastSeen = now();
    return session;
  };

  const openSession = async (req: Request, token: string): Promise<Session | Response> => {
    let params;
    try {
      params = parseConnectionParams(new URL(req.url));
    } catch (err) {
      if (err instanceof AllowParamError) return rpcError(400, RPC.INVALID_PARAMS, err.message);
      throw err;
    }

    let verified: VerifiedCredential | null;
    try {
      verified = await options.verify(token);
    } catch (err) {
      if (err instanceof CredentialScopeError) {
        return rpcError(403, RPC.INVALID_REQUEST, err.message, challenge(req, "insufficient_scope", undefined, [err.scope]));
      }
      return rpcError(503, RPC.INTERNAL, "Could not verify the credential right now. Retry shortly.", { "retry-after": "5" });
    }
    if (!verified) return rpcError(401, RPC.INVALID_REQUEST, "Invalid credential.", challenge(req, "invalid_token", "The credential is invalid, revoked or expired."));

    sweep();
    const tokenHash = hashToken(token);
    const mine = [...sessions.values()].filter((s) => sameHash(s.tokenHash, tokenHash));
    if (mine.length >= perCredential) {
      // Drop the oldest instead of refusing: a client that lost its session id must be
      // able to open a new one without waiting 30 minutes.
      mine.sort((a, b) => a.lastSeen - b.lastSeen);
      sessions.delete(mine[0]!.id);
    }
    if (sessions.size >= maxSessions) return rpcError(503, RPC.INTERNAL, "Server busy. Retry shortly.", { "retry-after": "30" });

    const { principal, client } = verified;
    if (principal.credentialType === "session") {
      const missing = missingAllow(params.requestedAllow, principal.scopes);
      if (missing.length) {
        // Step-up: name everything this connection needs, not only the gap, so the
        // client can request one consistent set from the authorization server.
        const needed = [BASE_SCOPE, ...effectiveAllow(params.requestedAllow, principal.scopes), ...missing];
        return rpcError(
          403,
          RPC.INVALID_REQUEST,
          `The token lacks ${missing.join(", ")}. Authorize those scopes or drop them from ?allow=.`,
          challenge(req, "insufficient_scope", undefined, [...new Set(needed)]),
        );
      }
    }
    const allow = effectiveAllow(params.requestedAllow, principal.scopes);
    const entitled = params.toolsets.length ? null : await probe(client);
    const refs = memorySecretRefStore(options.secretRefTtlMs, now);
    const { handlers } = createMcpHandlers({
      client,
      allow,
      toolsets: params.toolsets,
      entitled,
      serverVersion: options.serverVersion,
      ...(options.docsUrl ? { docsUrl: options.docsUrl } : {}),
      secretRefs: refs,
      secretRefNote: SECRET_REF_NOTE,
      confirmationSubject: `${principal.accountId}:${principal.credentialId ?? "session"}`,
    });

    const session: Session = {
      id: randomBytes(24).toString("base64url"),
      tokenHash,
      principal,
      handlers,
      refs,
      lastSeen: now(),
      queue: Promise.resolve(),
    };
    sessions.set(session.id, session);
    return session;
  };

  const runInSession = <T>(session: Session, work: () => Promise<T>): Promise<T> => {
    const next = session.queue.then(work, work);
    session.queue = next.catch(() => undefined);
    return next;
  };

  const handlePost = async (req: Request, token: string): Promise<Response> => {
    const contentType = req.headers.get("content-type") ?? "";
    if (!/^application\/json\b/i.test(contentType)) {
      return rpcError(415, RPC.INVALID_REQUEST, "Content-Type must be application/json.");
    }
    const accept = req.headers.get("accept");
    if (accept && !/application\/json|\*\/\*|application\/\*/i.test(accept)) {
      return rpcError(406, RPC.INVALID_REQUEST, "Accept must include application/json.");
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return rpcError(400, RPC.PARSE_ERROR, "Parse error");
    }
    const batch = Array.isArray(body);
    const messages = batch ? (body as unknown[]) : [body];
    if (!messages.length) return rpcError(400, RPC.INVALID_REQUEST, "Empty batch.");

    const isInit = (m: unknown) => !!m && typeof m === "object" && (m as { method?: unknown }).method === "initialize";
    let session: Session | Response;
    const headers: Record<string, string> = {};

    if (messages.some(isInit)) {
      if (messages.length !== 1) return rpcError(400, RPC.INVALID_REQUEST, "initialize must be sent alone.");
      if (req.headers.get("mcp-session-id")) return rpcError(400, RPC.INVALID_REQUEST, "initialize opens a session; do not send Mcp-Session-Id with it.");
      session = await openSession(req, token);
      if (session instanceof Response) return session;
      headers["mcp-session-id"] = session.id;
    } else {
      const version = req.headers.get("mcp-protocol-version");
      if (version && !SUPPORTED_PROTOCOL_VERSIONS.includes(version)) {
        return rpcError(400, RPC.INVALID_REQUEST, `Unsupported MCP-Protocol-Version ${version}. Supported: ${SUPPORTED_PROTOCOL_VERSIONS.join(", ")}.`);
      }
      session = sessionFor(req, token);
      if (session instanceof Response) return session;
    }

    const s = session;
    const responses = await runInSession(s, async () => {
      const out: RpcResponse[] = [];
      for (const m of messages) {
        // A client response to a server request carries no method; this server never
        // sends requests, so there is nothing to route it to.
        if (m && typeof m === "object" && !("method" in m) && ("result" in m || "error" in m)) continue;
        const r = await dispatchRpc(s.handlers, m);
        if (r) out.push(r);
      }
      return out;
    });

    if (!responses.length) return new Response(null, { status: 202, headers });
    return json(batch ? responses : responses[0], 200, headers);
  };

  const handleReveal = async (req: Request, token: string): Promise<Response> => {
    const session = sessionFor(req, token);
    if (session instanceof Response) return session;
    let ref = "";
    try {
      ref = String(((await req.json()) as { ref?: unknown }).ref ?? "");
    } catch {
      return json({ error: "Body must be JSON: {\"ref\": \"sr_…\"}" }, 400);
    }
    const value = session.refs.take(ref);
    // Unknown, expired and already-revealed collapse into one answer.
    if (value === null) return json({ error: "Unknown, expired or already revealed." }, 404);
    return json({ ref, value });
  };

  const fetch = async (req: Request): Promise<Response> => {
    const url = new URL(req.url);

    if (req.method === "GET" && (url.pathname === "/.well-known/oauth-protected-resource" || url.pathname === `/.well-known/oauth-protected-resource${resource.pathname}`)) {
      return json(protectedResourceMetadata(req), 200, { "cache-control": "public, max-age=3600" });
    }
    if (req.method === "GET" && url.pathname === "/health") {
      sweep();
      return json({ ok: true, sessions: sessions.size, version: options.serverVersion });
    }

    const isMcp = url.pathname === resource.pathname;
    const isReveal = url.pathname === `${resource.pathname.replace(/\/$/, "")}/secret-refs/reveal`;
    if (!isMcp && !isReveal) return json({ error: "Not found." }, 404);

    // DNS-rebinding guard: a browser page on another origin must not drive this server.
    const origin = req.headers.get("origin");
    if (origin && !(options.allowedOrigins ?? []).includes(origin)) {
      return rpcError(403, RPC.INVALID_REQUEST, "Origin not allowed.");
    }

    const token = bearer(req);
    if (!token) return rpcError(401, RPC.INVALID_REQUEST, "Authorization required.", challenge(req, undefined, undefined, [BASE_SCOPE]));

    if (isReveal) {
      if (req.method !== "POST") return json({ error: "Method not allowed." }, 405, { allow: "POST" });
      return handleReveal(req, token);
    }

    switch (req.method) {
      case "POST":
        return handlePost(req, token);
      case "DELETE": {
        const session = sessionFor(req, token);
        if (session instanceof Response) return session;
        sessions.delete(session.id);
        return new Response(null, { status: 204 });
      }
      case "GET":
        // No server-initiated messages yet, so no SSE stream: 405 is what the spec
        // tells a server without one to answer.
        return new Response(null, { status: 405, headers: { allow: "POST, DELETE" } });
      default:
        return new Response(null, { status: 405, headers: { allow: "POST, DELETE" } });
    }
  };

  return { fetch, sessionCount: () => (sweep(), sessions.size) };
}

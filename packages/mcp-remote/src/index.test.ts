/**
 * The process wrapper: configuration guards, and one round trip over a real socket
 * (the transport tests in packages/cli call the handler without opening a port).
 */
import { describe, expect, test } from "bun:test";
import type { TruoClient } from "../../sdk/src/index.ts";
import { createRemoteMcp } from "../../cli/src/mcp/http.ts";
import { configFromEnv } from "./index.ts";

describe("configFromEnv", () => {
  test("defaults point at mcp.truo.cloud and login.truo.cloud, with the previous address as alias", () => {
    const c = configFromEnv({});
    expect(c.resourceUrl).toBe("https://mcp.truo.cloud/mcp");
    expect(c.resourceUrlAliases).toEqual(["https://mcp.truo.dev/mcp"]);
    expect(c.authorizationServers).toEqual(["https://login.truo.cloud"]);
    expect(c.allowedOrigins).toEqual([]);
    expect(c.port).toBe(8080);
  });

  test("aliases: none by default for a custom public URL, explicit list, and the off switch", () => {
    expect(configFromEnv({ MCP_PUBLIC_URL: "https://mcp.example.test/mcp" }).resourceUrlAliases).toEqual([]);
    expect(
      configFromEnv({ MCP_PUBLIC_URL: "https://mcp.example.test/mcp", MCP_PUBLIC_URL_ALIASES: "https://old.example.test/mcp, https://mcp.example.test/mcp" })
        .resourceUrlAliases,
    ).toEqual(["https://old.example.test/mcp"]);
    expect(configFromEnv({ MCP_PUBLIC_URL_ALIASES: "none" }).resourceUrlAliases).toEqual([]);
    expect(() => configFromEnv({ MCP_PUBLIC_URL_ALIASES: "https://mcp.truo.dev/other" })).toThrow(/same path/);
    expect(() => configFromEnv({ MCP_PUBLIC_URL_ALIASES: "http://mcp.example.test/mcp" })).toThrow(/https/);
  });

  test("refuses to start with an identity of its own", () => {
    expect(() => configFromEnv({ TRUO_TOKEN: "tc_test_x" })).toThrow(/TRUO_TOKEN/);
  });

  test("refuses a plain-http public URL outside localhost", () => {
    expect(() => configFromEnv({ MCP_PUBLIC_URL: "http://mcp.example.test/mcp" })).toThrow(/https/);
    expect(configFromEnv({ MCP_PUBLIC_URL: "http://localhost:8080/mcp" }).resourceUrl).toBe("http://localhost:8080/mcp");
  });
});

describe("over a real socket", () => {
  test("initialize, then tools/list with the session id", async () => {
    const client = {
      request: async () => ({ data: {}, status: 200, headers: new Headers() }),
      operations: { wait: async () => ({}) },
      baseUrl: "https://api.example.test",
    } as unknown as TruoClient;
    const remote = createRemoteMcp({
      verify: async (token) =>
        token === "good" ? { client, principal: { accountId: "a", credentialId: "k", credentialType: "api_key", scopes: [] } } : null,
      resourceUrl: "http://localhost/mcp",
      authorizationServers: ["https://idp.example.test"],
      serverVersion: "0.0.0-test",
      probe: async () => null,
    });
    const server = Bun.serve({ port: 0, fetch: remote.fetch });
    try {
      const base = `http://127.0.0.1:${server.port}/mcp`;
      const headers = { authorization: "Bearer good", "content-type": "application/json", accept: "application/json, text/event-stream" };
      const init = await fetch(base, {
        method: "POST",
        headers,
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } }),
      });
      expect(init.status).toBe(200);
      const sid = init.headers.get("mcp-session-id")!;
      const body = (await init.json()) as { result: { protocolVersion: string } };
      expect(body.result.protocolVersion).toBe("2025-06-18");

      const list = await fetch(base, {
        method: "POST",
        headers: { ...headers, "mcp-session-id": sid, "mcp-protocol-version": "2025-06-18" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" }),
      });
      const tools = ((await list.json()) as { result: { tools: { name: string }[] } }).result.tools.map((t) => t.name);
      expect(tools).toContain("truo_whoami");

      const anon = await fetch(base, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
      expect(anon.status).toBe(401);
      expect(anon.headers.get("www-authenticate")).toContain("resource_metadata=");
    } finally {
      server.stop(true);
    }
  });
});

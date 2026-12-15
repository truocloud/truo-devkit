/**
 * `mcp.truo.dev` — the remote TruoCloud MCP server.
 *
 * A thin process around `createRemoteMcp` (packages/cli/src/mcp/http.ts): the catalog,
 * the guards and the transport live there, shared with `truo mcp serve`. This file only
 * reads configuration and listens.
 *
 * Configuration (environment):
 *   PORT                    Listen port. Default 8080.
 *   MCP_PUBLIC_URL          Public URL of the MCP endpoint. Default https://mcp.truo.dev/mcp.
 *   TRUO_API_BASE_URL       Public API origin. Default: the SDK default (https://api.truo.cloud).
 *   MCP_AUTH_SERVERS        Comma-separated OAuth authorization servers. Default https://login.truo.cloud.
 *   MCP_ALLOWED_ORIGINS     Comma-separated browser origins allowed to call it. Default none.
 *   MCP_DOCS_URL            Documentation link in the resource metadata.
 *
 * It holds no credential of its own: every request acts with the caller's Bearer token.
 * It refuses to start if TRUO_TOKEN is set, so a stray deployment variable can never
 * become a default identity.
 */
import { createRemoteMcp, apiCredentialVerifier } from "../../cli/src/mcp/http.ts";
import pkg from "../package.json";

const list = (raw: string | undefined, fallback: string[]): string[] => {
  const items = (raw ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length ? items : fallback;
};

export function configFromEnv(env: Record<string, string | undefined> = process.env) {
  if (env["TRUO_TOKEN"]) {
    throw new Error("TRUO_TOKEN is set. The remote MCP server must not have an identity of its own; unset it.");
  }
  const resourceUrl = env["MCP_PUBLIC_URL"] ?? "https://mcp.truo.dev/mcp";
  const url = new URL(resourceUrl);
  if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
    throw new Error(`MCP_PUBLIC_URL must be https (got ${resourceUrl}).`);
  }
  return {
    port: Number(env["PORT"] ?? 8080),
    resourceUrl,
    apiBaseUrl: env["TRUO_API_BASE_URL"],
    authorizationServers: list(env["MCP_AUTH_SERVERS"], ["https://login.truo.cloud"]),
    allowedOrigins: list(env["MCP_ALLOWED_ORIGINS"], []),
    docsUrl: env["MCP_DOCS_URL"],
  };
}

if (import.meta.main) {
  const config = configFromEnv();
  const server = createRemoteMcp({
    verify: apiCredentialVerifier({
      ...(config.apiBaseUrl ? { baseUrl: config.apiBaseUrl } : {}),
      userAgent: `truo-mcp-remote/${pkg.version}`,
    }),
    resourceUrl: config.resourceUrl,
    authorizationServers: config.authorizationServers,
    allowedOrigins: config.allowedOrigins,
    serverVersion: pkg.version,
    ...(config.docsUrl ? { docsUrl: config.docsUrl } : {}),
  });

  Bun.serve({ port: config.port, fetch: server.fetch });
  // One line, no secrets: what it serves and for whom it asks tokens.
  console.error(`truo mcp remote ${pkg.version} on :${config.port} · ${config.resourceUrl} · auth ${config.authorizationServers.join(", ")}`);
}

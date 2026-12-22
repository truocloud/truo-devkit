# @truocloud/mcp-remote

The remote TruoCloud MCP server, published at `https://mcp.truo.cloud/mcp` (the previous address, `https://mcp.truo.dev/mcp`, stays as an alias) (MCP Streamable
HTTP). It has the same tools and the same guards as `truo mcp serve`:

- Read-only by default; writes only with `?allow=`, and only for scopes the credential holds.
- Destructive actions take two calls, and the confirmation is bound to the exact arguments
  and to the principal.
- Credentials in results come back as single-use `secret_ref`s that the model cannot redeem.
- No tool takes an account id: the credential decides the tenant.

The server lives in `packages/cli/src/mcp/http.ts`; this package is only the process around it.

## Connect

```
URL:    https://mcp.truo.cloud/mcp           (read-only)
        https://mcp.truo.cloud/mcp?allow=dns:write,caas:write
Auth:   Authorization: Bearer <credential with account:read + what the agent needs>
```

Two credentials work:

- **OAuth access token** from `https://login.truo.cloud` with `resource=https://mcp.truo.cloud/mcp`
  and scopes named `truo:<resource>:<action>` (for example `truo:dns:write`). Standard MCP
  clients discover it on their own from the `401` and the resource metadata. Asking for
  writes the token lacks gets a `403 insufficient_scope` naming the scopes to authorize.
- **API key** (`tc_live_…`), minted once and kept server-side. Asking for more than the key
  holds is narrowed silently.

Details in [AUTH-DESIGN.md](AUTH-DESIGN.md).

## Run

```bash
bun packages/mcp-remote/src/index.ts       # PORT, MCP_PUBLIC_URL, TRUO_API_BASE_URL, MCP_AUTH_SERVERS, MCP_ALLOWED_ORIGINS
docker build -f packages/mcp-remote/Dockerfile -t truo-mcp-remote .
```

The server has no credential of its own and refuses to start if `TRUO_TOKEN` is set.
Sessions live in memory: run one replica, or keep requests sticky by `Mcp-Session-Id`.

## Endpoints

| Path | What |
|---|---|
| `POST /mcp` | JSON-RPC messages (`initialize` opens a session and returns `Mcp-Session-Id`) |
| `DELETE /mcp` | Ends the session |
| `GET /mcp` | 405: there is no server-initiated stream |
| `POST /mcp/secret-refs/reveal` | `{"ref":"sr_…"}` with the same Bearer and session: reveals a secret once (for the human, never an MCP tool) |
| `GET /.well-known/oauth-protected-resource` | RFC 9728 metadata |
| `GET /health` | Liveness and open sessions |

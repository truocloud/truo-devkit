# Remote MCP authorization: design

Status: **proposal**. The MCP side (this repository) is implemented. The two changes
below, one in the identity provider (`login.truo.cloud`) and one in the public API
(`api.truo.cloud`), are not implemented yet.

## What works today

`mcp.truo.dev` accepts any Bearer credential that the public API accepts. It verifies the
credential with `GET /v1/account`, which returns the account and the credential's scopes,
and then acts as that credential on every call. The API stays the enforcement point; the
MCP server only narrows:

- Writes are exposed only when the connection asks for them (`/mcp?allow=dns:write`) **and**
  the credential holds them.
- A session works only with the credential that opened it.
- Confirmation tokens are bound to the principal.

What a client can present today:

| Credential | Works today | Notes |
|---|---|---|
| API key (`tc_live_…`) | Yes | Needs `account:read` plus the scopes the agent should have. This is the path for first-party integrations: an app mints a scoped key once (the same way `truo auth login` does) and keeps it server-side. |
| IdP access token | Only for `account:read` | Today the API gives an IdP token only the scopes needed to create an API key. With such a token the session is identified, but every family call returns 403. |

## What a standard MCP client needs

MCP clients (desktop assistants, IDEs, agent platforms) discover authorization on their own:

1. Their first request gets `401` with `WWW-Authenticate: Bearer resource_metadata=…`.
   **Implemented.**
2. They read `/.well-known/oauth-protected-resource` (RFC 9728): the resource is
   `https://mcp.truo.dev/mcp` and the authorization server is `https://login.truo.cloud`.
   **Implemented.**
3. They read the authorization server metadata (RFC 8414), register as a client and run
   authorization code + PKCE with `resource=https://mcp.truo.dev/mcp` (RFC 8707).
   **Needs the IdP.**
4. They call `mcp.truo.dev` with the access token, and the MCP server calls the API with
   it. **Needs the API.**

## Change 1: identity provider (minimal)

1. **Authorization server metadata** at `/.well-known/oauth-authorization-server`, with
   `code_challenge_methods_supported: ["S256"]`, `registration_endpoint`, and the
   resource scopes below in `scopes_supported`.
2. **Client registration for public clients.**
   - Dynamic registration (RFC 7591), restricted to `token_endpoint_auth_method: none` and
     PKCE required.
   - Redirect URIs limited to `https://` and loopback `http://127.0.0.1:*` / `http://localhost:*`.
   - Known first-party apps stay pre-registered as confidential clients.
3. **Resource indicators (RFC 8707).** When `resource=https://mcp.truo.dev/mcp` is
   requested, the access token carries `aud: "https://mcp.truo.dev/mcp"`. A token without
   that audience is never accepted by the MCP server (see the API change).
4. **API scopes as OAuth scopes.**
   - The OAuth scope `truo:<api-scope>` (for example `truo:dns:write`) maps one-to-one to
     the API scopes that an API key may hold. `apikeys:*` and `users:*` are never offered.
   - The consent screen lists them in plain words, grouped by family, with writes off by
     default.
   - The access token carries the granted list in its `scope` claim.
5. **Introspection (RFC 7662)** of these tokens for the API, returning `active`, `aud`,
   `scope`, `exp` and the identity claims it already returns.
6. **Lifetimes.** Access token 1 hour. Refresh token rotating, 30 days, revocable from the
   account's security page.

## Change 2: public API (minimal)

In the Bearer authentication, an IdP token that comes back from introspection with
`aud == https://mcp.truo.dev/mcp` becomes a principal with:

- `scopes` = the token's `truo:*` scopes, minus the `truo:` prefix, intersected with the
  scopes an API key may hold. That replaces today's fixed "create-a-key" set.
- `credential.type = "oauth"`, or `"session"` if a new value is too disruptive, with
  `credential.id` = the token's client id. This makes the audit log show which app acted.
- The same human-permission intersection that API keys already go through.

IdP tokens without that audience keep today's behaviour (create-a-key only), so the CLI
login flow does not change.

## Why the MCP server forwards the token instead of exchanging it

The MCP specification forbids passing through tokens that were not issued for the MCP
server. With change 1, the token *is* issued for `mcp.truo.dev` (its audience), and change 2
makes the API accept that audience on purpose: the MCP server is a first-party front for
the same API, not a third party. The alternative, a token exchange (RFC 8693) for an
API-audience token, adds a hop and a second credential to protect, and gains nothing while
both services belong to the same operator. If the MCP server is ever operated separately
from the API, switch to token exchange.

## Secret references

Results that contain credentials (a new database password, an access key) are replaced by
`sr_…` references, as in the CLI. Remotely there is no customer disk, so:

- **Where they live**: in the server's memory, per MCP session, for 15 minutes, single use.
  A ref from one session cannot be redeemed in another, even for the same account.
- **How a human redeems one**: `POST /mcp/secret-refs/reveal {"ref": "sr_…"}` with the same
  Bearer credential and `Mcp-Session-Id`. That is a plain HTTP call made by the application
  that connected the server (for example, a "reveal" button next to the agent's message).
  It is **not** an MCP tool, so the model cannot redeem a ref.
- **What is lost on restart**: the refs. The secret still exists in the API, so the human
  asks for it again.

## Operating constraints

- **Sessions and the confirmation key live in process memory.** Run one replica, or route
  requests by `Mcp-Session-Id` (sticky). Several replicas without stickiness break
  sessions (404, and clients reconnect) and confirmations (minted on one replica, refused
  on another).
- **No server-initiated stream.** `GET /mcp` returns 405. Long operations come back as an
  operation id that the agent polls with `truo_operation`.
- **Browsers.** Requests that carry an `Origin` header are refused unless the origin is in
  `MCP_ALLOWED_ORIGINS` (DNS-rebinding guard). Servers, CLIs and desktop clients send no
  `Origin`.

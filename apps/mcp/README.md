# `@lomi./mcp`

MCP server that exposes the **lomi. merchant API** to AI clients (Cursor, Claude Desktop, etc.); same public API as the REST docs, as MCP tools.

**For developers building integrations**: not for lomi. platform admin or self-hosted payment ops.

Integration guide: [docs.lomi.africa/build/mcp](https://docs.lomi.africa/build/mcp)

Portable marketplace packaging (Agent Plugins 1.0 + Cursor / Codex manifests) lives in [`../tools/agent-plugin`](../tools/agent-plugin/README.md). The hosted MCP URL works without the plugin.

## Hosted MCP (HTTP)

Most teams use lomi.’s hosted server at `https://mcp.lomi.africa/mcp`.

**Header on every MCP request:**

| What                     | Header                                        |
| ------------------------ | --------------------------------------------- |
| Your merchant secret key | `x-lomi-api-key: <key>` or `x-api-key: <key>` |

Your API key is all you need, it both unlocks the hosted endpoint and scopes every tool call. A shared transport secret (`Authorization: Bearer <LOMI_MCP_BEARER_TOKEN>`) is still accepted for legacy operator setups, but merchants do not need one.

**Checks (optional):** `GET /health`, `GET /ready` on the same host.

Copy a ready-made config from [`examples/`](./examples/) (`cursor-http.mcp.json`, `claude-desktop-http.mcp.json`).

## stdio (local)

```bash
npx -y @lomi./mcp
```

Example Cursor / Claude Desktop config:

```json
{
  "mcpServers": {
    "lomi.": {
      "command": "npx",
      "args": ["-y", "@lomi./mcp"],
      "env": {
        "LOMI_SECRET_KEY": "your-lomi-secret-key",
        "LOMI_API_URL": "https://api.lomi.africa"
      }
    }
  }
}
```

Use `https://sandbox.api.lomi.africa` for sandbox.

## Tool discovery

Clients that support deferred loading can call **`lomi_search_tools`** with a keyword query.

Merchant tools are **resource tools** named `lomi_<resource>` with a required `action` (for example `lomi_customers` with `action=list`). There are no mechanical `lomi_post_*` / `lomi_get_*` aliases. Write-action descriptions list body fields; they do not tag which of those fields are required. The booking desk is **`lomi_events`**.

OAuth connections that granted both live and test register **`lomi_environment`**. Calls use live until you pass `environment` as `test` or `live`. Omit it to see which is active. A pasted `LOMI_SECRET_KEY` stays on that key.

Network Operators pass `header_Lomi-Account` (`acct_...`) on tools whose REST routes accept `Lomi-Account`. See [docs.lomi.africa/build/mcp](https://docs.lomi.africa/build/mcp).

MCP **resources** (`lomi://docs/getting-started`, `lomi://docs/authentication`, `lomi://docs/idempotency`, `lomi://docs/pagination`, `lomi://docs/webhooks`, `lomi://docs/money`, `lomi://docs/recipes`, `lomi://docs/finance`, `lomi://docs/errors`, `lomi://tools/index`) and **prompts** (`provision_merchant_from_zero`, `onboard_merchant`, `debug_failed_payment`, `setup_webhook`, `setup_network_operator`, `month_end_close`) ship with the server.

## incorporate.africa support and partner tools

`lomi_company_formation_support` and `lomi_company_formation_partner` call the company formation support and partner routes with an incorporate.africa service key (`lomi_inc_…`), sent upstream as `X-Incorporate-Key`.

| Transport | Where the key comes from                                                                                |
| --------- | ------------------------------------------------------------------------------------------------------- |
| stdio     | `LOMI_INCORPORATE_KEY`                                                                                  |
| HTTP      | `x-incorporate-key` header on the request that opens the session (falls back to `LOMI_INCORPORATE_KEY`) |

The header only adds these tools to a session that is already authenticated; it does not open the endpoint by itself. Keys without the `lomi_inc_` prefix are ignored.

**Sessions across instances.** The key lives in the session's process memory, like the merchant and partner keys. It is not written to Redis, and it can't be: the Redis registry shares only session ids and expiry times for the session caps, and never stores plaintext API keys. A streamable HTTP session is also bound to the instance that created it, because its transport is in that process. So there is no case where a session moves to another instance and keeps its tools. A client that reconnects to another instance opens a new session and sends `x-incorporate-key` again. Sharing the key across instances would need an encrypted, short-lived session store, and it would only help once transports can be resumed elsewhere.

## Get a secret key

1. **Dashboard (recommended):** **Developers → API keys → Connect MCP**: device flow or copy a secret key.
2. **Manual:** any secret API key from **Developers → API keys** in the dashboard, used as **`LOMI_SECRET_KEY`** (stdio) or **`x-lomi-api-key`** (HTTP).

## Contributing

Maintainers: see [CONTRIBUTING.md](./CONTRIBUTING.md).

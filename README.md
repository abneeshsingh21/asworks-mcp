# ASWorks MCP

Search ASWorks products, compare listings and check release hashes from an MCP client. The public connection needs no ASWorks account or local download. Your AI provider may have its own access requirements.

## Connect

Choose **Streamable HTTP** and enter `https://asworks.studio/api/mcp`. Try asking “Find Zero on ASWorks and show its current version and published checksum for Windows.” A published checksum is useful for comparison. It does not establish that software is safe.

| Client | Setup |
| --- | --- |
| Codex | `codex mcp add asworks --url https://asworks.studio/api/mcp` or merge [this TOML](examples/codex.toml) |
| Claude Code | `claude mcp add --transport http asworks https://asworks.studio/api/mcp` |
| Gemini CLI | Merge [settings.json](examples/gemini.json) into your Gemini settings in a trusted workspace. |
| VS Code | Merge [mcp.json](examples/vscode.json) into your MCP configuration. |
| Cursor, Windsurf, Antigravity | Use the example for [Cursor](examples/cursor.json), [Windsurf](examples/windsurf.json) or [Antigravity](examples/antigravity.json). |
| ChatGPT or Claude | Where custom remote connections are enabled, add the URL in the connector settings. Directory listings and availability vary by client. |
| Claude Desktop with local files | Follow the bridge steps below and merge [this example](examples/claude-desktop.json) into your configuration. |

Keep existing server entries. Reload your client and check for these public tools.

- `search_products` finds listings.
- `get_product_details` and `compare_products` help evaluate them.
- `get_release_checksum` and `get_security_receipt` return release information when available.

## Connect an account

For clients supporting OAuth with dynamic registration and PKCE, use a separate connection named `asworks-account` with `https://asworks.studio/api/mcp/authorized`. For example, run `codex mcp add asworks-account --url https://asworks.studio/api/mcp/authorized` and `codex mcp login asworks-account`. Verify the domain, callback and requested scopes before approving. Only supported callbacks work. Revoke access in [Account Connections](https://asworks.studio/account/connections).

Seller write permission can publish eligible listings. Ask for a preview, confirm the exact revision, price, terms and files, then approve submission. Some listings need moderation. A remote connection has no direct access to local files.

## Optional local bridge

**Use [@asworks/mcp 2.0.1 on npm](https://www.npmjs.com/package/@asworks/mcp/v/2.0.1) for local files.** The [current standalone download](https://asworks.studio/api/mcp/bridge) contains the same executable. Replace any earlier copy, which could hash files outside the selected folder. Both current builds restrict hashing and uploads to the approved directory. This repository contains setup files only.

The SHA-256 of the 2.0.1 standalone file is `d277fc6ae2093a230aeee5142c7543d6b1a67ce7f99a4d626d1eb44241bb91dd`. The [official registry listing](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.abneeshsingh21%2Fasworks/versions/latest) includes both the hosted server and npm installation.

Review the [proprietary license](LICENSE) before installing. Use a supported Node.js release (minimum 18) with npm. Configure your stdio client to run `npx --yes @asworks/mcp@2.0.1`. If your client requires an executable path on Windows, point it to your installation of `npx.cmd`. The bridge waits for MCP messages on standard input.

Run the bridge with limited filesystem access in an isolated workspace. Set `ASWORKS_UPLOAD_DIR` to a dedicated artifacts folder. For private actions, supply a scoped personal token as `ASWORKS_MCP_TOKEN` through the client's secret store. Never paste it into chat or commit it. Use `hash_local_artifact` to inspect an approved file and `upload_local_artifact` with the product slug to obtain an upload ID. Review before submission.

## Troubleshooting

- If account actions are absent, check the URL and granted permissions.
- If authorization fails, review your client's supported callback and registration method. Avoid sharing tokens to work around sign-in.
- Run `node verify.mjs` with Node.js 22 or later from this repository to check example formats, discovery and a read-only search. This does not exercise each client UI.

[Setup guide](https://asworks.studio/mcp) · [Service terms](https://asworks.studio/terms) · [Report a problem](SECURITY.md)

This repository contains documentation, client examples and registry verification files. The bridge is proprietary and licensed for installation and use only.

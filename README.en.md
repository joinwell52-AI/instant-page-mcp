<p align="center">
  <img src="docs/images/ipm-logo.png" alt="Instant Page MCP logo" width="340">
</p>
<h1 align="center">Instant Page MCP (IPM) · 即页</h1>
<p align="center">Give an agent a web page for the task at hand. A person can enter, review, or select information, and the agent can read the response back into the task.</p>
<p align="center">
  <a href="https://www.npmjs.com/package/instant-page-mcp"><img src="docs/images/badges/npm-install.png" alt="Install on npm"></a>
  <a href="https://github.com/joinwell52-AI/instant-page-mcp/releases"><img src="docs/images/badges/github-releases.png" alt="GitHub release"></a>
  <a href="https://nodejs.org/"><img src="docs/images/badges/node-compatibility.png" alt="Node.js 22+"></a>
  <a href="https://registry.modelcontextprotocol.io/v0.1/servers/io.github.joinwell52-AI%2Finstant-page-mcp/versions/latest"><img src="docs/images/badges/mcp-registry.png" alt="Official MCP Registry"></a>
</p>

[简体中文](README.md) · **English** · [Download and install](#download-and-install) · [Where to find IPM](#where-to-find-ipm) · [Page examples](#page-examples) · [MCP tools](#mcp-tools) · [Feedback](https://github.com/joinwell52-AI/instant-page-mcp/issues)

![IPM cover showing an agent message becoming a form with a structured response](docs/images/ipm-cover.png)

## Download and install

Use **Node.js 22 or later**. The commands below use Windows PowerShell. IPM runs locally over MCP stdio.

```powershell
npm install -g instant-page-mcp@0.6.1
instant-page-mcp-managed status
instant-page-mcp-demo
```

Open the registration form and record list printed in the terminal. Press Ctrl+C to stop. Run `instant-page-mcp-demo --interaction` to try single-use pages.

You can also download the `.tgz` and its SHA-256 checksum from the [GitHub release](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.6.1). From the download directory, run `npm install -g .\instant-page-mcp-0.6.1.tgz`.

### Where to find IPM

| Channel | Links |
| --- | --- |
| Install and releases | [npm](https://www.npmjs.com/package/instant-page-mcp) · [GitHub Releases](https://github.com/joinwell52-AI/instant-page-mcp/releases) |
| Official MCP Registry | [IPM listing](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.joinwell52-AI%2Finstant-page-mcp/versions/latest) |
| Chinese MCP directory | [AgentHub](https://myagenthub.cn/p/io.github.joinwell52-AI/instant-page-mcp) |
| Other MCP directories | [AllMCPs](https://allmcps.com/mcp/instant-page-mcp-ipm) · [Serverdex](https://serverdex.io/server/io-github-joinwell52-ai-instant-page-mcp) · [TensorBlock](https://tensorblock.co/mcp/servers/github-joinwell52-ai-instant-page-mcp-53d4591d) · [VerifyMCP](https://verifymcp.io/servers/joinwell52-ai-instant-page-mcp/instant-page-mcp) |
| Open-source list | [TensorBlock listing PR (merged)](https://github.com/TensorBlock/awesome-mcp-servers/pull/7267) |

Directory versions and install snippets can lag. Use npm and the setup steps on this page.

### Connect Codex

Register the managed launcher once and restart the host's MCP session. Try “Use IPM to make a vehicle review form and read back my submission.”

```powershell
$ipmDir = Join-Path (npm root -g) 'instant-page-mcp'
codex mcp add instant-page-mcp -- node (Join-Path $ipmDir 'bin/managed.mjs')
```

Other local stdio clients can run the same Node.js command. The launcher starts MCP and the page service together. On Windows the default data directory is `%LOCALAPPDATA%\instant-page-mcp\data`.

### Updates and local ports

```powershell
instant-page-mcp-managed status
instant-page-mcp-managed update off
instant-page-mcp-managed update on
```

Managed updates are on by default. The launcher checks npm on startup and every 24 hours while running. The next start uses the new version after integrity checks and an MCP self-test. `status` reports the active version and any update ready to activate. To upgrade immediately, run `npm install -g instant-page-mcp@0.6.1` and restart your host's MCP session.

- **The 0.6.1 managed launcher** asks the OS for an available port by default. Set `PAGE_MCP_PORT` to try a preferred port first. If the port is taken, IPM falls back to an available one.
- Local links use the actual port. If it changes after a restart, request a fresh link with the original `page_id`. Hosts that need a fixed address can run the page service separately and use the same port and capability for both processes.

To migrate existing data, reuse `PAGE_MCP_DATA_DIR`, `PAGE_MCP_CONTEXT_FILE`, and `PAGE_MCP_CAPABILITY`. See the [integration manual in Chinese](通用即时页面生成器MCP-开发手册.md) for the separate service setup.

## Page examples

Use `generate_interaction_page` for a single task and read submissions by `page_id`. Use `open_work_package` for repeated data entry. It returns a form and record list. Read a specific record by `package_ref` and `record_id`.

| Task | What the page does | Runnable request |
| --- | --- | --- |
| Register vehicles | Collect plate, VIN, and dimensions, then browse saved records | [Vehicle register](examples/work-package-vehicle-registration.json) |
| Continue an ERP query | Present candidate plates for selection before the host checks rental income | [Rental query](examples/page-rent-query.json) |
| Review document extraction | Prefill editable fields and return the confirmed values | [Vehicle document review](examples/page-license-review.json) |
| Enter inventory in batches | Paste from Excel or WPS, edit rows, upload images, or reconcile discrepancies | [Batch entry](examples/page-batch-products.json) · [Reconciliation](examples/page-inventory-reconcile.json) |
| Collect sign-off and credentials | Capture business fields and let the authorized host retrieve sensitive values separately | [Credential handoff](examples/page-secret-approval.json) |

![Editable vehicle document review page generated by IPM, with prefilled fields, a submit button, and a language selector](docs/images/ipm-review-en.png)

![IPM inventory reconciliation table with book quantities, counted quantities, discrepancy reasons, and a highlighted row](docs/images/ipm-table-en.png)

These screenshots show actual IPM pages with synthetic data. Pass the example JSON directly as tool arguments. Give each new single-use page a fresh UUID `request_id`, and reuse it with the same specification on retry.

### More page features

- **Multiple choices and table selection.** Use `multiselect` for fields with multiple choices. Table submissions can return selected rows and their business `row_id` values.
- **Table calculation.** Add or multiply columns with explicit precision. Configure totals, read-only columns, or discrepancy highlighting.
- **Sensitive fields.** Set `format: "secret"` on a supported field in a single-use page. Ordinary receipts and MCP readback show `***`. The authorized host has five minutes to retrieve the locally stored value through a separate endpoint. Successful retrieval removes the stored secret.
- **Appearance and attachments.** Set the theme and layout, switch between Chinese and English on the page, and accept an original image or per-row images in an editable table.

IPM renders pages, validates and stores submissions, and returns results. The host handles document extraction, ERP queries, approval permissions, and business writes. Hosts can share pages across devices through an authenticated HTTPS gateway.

## MCP tools

| Tool | Input and purpose |
| --- | --- |
| `describe_page_context` | Use `{}` to discover authorized fields, references, actions, and registers |
| `generate_interaction_page` | Create a single-use page from a `request_id` and `specification` |
| `get_interaction_page` | Get the current link and status by `page_id` |
| `get_interaction_result` | Get submission status and final values by `page_id` |
| `open_work_package` | Open a register by `package_ref`, or create it with a `definition` |
| `get_work_package_record` | Read one record by `package_ref` and `record_id` |

## Development and integration

- [Agent guide](skills/instant-page-mcp/USAGE.en.md) · [Field schema](schemas/work-package-fields-v1.schema.json)
- [Versioned work-package example](integrations/work-package/example-binding.json) · [Development manual in Chinese](通用即时页面生成器MCP-开发手册.md) · [Roadmap in Chinese](后续开发规划.md)
- [Download the IPM logo](docs/images/ipm-logo.png)

Run `npm test` from the repository root, or `npm run demo` to try the source build. Configure your MCP host to run `node <repository>/bin/managed.mjs` to use the source launcher. To test the optional WeChat bridge, install its dependencies and run `npm --prefix integrations/weixin test`.

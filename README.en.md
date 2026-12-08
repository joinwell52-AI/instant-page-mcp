# Instant Page MCP (IPM) · 即页

[简体中文](README.md) · **English**

[npm](https://www.npmjs.com/package/instant-page-mcp) · [GitHub Releases](https://github.com/joinwell52-AI/instant-page-mcp/releases) · [Official MCP Registry](https://registry.modelcontextprotocol.io/?q=io.github.joinwell52-AI%2Finstant-page-mcp) · [Local installation](#install-and-run-locally)

IPM gives AI agents a web page for a specific task. Use a page when people need to enter records, choose a query parameter, inspect a table, or confirm values extracted from a document. The host supplies authorized data and rules. IPM renders the page, validates submissions, and lets the host read them back. OCR, ERP queries, business writes, and approval permissions are handled by the host and its integrations.

## Examples

An agent composes each page from instructions, facts, tables, fields, and actions. The examples below show complete tool arguments and how to retrieve the result.

| Task | Generate | Read back |
| --- | --- | --- |
| Register vehicles | `open_work_package` with a new `package_ref` and a `definition` with fields, rules, and options. Returns a form and record list. | Use `get_work_package_record({package_ref, record_id})`. [Vehicle registration](examples/work-package-vehicle-registration.json) |
| Select an ERP query parameter | `generate_interaction_page` with a required `select` field populated from authorized query results. | Use `get_interaction_result({page_id})`, then combine the selection with the known query conditions. [Rent query](examples/page-rent-query.json) |
| Review extracted document fields | `generate_interaction_page` with `specification.fields` and `specification.initial_values`. The reviewer can edit, clear, or submit the prefilled values. | Use `get_interaction_result({page_id})` to read the submitted values. Cleared optional fields are omitted. [Vehicle license review with synthetic data](examples/page-license-review.json) |

Use a new UUID `request_id` per independent page and reuse it with the same specification on retry. Reopen an existing register with just its `package_ref`. Use a new reference for a changed register definition. For a read-only page, pass `actions: []`. For simple collection, an inline form can use `{"kind":"submit_response","reference":"page-submit"}`.

## Appearance, languages, and images

Set `specification.appearance` for an interaction page or `definition.appearance` when creating a register. Configuration is optional and the defaults are `default`, `stacked`, and `zh-CN`.

| Setting | Values |
| --- | --- |
| `theme` | `default` (green), `blue`, `mono` |
| `layout` | `stacked`, `grid` (two columns on wider screens), `wide` (more room for tables) |
| `locale` | `zh-CN` or `en` as the initial page language |

The language menu at the lower right switches between Simplified Chinese and English. Switching preserves current form entries and selected files. Built-in labels and messages follow the selection. Supply `appearance.translations` to switch the task title, description, or field labels, with a `zh-CN` and an `en` string for each translation. The IPM footer includes the package version.

```json
{
  "locale": "zh-CN",
  "translations": {
    "title": {"zh-CN":"信息录入","en":"Information form"},
    "fields": {"name":{"zh-CN":"名称","en":"Name"}}
  }
}
```

To accept one PNG or JPEG up to 10 MiB, add `attachment: {"label":"Product photo","required":false}` under `specification` or `definition`. The image and fields are committed together. The readback includes the filename, media type, size, and SHA-256. An authorized host can retrieve the original bytes using `POST /v1/pages/attachment` with `{page_id}` or `POST /v1/work-packages/attachment` with `{package_ref, record_id}`. Both use the page service's Bearer capability.

## Excel-style multi-row tables (added in 0.5.0)

Use `type: "table"` in `specification.fields` or `definition.fields` when collecting multiple rows of structured items (such as vehicle batches, product lists, or inventory reconciliation):

| Option | Description |
| --- | --- |
| `columns` | Column definitions (1–20 columns): `text`, `textarea`, `number`, `date`, `select`, and per-row `image` |
| `initial_rows` / `min_rows` / `max_rows` | Initial rows (1–50), minimum required rows (0–50), and maximum rows (1–100); completely blank trailing rows are skipped on submit |
| `row_numbers` / `allow_add_remove` | Show `#` row index column (default `true`) and allow **+ Add row / Del** buttons (default `true`) |
| `initial_values` | Optional array of row objects to prefill rows (e.g. `{"items":[{"name":"Bolt","qty":10}]}`) |

- **Excel paste & keyboard navigation**: Copy multi-row cells from Excel/WPS and press `Ctrl+V` inside any cell to auto-fill across columns and rows; pressing `Enter` moves focus down to the next row instead of submitting early.
- **Per-row images (`type: "image"`)**: Detects `PNG`, `JPEG`, `WebP`, and `GIF` by file header, shows instant thumbnail previews before and after submission, and returns `{attachment_id, filename, content_type, size, sha256}` in `get_interaction_result`. Hosts fetch row image bytes via `POST /v1/pages/attachment` with `{page_id, attachment_id}`.
- **Merged work-package records**: When used with `open_work_package`, multiple submitted batches merge into one unified table in the records view with **Add & merge** and **Start fresh** actions.

```json
{
  "ref": "items",
  "label": "Line items",
  "type": "table",
  "required": true,
  "initial_rows": 6,
  "min_rows": 1,
  "max_rows": 50,
  "columns": [
    { "ref": "name", "label": "Item", "type": "text", "required": true },
    { "ref": "category", "label": "Category", "type": "select", "options": ["Standard", "Custom"], "required": true },
    { "ref": "qty", "label": "Qty", "type": "number", "integer": true, "min": 1, "required": true },
    { "ref": "photo", "label": "Photo", "type": "image" }
  ]
}
```

- [Batch product intake example](examples/page-batch-products.json) · [Inventory reconciliation example](examples/page-inventory-reconcile.json) · [Batch approval & secret bypass example](examples/page-secret-approval.json)

## Secret bypass, multi-select, and table formulas (added in 0.6.0)

- **Burn-after-read secrets (`format: "secret"`)**: Keeps passwords, API keys, and card numbers out of the LLM context. Renders as `<input type="password">` and masks receipts and `get_interaction_result` as `***`. Plaintext is stored with a 5-minute TTL and immediately erased once fetched by the host via `POST /v1/pages/secret` with `{page_id}` (a second read returns `410 secret_consumed_or_expired`), while `get_interaction_result` marks `secret_consumed: true`.
- **Multi-select (`type: "multiselect"`)**: Checkbox group supporting `options`, `min_choices`, and `max_choices`, returning an array of selected strings.
- **Selectable rows & `row_id` passthrough (`selectable`)**: Set `selectable: "multiple"` (with select-all) or `"single"` on `type: "table"` and optionally attach `row_id` on prefilled rows. Submissions return `{rows, selected_indices, selected_rows}`.
- **Exact formulas, summaries & highlighting**: Columns support `compute: {"op":"mul"|"add","refs":["qty","price"],"precision":2}` (integer-scaled decimal arithmetic on both client and server), `summary: "sum"|"count"` footer totals, `readonly: true`, and `highlight: true` (or row-level `_highlight: true`).

```json
{
  "fields": [
    { "ref": "api_key", "label": "API Key", "type": "text", "format": "secret", "required": true },
    { "ref": "depts", "label": "Departments", "type": "multiselect", "options": ["East", "South", "North"], "min_choices": 1, "required": true },
    {
      "ref": "lines",
      "label": "Reconciliation",
      "type": "table",
      "selectable": "multiple",
      "columns": [
        { "ref": "name", "label": "Item", "type": "text", "readonly": true, "required": true },
        { "ref": "qty", "label": "Qty", "type": "number", "min": 0, "required": true },
        { "ref": "price", "label": "Price", "type": "number", "min": 0, "required": true },
        { "ref": "amount", "label": "Subtotal", "type": "number", "compute": { "op": "mul", "refs": ["qty", "price"], "precision": 2 }, "summary": "sum" },
        { "ref": "reason", "label": "Reason", "type": "select", "options": ["OK", "Damaged", "Missing"], "highlight": true }
      ]
    }
  ]
}
```

## Install and run locally

Requires Node.js 22 or later. The core has no npm runtime dependencies. Codex, CodeFlowMu, and the WeChat bridge are optional integrations. Install from npm and start the demo:

```powershell
npm install -g instant-page-mcp
instant-page-mcp-demo
```

### Codex setup and automatic updates

Starting in `0.4.2`, the managed launcher runs the MCP connection and the local page service together. Install a release with the launcher and register it once when setting up Codex or migrating from `0.4.1`.

```powershell
$ipmDir = Join-Path (npm root -g) 'instant-page-mcp'
codex mcp add instant-page-mcp -- node (Join-Path $ipmDir 'bin/managed.mjs')
```

Restart the MCP session in Codex. On Windows the default data directory is `%LOCALAPPDATA%\instant-page-mcp\data`. One managed session can listen on local port `8765` at a time. To migrate existing data and links, stop the old page service and carry `PAGE_MCP_DATA_DIR`, `PAGE_MCP_CONTEXT_FILE`, `PAGE_MCP_PORT`, and `PAGE_MCP_CAPABILITY` into the same Codex entry.

Managed updates are enabled by default. The launcher checks npm `latest` in the background on first start and every 24 hours. After SHA-512 verification and an MCP self-test, the launcher starts the verified version on the next launch. A failed download or check leaves the current version active. Turning updates off pauses checks and activation of prepared versions.

```powershell
instant-page-mcp-managed status
instant-page-mcp-managed update off
instant-page-mcp-managed update on
```

### Build from source

To build from source, run these commands in Windows PowerShell from the repository root:

```powershell
New-Item -ItemType Directory -Force -Path release | Out-Null
npm pack --pack-destination release
npm install -g .\release\instant-page-mcp-0.6.0.tgz
instant-page-mcp-demo
```

Open the URLs printed in the terminal. Stop the demo with Ctrl+C and run `instant-page-mcp-demo --interaction` to try single-use pages.

### Separate page service and MCP process

Hosts can run the page service and the MCP stdio process separately and manage their versions. The bundled empty context supports the inline examples above.

```powershell
$pkgDir = Join-Path (npm root -g) 'instant-page-mcp'
$env:PAGE_MCP_CONTEXT_FILE = Join-Path $pkgDir 'examples/local-context.json'
$env:PAGE_MCP_DATA_DIR = Join-Path $PWD.Path 'ipm-data'
$env:PAGE_MCP_PORT = '8765'
$env:PAGE_MCP_CAPABILITY = node -p "require('node:crypto').randomBytes(32).toString('base64url')"

# Optional Codex registration
codex mcp add instant-page-mcp --env "PAGE_MCP_PORT=$env:PAGE_MCP_PORT" `
  --env "PAGE_MCP_CAPABILITY=$env:PAGE_MCP_CAPABILITY" -- node (Join-Path $pkgDir 'bin/mcp.mjs')

instant-page-mcp-service
```

For another host, launch `node <pkgDir>/bin/mcp.mjs` over stdio and supply the same `PAGE_MCP_PORT` and `PAGE_MCP_CAPABILITY`. The local service binds to loopback. For access from another device, publish links through an authenticated HTTPS gateway controlled by the host.

## MCP tools

| Tool | Purpose |
| --- | --- |
| `describe_page_context` | Discover authorized fields, data references, actions, and registers |
| `open_work_package` | Open a register or define a form and record list |
| `get_work_package_record` | Read a saved record by register reference and record ID |
| `generate_interaction_page` | Create a page for the current task |
| `get_interaction_page` | Read the page URL and state by page ID |
| `get_interaction_result` | Read the submitted values and optional attachment metadata by page ID |

## Development

Run `npm test` from the repository root. For the optional WeChat bridge, run `npm --prefix integrations/weixin ci --ignore-scripts --no-audit --no-fund` and `npm --prefix integrations/weixin test`.

- [Agent usage guide](skills/instant-page-mcp/USAGE.en.md) · [Agent skill in Chinese](skills/instant-page-mcp/SKILL.md)
- [Field schema](schemas/work-package-fields-v1.schema.json) · [Versioned work package example](integrations/work-package/example-binding.json)
- [Integration manual in Chinese](通用即时页面生成器MCP-开发手册.md) · [Roadmap & v0.5.0/v0.6.0 summary](后续开发规划.md)

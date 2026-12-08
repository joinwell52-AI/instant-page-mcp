<p align="center">
  <img src="docs/images/ipm-logo.png" alt="Instant Page MCP logo" width="180">
</p>
<h1 align="center">Instant Page MCP (IPM) · 即页</h1>
<p align="center">Give an agent a web page for the task at hand. A person can enter, review, or select information, and the agent can read the response back into the task.</p>
<p align="center">
  <a href="https://www.npmjs.com/package/instant-page-mcp"><img src="docs/images/badges/npm-install.png" alt="Install on npm"></a>
  <a href="https://github.com/joinwell52-AI/instant-page-mcp/releases"><img src="docs/images/badges/github-releases.png" alt="GitHub release"></a>
  <a href="https://nodejs.org/"><img src="docs/images/badges/node-compatibility.png" alt="Node.js 22+"></a>
  <a href="https://registry.modelcontextprotocol.io/v0.1/servers/io.github.joinwell52-AI%2Finstant-page-mcp/versions/latest"><img src="docs/images/badges/mcp-registry.png" alt="Official MCP Registry"></a>
  <a href="LICENSE"><img src="docs/images/badges/license-mit.png" alt="MIT License"></a>
</p>

[简体中文](README.md) · **English** · [Download and install](#download-and-install) · [Where to find IPM](#where-to-find-ipm) · [Page examples](#page-examples) · [More page features](#more-page-features) · [MCP tools](#mcp-tools) · [Feedback](https://github.com/joinwell52-AI/instant-page-mcp/issues)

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
| Confirm transfers and collect credentials | Capture business fields and let the authorized host retrieve sensitive values separately | [Credential handoff](examples/page-secret-approval.json) |
| Decide an approval | Present summary facts, a line-item table, a comment box, and `decide_approval` buttons | [Approval request](examples/page-approval.json) · [Approval context](examples/approval-context.json) |

![Editable vehicle document review page generated by IPM, with prefilled fields, a submit button, and a language selector](docs/images/ipm-review-en.png)

![IPM inventory reconciliation table with book quantities, counted quantities, discrepancy reasons, and a highlighted row](docs/images/ipm-table-en.png)

These screenshots show actual IPM pages with synthetic data. Pass the example JSON directly as tool arguments. Give each new single-use page a fresh UUID `request_id`, and reuse it with the same specification on retry.

### More page features

Version 0.5 introduced spreadsheet-style entry, row images, and combined batch lists. Version 0.6 added multiple-choice fields, row selection, table calculations, and a separate path for sensitive inputs. A single page can combine these features, for example by accepting pasted shipment lines and asking a reviewer which ones to confirm.

#### 0.5 · Spreadsheet entry, row images, and batch registers

**Enter line items in a spreadsheet-style table.** Use `type: "table"` and define `columns` for text, long text, numbers, dates, dropdowns, or images. Apply rules such as required values, numeric bounds, integers, or allowed options to each column. Users can paste a range from Excel or WPS into a starting cell. IPM fills the range and adds rows within the configured limit. In an input cell, Enter moves to the same column in the next row. Submission skips completely blank rows and identifies the row and column when validation fails. Set `initial_rows`, `min_rows`, and `max_rows` for row counts, and `row_numbers` and `allow_add_remove` for row controls. For a single-use review, pass an array of prefilled rows in `specification.initial_values` under the table field's reference. [Runnable single-use stock intake example](examples/page-batch-products.json)

**Attach images to individual line items.** Add a column of `type: "image"` to let a warehouse clerk attach an arrival photo to each item. Users can preview thumbnails and open full images from the receipt. The service checks file contents for PNG, JPEG, WebP, and GIF. For a standard single-use input table, `get_interaction_result` returns each image's `attachment_id`, filename, media type, size, and SHA-256. An authorized host can pass `{page_id, attachment_id}` to the local `POST /v1/pages/attachment` endpoint to retrieve the original bytes.

**Use a work package for repeat entry.** Pass the field definitions in `open_work_package` under `definition.fields`. When the register contains just one table field, the list lays out every batch's lines in submission order. If two items arrive in the morning and one in the afternoon, the list shows three items across two batches. **Add & merge** opens the form for another batch in the register. **Start fresh** opens a separate single-use page with the same fields. Each batch still has its own `record_id`. Open its details from the list or call `get_work_package_record({package_ref, record_id})` to read the entire batch. [Runnable batch register example](examples/work-package-batch-products.json)

#### 0.6 · Multiple choices, row selection, calculations, and secrets

**Collect multiple filters or select specific rows.** Use `type: "multiselect"` for warehouses, departments, or statuses. Pass the candidates in `options` and apply `min_choices` and `max_choices` as needed. Set a table's `selectable` to `"single"` for one row or `"multiple"` for checkboxes and a select-all control. Supply a business `row_id` such as an order identifier on each prefilled row. A multiselect field returns an array of strings. A selectable table returns `rows`, `selected_indices`, and `selected_rows`. The indices are zero-based positions in the submitted `rows` array after blank rows are skipped. The host can use a selected row's `row_id` to locate the original order. [Runnable transfer confirmation example](examples/page-secret-approval.json)

Selecting the second transfer order returns these fields in `submission.values`. This example uses the warehouse names supplied in the runnable request.

```json
{
  "warehouses": ["华东仓", "华南仓"],
  "orders": {
    "rows": [
      {"row_id": "ord-1", "order_no": "TR-202612-01", "target": "华东仓", "qty": 3},
      {"row_id": "ord-2", "order_no": "TR-202612-02", "target": "华南仓", "qty": 4}
    ],
    "selected_indices": [1],
    "selected_rows": [
      {"row_id": "ord-2", "order_no": "TR-202612-02", "target": "华南仓", "qty": 4}
    ]
  }
}
```

**Calculate line amounts and totals.** Set a number column's `compute` to `{"op":"mul","refs":["qty","price"],"precision":2}` to calculate a line amount from earlier quantity and price columns. Use `"add"` to sum numeric columns in the same row. The browser previews the calculation and the service recalculates it on submission. For a quantity of 3 at 0.1 each, the returned line amount is the number 0.3. Set `summary: "sum"` to show a column total in the footer or `"count"` to count nonempty cells. The host can calculate a business total from the returned line items. [Runnable stock intake calculation example](examples/page-batch-products.json)

**Keep reference values visible and highlight discrepancies.** Prefill the SKU, book quantity, and stock count from an ERP. Set `readonly: true` on the SKU and book quantity columns so the reviewer can work on the counted quantity, reason, and remarks. Use column-level `highlight: true` to draw attention to the reason column and row-level `_highlight: true` to flag known discrepancies. IPM returns the final line items for the host to check against the originating task before writing to the ERP. [Runnable stock reconciliation example](examples/page-inventory-reconcile.json)

**Hand an authorization code directly to the local host.** On a single-use page, give a standalone field `type: "text"` and `format: "secret"` to collect an authorization code in a password box. The receipt and ordinary `get_interaction_result` show `***` alongside the other submitted fields. Within five minutes of submission, the host can send `{page_id}` to the local `POST /v1/pages/secret` endpoint with `Authorization: Bearer <PAGE_MCP_CAPABILITY>` and read the value from `secrets`. A successful retrieval removes the stored value. Subsequent MCP readback includes `submission.secret_consumed: true`. Consumed or expired values return `410 secret_consumed_or_expired`. [Runnable authorization code example](examples/page-secret-approval.json)

#### Page appearance and whole-page attachments

Use `appearance.layout: "wide"` for wide tables, `"grid"` for short review fields, or the default `"stacked"` single-column layout. Themes are `default`, `blue`, and `mono`. Set the starting language with `appearance.locale`. Users can switch between English and Simplified Chinese on the page. Supply title, description, and field labels in `appearance.translations` for both languages. Add `attachment` to the page specification when the original document should accompany the completed fields. [Appearance and attachment guide](skills/instant-page-mcp/USAGE.en.md)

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

## License

Instant Page MCP is licensed under the MIT License. [Read the license](LICENSE)

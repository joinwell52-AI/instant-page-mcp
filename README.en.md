<p align="center"><a href="README.md">简体中文</a> · <strong>English</strong></p>
<p align="center"><img src="docs/images/ipm-logo.png" alt="即页 · Instant Page MCP（IPM）" width="88"></p>
<h1 align="center">即页 · Instant Page MCP（IPM）</h1>
<p align="center"><strong>Describe the work. Let AI build the page.</strong></p>
<p align="center">Tell your AI agent what you need. IPM generates a dashboard, form, list, or approval page. Once you confirm the details, your agent can continue.</p>

<p align="center">
  <a href="https://joinwell52-ai.github.io/instant-page-mcp/en.html#demo"><img src="https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/gh-pages/ipm-film-cover.png" width="560" alt="Instant Page MCP · Already? (0:20)"></a><br>
  <strong><a href="https://joinwell52-ai.github.io/instant-page-mcp/en.html#demo">▶ Instant Page MCP · Already? · 0:20</a></strong><br>
  <small>Mandarin dialogue · Chinese and English subtitles · Sample booking data</small>
</p>

<details>
<summary>View the branded booking form from the film (sample data)</summary>

![Sample car rental booking form with custom branding](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/gh-pages/ipm-film-form.png)

</details>

<details>
<summary>More rental examples with sample data</summary>

| Confirm the vehicle | Check the statement |
| --- | --- |
| [![Confirm the vehicle](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/images/rent-en-chosen.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/images/rent-en-chosen.png) | [![Check the statement](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/images/rent-en-statement.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/images/rent-en-statement.png) |

</details>

<p align="center">
  <a href="https://www.npmjs.com/package/instant-page-mcp"><img src="docs/images/badges/npm-install.png" alt="Install on npm"></a>
  <a href="https://github.com/joinwell52-AI/instant-page-mcp/releases"><img src="docs/images/badges/github-releases.png" alt="GitHub release"></a>
  <a href="https://nodejs.org/"><img src="docs/images/badges/node-compatibility.png" alt="Node.js 22+"></a>
  <a href="https://registry.modelcontextprotocol.io/v0.1/servers/io.github.joinwell52-AI%2Finstant-page-mcp/versions/latest"><img src="docs/images/badges/mcp-registry.png" alt="Official MCP Registry"></a>
  <a href="LICENSE"><img src="docs/images/badges/license-mit.png" alt="MIT License"></a>
</p>

[Try locally](#download-and-install) · [Setup](#configuration) · [Examples](#page-examples)

## Seven themes for every page

Open **Theme** in the lower right and select a swatch. The current page changes immediately, including its inputs and buttons. Try it halfway through a form, then cancel to return to the previous look. Your entries and file selections stay in place.

| Green | Blue | Mono | Glass |
| :---: | :---: | :---: | :---: |
| [![Green](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-default.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-default.png) | [![Blue](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-blue.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-blue.png) | [![Mono](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-mono.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-mono.png) | [![Glass](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-glass.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-glass.png) |

| Dark | Neo | Editorial | Theme picker |
| :---: | :---: | :---: | :---: |
| [![Dark](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-dark.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-dark.png) | [![Neo](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-neo.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-neo.png) | [![Editorial](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-editorial.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-editorial.png) | [![Theme picker](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/preview.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/preview.png) |

[Mobile view](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/mobile.png) · [Defaults and overrides](#preview-and-switch-themes)

After installing, run `instant-page-mcp-demo --showcase`. Open the vehicle form, select **Glass → Set default**, then open the approval link in the same browser. Select **Reset to page settings** to return to the host's configuration.

## One dataset, four dashboard themes

> Show monthly rental income, utilization and overdue balances. Compare branches, plot the last six months and list cars idle for over a week.

![Four native dashboard themes using the same simulated fleet data](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/images/ipm-dashboard-themes.jpg)

Top row: `dark` and `neo`. Bottom row: `editorial` and `glass`. All four use the same simulated fleet data. Expand **View data** below a chart to check individual values.

[Dashboard options](#native-dashboards) · [Desktop brief](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/images/ipm-dashboard-1366.jpg) · [Mobile brief](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/images/ipm-dashboard-390.jpg)

## Different tasks call for different pages

| Ask the agent | IPM renders | The host receives |
| --- | --- | --- |
| “Show stock discrepancies and lock the book quantities.” | [Reconciliation table](examples/page-inventory-reconcile.json) with editable physical counts | Updated counts and reasons for discrepancies |
| “Enter this batch and calculate each subtotal.” | [Batch entry sheet](examples/page-batch-products.json) that accepts rows pasted from Excel | Quantities, unit prices, and line totals |
| “Ask for a reason if I reject a vehicle quote.” | [Approval page](examples/page-conditional-quote-approval.json) that asks for details based on the selected action | The decision and any comments |

### Connect your existing system

The agent describes the fields, choices, and validation rules in JSON. IPM renders the page with `generate_interaction_page`. After submission, the host calls `get_interaction_result` with the page ID. For ongoing data entry, `open_work_package` creates a form, list, and detail view.

Your host system controls data access, checks permissions, and writes business records. IPM displays data and collects and validates responses. Developers can also reuse [predefined fields and actions](examples/context.json).

[Page examples](#page-examples) · [MCP tools](#mcp-tools) · [Share a workflow](https://github.com/joinwell52-AI/instant-page-mcp/issues/new)

## Download and install

Use **Node.js 22 or later**. The commands below use Windows PowerShell. IPM runs locally over MCP stdio.

```powershell
npm install -g instant-page-mcp@0.11.0
instant-page-mcp-managed status
instant-page-mcp-demo
```

Open the registration form and record list printed in the terminal. Press Ctrl+C to stop. Run `instant-page-mcp-demo --interaction` to try single-use pages or `instant-page-mcp-demo --preview` to see three branded page previews.

[See the GitHub release notes and source](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.11.0). To prepare an offline install, run `npm pack instant-page-mcp@0.11.0` on a connected machine. Copy the resulting file to the destination and run `npm install -g .\instant-page-mcp-0.11.0.tgz`.

<details>
<summary>Validation, security, and when to use IPM</summary>

### Why use a declarative specification

- **Defined security controls.** IPM validates the specification and renders it with its own renderer. It uses a Content Security Policy (CSP), HTML escaping, and server-side input validation. Standard readback masks supported mobile numbers and resident IDs. An authorized host can retrieve a single-use `secret`, which is deleted from temporary storage after successful retrieval. The host controls access to business data, approval permissions, and writes to business systems.
- **Consistent interaction.** IPM provides shared form controls, field-level error messages, themes, layouts, language switching, and responsive behavior. Agents can change fields, choices, and actions for each task while people use familiar controls.

### Where it fits

- **On-demand business pages.** Dynamic forms, spreadsheet-style batch entry and registers, query refinement, stock reconciliation, OCR result review, approvals, evidence collection, and CSV export.
- **Dedicated frontends.** Complex drag-and-drop canvases, collaborative document editing, low-latency trading dashboards, and full admin applications with extensive routing and navigation.

<details>
<summary>See the stock reconciliation page</summary>

[![IPM 0.8.0 stock reconciliation page with editable counts, discrepancy reasons, and totals](docs/images/ipm-table-en.png)](docs/images/ipm-table-en.png)

</details>

</details>

### Where to find IPM

| Channel | Links |
| --- | --- |
| Install and releases | [npm](https://www.npmjs.com/package/instant-page-mcp) · [GitHub Releases](https://github.com/joinwell52-AI/instant-page-mcp/releases) |
| Official MCP Registry | [IPM listing](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.joinwell52-AI%2Finstant-page-mcp/versions/latest) |
| Chinese MCP directory | [AgentHub](https://myagenthub.cn/p/io.github.joinwell52-AI/instant-page-mcp) |
| Other MCP directories | [AllMCPs](https://allmcps.com/mcp/instant-page-mcp-ipm) · [Serverdex](https://serverdex.io/server/io-github-joinwell52-ai-instant-page-mcp) · [TensorBlock](https://tensorblock.co/mcp/servers/github-joinwell52-ai-instant-page-mcp-53d4591d) · [VerifyMCP](https://verifymcp.io/servers/joinwell52-ai-instant-page-mcp/instant-page-mcp) |
| Open-source list | [TensorBlock listing PR (merged)](https://github.com/TensorBlock/awesome-mcp-servers/pull/7267) · [Chat2AnyLLM source-index PR (merged)](https://github.com/Chat2AnyLLM/awesome-repo-configs/pull/417) |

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

Managed updates are on by default. The launcher checks for updates after startup and while running, contacting npm at most once every 24 hours. The next start uses the new version after integrity checks and an MCP self-test. `status` reports the active version and any update ready to activate. To upgrade immediately, run `npm install -g instant-page-mcp@0.11.0` and restart your host's MCP session.

- **The managed launcher** asks the OS for an available port by default. Set `PAGE_MCP_PORT` to try a preferred port first. If the port is taken, IPM falls back to an available one.
- Local links use the actual port. If it changes after a restart, request a fresh link with the original `page_id`. Hosts that need a fixed address can run the page service separately and use the same port and capability for both processes.

To migrate existing data, reuse `PAGE_MCP_DATA_DIR`, `PAGE_MCP_CONTEXT_FILE`, and `PAGE_MCP_CAPABILITY`. See the [integration manual in Chinese](通用即时页面生成器MCP-开发手册.md) for the separate service setup.

## Configuration

### Tell your agent what you want

Once IPM is connected, send the agent a request like this.

> Use IPM to create a vehicle review page with a blue theme and two columns.

The agent sends `{"appearance":{"theme":"blue","layout":"grid"}}` when it creates that page. Use the same approach for fields, validation, approvals, and attachments. [Connect Codex](#connect-codex) · [Configurable parameters](#configurable-parameters)

| Goal | Example request |
| --- | --- |
| Validation and choices | Require a 17-character VIN. Offer Black, Red, and White for paint color, with White preselected. |
| Prefill and attachments | Prefill the extracted model and plate number in editable fields. Accept original images and PDFs. |
| Conditional input and actions | Add Approve and Reject buttons. Require a reason only when the reviewer rejects it. |
| Batch entry | Create a product register for multiple batches, with an image per row and name and price in the list. |

### Set up the local service

Once you register the managed launcher in Codex, you can create pages. To set a port, data directory, or link lifetime, add the environment variables to the server's `env` table in Codex's `~/.codex/config.toml`. If it already has an `env` table, add the variables there. The following example gives new single-use page links a 30-minute lifetime.

```toml
[mcp_servers.instant-page-mcp.env]
PAGE_MCP_LINK_TTL_SECONDS = "1800"
```

Save the configuration and restart the MCP session. These are common optional settings for managed mode. [Codex MCP configuration guide](https://learn.chatgpt.com/docs/extend/mcp?surface=cli#configure-with-configtoml)

| Setting | What it controls | Managed-mode default |
| --- | --- | --- |
| `PAGE_MCP_PORT` | Page service port | Assigned by the OS. IPM tries a specified port first and finds a free port if it is in use |
| `PAGE_MCP_DATA_DIR` | Directory for pages and records | `%LOCALAPPDATA%\instant-page-mcp\data` on Windows |
| `PAGE_MCP_CONTEXT_FILE` | Path to the host's authorized context JSON | Built-in context with no pre-registered business sources. Supports inline forms and work packages |
| `PAGE_MCP_CAPABILITY` | Credential shared by the MCP server and page service | Generated by the managed launcher. Set the same value for both processes when running them separately |
| `PAGE_MCP_LINK_TTL_SECONDS` | Link lifetime for new single-use pages, in seconds | `0` for links without an expiration time |
| `PAGE_MCP_PRODUCT_CATALOG` | Authorized product catalog JSON path | Disabled |

Use `PAGE_MCP_MANAGED_HOME` to choose the managed launcher directory. It defaults to `%LOCALAPPDATA%\instant-page-mcp` on Windows. To use ERP details, shared fields, or registered actions, configure the host context and call `describe_page_context({})` for available references. [Sample context](examples/context.json)

### Configure a page for one task

The agent supplies business fields, rules, and appearance when it calls `generate_interaction_page`. You can ask Codex, “Use IPM to make a vehicle review page. Require a 17-character VIN and offer Black, Red, and White, with White preselected.” Here is the complete tool input for that request.

```json
{
  "request_id": "55843465-9a26-4fe6-9a52-c3b446a92106",
  "specification": {
    "title": "Vehicle information review",
    "purpose": "Verify the VIN and paint color before submitting.",
    "fields": [
      {"ref":"vin","label":"VIN","type":"text","required":true,"min_length":17,"max_length":17},
      {"ref":"color","label":"Paint color","type":"select","required":true,"options":["Black","Red","White"]}
    ],
    "blocks": [
      {"kind":"input","field_ref":"vin"},
      {"kind":"input","field_ref":"color"}
    ],
    "initial_values": {"color":"White"},
    "appearance": {"theme":"blue","layout":"grid","locale":"en"},
    "actions": [{"kind":"submit_response","reference":"page-submit"}]
  }
}
```

`fields` defines the rules, `blocks` sets the order, and `initial_values` pre-fills editable values. Generate a new UUID `request_id` for each new task and reuse it and the specification when retrying. Open the returned `url` and use `get_interaction_result({page_id})` to read the final values after submission.

### Host branding and style preview

**Set host defaults.** Add a top-level `branding` object to the JSON file at `PAGE_MCP_CONTEXT_FILE`, then restart the MCP session. Single-use pages and work-package forms, lists, and details inherit these defaults. Merge this fragment into an existing host context. [Runnable host context](examples/brand-context.json)

```json
{
  "branding": {
    "brand_name": "Nebula Fleet",
    "accent_color": "#4F46E5",
    "canvas_color": "#F8FAFC",
    "radius": "rounded",
    "density": "comfortable"
  }
}
```

| Parameter | How to set it |
| --- | --- |
| `brand_name` | Display name up to 60 characters |
| `logo_url` | Host logo as a PNG, JPEG, WebP, or GIF Base64 data URI up to 65,536 characters |
| `accent_color`, `canvas_color` | Six-digit hexadecimal accent and canvas colors, such as `#2563EB` and `#EFF6FF` |
| `radius` | `sharp` for small corners, `rounded` for standard corners, or `pill` for pill-shaped buttons |
| `density` | `compact` for tighter spacing or `comfortable` for standard spacing |
| `theme`, `layout`, `locale` | Default theme, layout, and starting language. [Available values](#page-appearance-and-whole-page-attachments) |

**Style one page.** Ask the agent to use `#2563EB` as the accent, `#EFF6FF` as the background, and compact spacing. Set `specification.appearance` for a single-use page or `definition.appearance` for a new register.

```json
{
  "appearance": {
    "accent_color": "#2563EB",
    "canvas_color": "#EFF6FF",
    "density": "compact"
  }
}
```

Values supplied in `appearance` override the matching host defaults. Other defaults are inherited. If the host sets an accent, supply `accent_color` explicitly to change it for a page. Configure logos through the host’s `branding.logo_url`.

**Preview locally.** After installing from npm, run either command and open the three printed links to preview a form, a spreadsheet-style table, and an approval page. Keep the command running while previewing. Press Ctrl+C to stop it. From the source repository, use `node bin/demo.mjs --preview`.

```powershell
instant-page-mcp-demo --preview
instant-page-mcp-demo --preview "D:\ipm\context.json"
```

<details>
<summary>Host branding preview screenshots (Form / Spreadsheet Table / Approval Page)</summary>

| Form | Spreadsheet Table | Approval Page |
| --- | --- | --- |
| [![Form preview with host logo and custom brand color](docs/images/ipm-branding-form-preview.png)](docs/images/ipm-branding-form-preview.png) | [![Excel-style table preview with host logo and custom brand color](docs/images/ipm-branding-preview.png)](docs/images/ipm-branding-preview.png) | [![Approval page preview with host logo and custom brand color](docs/images/ipm-branding-approval-preview.png)](docs/images/ipm-branding-approval-preview.png) |

</details>

### Configure a register for repeated entry

Pass a `package_ref` and a `definition` to `open_work_package`. The result includes a reusable `form_url` and a `list_url` for viewing records.

```json
{
  "package_ref": "vehicle-register-example",
  "definition": {
    "label": "Vehicle register",
    "fields": [
      {"ref":"vin","label":"VIN","type":"text","required":true,"min_length":17,"max_length":17},
      {"ref":"color","label":"Paint color","type":"select","required":true,"options":["Black","Red","White"]}
    ],
    "list_columns": ["vin","color"],
    "appearance": {"locale":"en"}
  }
}
```

`list_columns` holds the field references shown in the record list. Reopen the register with just its `package_ref`. Each submission gets a `record_id`, which you can read with `get_work_package_record({package_ref, record_id})`. If the host supplies a versioned work-package page, open it by its version and page entry. [Full vehicle registration input](examples/work-package-vehicle-registration.json) · [Versioned page entry](integrations/work-package/example-binding.json)

### Configurable parameters

#### Page content and buttons

- **Single-use page.** Set `title`, `purpose`, `blocks`, and `actions` inside `specification`. Add `fields` to define the inputs and use `initial_values` to pre-fill values by field reference, such as `{"color":"White"}`. Tables accept arrays of pre-filled rows.
- **Page blocks.** Use `{"kind":"narrative","text":"Verify the details"}` for instructions or `{"kind":"input","field_ref":"color"}` for a field. Use `facts` or `table` with `source_ref` for host data. Use `columns` to select the displayed columns of a read-only table.
- **Buttons.** Each action takes a `kind` and `reference`. A page supports up to four actions. Display-only pages use `"actions":[]`. Supply a `label` to declare inline `submit_response` or `decide_approval` actions. Use host-authorized references for other business actions. [Approval input](examples/page-conditional-quote-approval.json)
- **Register.** Set `label`, `fields`, and `list_columns` in `definition`. Open an existing register by its `package_ref`. [Full registration input](examples/work-package-vehicle-registration.json)

#### Input types and validation

Each inline field takes a `ref`, `label`, and `type`. Set `"required": true` to require it.

| Type | Optional parameters and examples |
| --- | --- |
| Text `text` and `textarea` | `min_length` and `max_length`. Set both to `17` for an exact 17-character limit |
| Number `number` | `min` and `max`. Use `"integer": true` for whole numbers |
| Date `date` | `min` and `max` in `YYYY-MM-DD` format |
| Single choice `select` and multiple choice `multiselect` | `"options": ["Black","Red","White"]`. Multiple choices also take `min_choices` and `max_choices` |
| Text `format` | `cn_mobile` for Chinese mobile numbers, `cn_resident_id` for Chinese resident IDs, or `secret` for a single-use password field |

For a text, number, date, or choice field on a single-use page, use `"required_when":{"actions":["reject"]}` to require it for a button with the `reject` reference. For a cascading dropdown, use `"depends_on":{"field":"brand","options_by_value":{"Brand A":["A100","A200"]}}`, and include those models in the field's `options`. [Full cascading and conditional input](examples/page-conditional-quote-approval.json)

#### Tables, attachments, and appearance

- **Table entry and row selection.** Set `"type":"table"` and define `columns`. Configure row counts with `initial_rows`, `min_rows`, and `max_rows`. Set `row_numbers` for numbering, `allow_add_remove` to control adding or deleting rows, and `selectable` to `single` or `multiple`. [Batch entry input](examples/page-batch-products.json)
- **Table columns and calculations.** Use `readonly` for reference values and `highlight` for columns that need attention. Set `"_highlight": true` on a pre-filled row to mark it. For a calculated column, use `"compute":{"op":"mul","refs":["qty","price"],"precision":2}`. Set `refs` to earlier numeric columns. The other operation is `add`, and `precision` can be set from 0 to 6. For a footer, use `"summary":"sum"` or `"count"`. [Reconciliation and calculation input](examples/page-inventory-reconcile.json)
- **Attachments.** Use `specification.attachment` for a whole single-use page or an `image` column for row uploads. File settings include `required`, `accept`, `multiple`, and `max_files`. A page-level example is `{"label":"Originals","accept":"images_and_pdf","multiple":true,"max_files":3}`. To collect one original with a work-package record, set `label` and `required` in `definition.attachment`. Use a table attachment column for multiple files per row. [Multi-attachment input](examples/page-invoice-collection.json)
- **Appearance and language.** Use `specification.appearance` or `definition.appearance` to set `theme`, `layout`, `locale`, and `translations`. [Blue, grayscale, and other appearance options](#page-appearance-and-whole-page-attachments)

[Complete MCP parameter definitions](src/schema.mjs)

## Built-in capabilities

The **v0.11.0** core runs on Node.js 22 or later, provides **six MCP tools**, and has no third-party runtime dependencies. Its **20+ built-in capabilities** fall into four groups.

### Architecture and setup

- **Tools and workflow selection.** MCP `initialize.instructions` guides hosts to `generate_interaction_page` for a single task and `open_work_package` for repeated entry. Read submissions by page ID or work-package record ID. [Six MCP tools](#mcp-tools)
- **Local startup and automatic updates.** The managed launcher starts both MCP and the page service and selects a free port. Automatic updates are on by default and query npm at most once every 24 hours. After SHA-512 verification and an MCP self-test, the new version takes effect at the next launch. Automatic updates can be switched off. [Updates and local ports](#updates-and-local-ports)

### Fields and page blocks

- **Three read-only blocks.** Use `narrative` for instructions, `facts` for summary figures, and `kind: "table"` for host-supplied query results. Set `actions: []` for display-only pages.
- **Seven page input types and an attachment column.** Use `text`, `textarea`, `number`, `date`, `select`, `multiselect`, and `type: "table"`. Add an `image` column to collect images or PDFs in a table. Use `initial_values` to prefill single-use page fields or table rows.

### Tables, approvals, and conditional inputs

- **Batch entry, merged lists, and revisions.** Paste rows from Excel or WPS to add rows automatically. Enter in an input cell moves down one row. Blank rows are skipped and validation identifies the row and column. A work package with one table field combines batches and provides **Add & merge** and **Start fresh**. Editing a record keeps its `record_id` and stores the previous values in `history`.
- **Calculations and row selection.** `compute` supports multiplication and addition using scaled integers and a configured precision. `summary` shows row counts or column totals. Use `readonly` for reference values, `highlight` and `_highlight` to mark discrepancies, and `selectable` for single or multiple rows with business `row_id` values.
- **Cascading choices and approvals.** `depends_on` filters dropdown choices, and the service validates parent-child combinations. `required_when` makes fields mandatory for selected actions. A single-use page can declare `decide_approval` and similar actions inline and show up to four action buttons.

### Masking, attachments, export, and appearance

- **Masked identifiers and credential handoff.** `cn_mobile` and `cn_resident_id` validate and mask supported identifiers. A `secret` text field on a single-use page uses a password input. An authorized local host can retrieve the value once within five minutes through `POST /v1/pages/secret`, which removes it after retrieval.
- **Multiple attachments and PDF previews.** Single-use pages can accept multiple page-level attachments. Tables on single-use and work-package pages can accept files per row. Row images support PNG, JPEG, WebP, and GIF. Set `images_and_pdf` to allow PDF files. Users can view thumbnails and open PDFs from a receipt or record detail. Hosts can use the returned `attachment_id` to retrieve files.
- **CSV and appearance.** Single-use table receipts and work-package lists export UTF-8 CSV with a BOM, formula-injection protection, and field masking. All page types support seven themes. Layouts are `stacked`, `grid`, and `wide`. Users can switch between `zh-CN` and `en` on the page. [Appearance and whole-page attachments](#page-appearance-and-whole-page-attachments)

## Page examples

**Eleven ready-to-use workflows** are grouped by task. Expand a screenshot to see the rendered IPM page. Run the example JSON locally to try each workflow.

[Entry and registers](#entry-and-registers) · [Queries and reviews](#queries-and-reviews) · [Approvals and conditional workflows](#approvals-and-conditional-workflows) · [Attachments and sensitive data](#attachments-and-sensitive-data)

### Entry and registers

#### 1. Recurring registration and record lists

Give `open_work_package` the field definitions to generate an entry form, record list, and individual detail pages. Each vehicle, product, or personnel submission gets a separate `record_id`.

**Examples** [Vehicle register](examples/work-package-vehicle-registration.json)

<details>
<summary>Screenshot</summary>

[![Vehicle register listing two saved records](docs/images/scenarios/register-en.png)](docs/images/scenarios/register-en.png)

</details>

#### 2. Spreadsheet-style batch entry with row images

Use `type: "table"` for multiple line items. Users can paste ranges from Excel or WPS with Ctrl+V and preview images attached to individual rows. A work package with a single table field combines batches in one list. **Add & merge** appends a batch and **Start fresh** opens a separate single-use page.

**Examples** [Batch stock intake](examples/page-batch-products.json) · [Batch register](examples/work-package-batch-products.json)

<details>
<summary>Screenshot</summary>

[![Batch stock intake with row images and a running total](docs/images/scenarios/batch-en.png)](docs/images/scenarios/batch-en.png)

</details>

#### 3. Register revisions and CSV export

Open a contact record to revise its region. IPM keeps the record ID and stores the previous values in its history. Export the updated list to CSV for reconciliation in Excel. The export masks the mobile number according to the field rule.

**Examples** [Customer contact register](examples/work-package-contact-register.json)

<details>
<summary>Screenshot</summary>

[![Revised contact register showing a masked mobile number and the Export CSV button](docs/images/scenarios/register-revision-en.png)](docs/images/scenarios/register-revision-en.png)

</details>

### Queries and reviews

#### 4. Read-only data display

The host registers query results in the page context. Use `facts` for key figures, `kind: "table"` for read-only details, and `actions: []` for a display page. Use this for an ERP report or list that has no dedicated view.

**Examples** [Read-only handover list](examples/page-fleet-readonly.json) · [Sample context](examples/context.json)

<details>
<summary>Screenshot</summary>

[![Read-only handover metrics and photo checklist](docs/images/scenarios/readonly-en.png)](docs/images/scenarios/readonly-en.png)

</details>

#### 5. Candidate selection and multidimensional filters

Use `select` for one candidate plate, `multiselect` for departments or statuses, and a table's `selectable` option for selecting order rows. IPM returns the selections, including supplied row IDs, so the host can continue the query or task.

**Examples** [Plate choice](examples/page-rent-query.json) · [Transfer order selection](examples/page-secret-approval.json)

<details>
<summary>Screenshot</summary>

[![Rental income query with plate selection and billing status checkboxes](docs/images/scenarios/filter-en.png)](docs/images/scenarios/filter-en.png)

</details>

#### 6. Editable review of OCR results

The host extracts data from a document image and passes `initial_values` to prefill editable inputs. Set `attachment` when the person should submit the original image with the confirmed fields. The host reads back the final values after review.

**Examples** [Vehicle document review](examples/page-license-review.json) · [Original-image upload setup](skills/instant-page-mcp/USAGE.en.md)

<details>
<summary>Screenshot</summary>

[![Prefilled vehicle document review with an original image field](docs/images/ipm-review-en.png)](docs/images/ipm-review-en.png)

</details>

#### 7. Stock reconciliation and quote calculations

Use `readonly` for reference columns, `highlight` for discrepancy columns, and row-level `_highlight` for flagged items. Use `compute` for line amounts such as quantity times unit price at a specified precision, and `summary` to sum or count entries in the footer.

**Examples** [Stock reconciliation](examples/page-inventory-reconcile.json) · [Line amounts and totals](examples/page-batch-products.json)

<details>
<summary>Screenshot</summary>

[![Stock reconciliation with a highlighted discrepancy and calculated amounts](docs/images/ipm-table-en.png)](docs/images/ipm-table-en.png)

</details>

### Approvals and conditional workflows

#### 8. Approval decisions and confirmation of critical actions

Show summary facts, line items, a comment field, and up to four registered buttons such as **Approve** and **Return for changes**. Use `decide_approval` or a host-authorized namespaced action. The result contains the chosen action as `submission.action`, its `reference`, and the comment when provided. The host applies the decision to the original task under its authorization rules.

**Examples** [Purchase approval request](examples/page-approval.json) · [Approval context](examples/approval-context.json)

<details>
<summary>Screenshot</summary>

[![Purchase approval with line items and two decision buttons](docs/images/scenarios/approval-en.png)](docs/images/scenarios/approval-en.png)

</details>

#### 9. Cascading quote approval

Selecting a brand filters the list of vehicle models. The service checks the brand-model combination. Approval comments are optional when approving and required when rejecting. The host reads the decision, model, amount, and comment by page ID.

**Examples** [Vehicle quote approval](examples/page-conditional-quote-approval.json)

<details>
<summary>Screenshot</summary>

[![Quote approval with a filtered model, quoted amount, and approve or reject buttons](docs/images/scenarios/conditional-approval-en.png)](docs/images/scenarios/conditional-approval-en.png)

</details>

### Attachments and sensitive data

#### 10. Invoice and contract collection

Attach a contract to the submission and PDFs or images to individual invoices. The receipt links to each file, and the host can retrieve originals using attachment IDs.

**Examples** [Invoice and contract collection](examples/page-invoice-collection.json)

<details>
<summary>Screenshot</summary>

[![Invoice collection receipt with row-level documents, page-level contracts, and PDF links](docs/images/scenarios/invoice-files-en.png)](docs/images/scenarios/invoice-files-en.png)

</details>

#### 11. Masked identifiers and credential handoff

`cn_mobile` and `cn_resident_id` validate input and mask values in receipts and ordinary readback. For a password, API key, or authorization code, use a standalone text field with `format: "secret"`. The page uses a password input and ordinary readback shows `***`. The authorized host can retrieve the value once within five minutes through local `POST /v1/pages/secret`. Successful retrieval removes the temporary value.

**Examples** [Phone and ID fields](examples/contact-intake-context.json) · [Credential handoff](examples/page-secret-approval.json)

<details>
<summary>Screenshot</summary>

[![Submission receipt with masked phone, ID, and authorization code](docs/images/scenarios/masked-en.png)](docs/images/scenarios/masked-en.png)

</details>

For examples with a companion context, first load the matching file in the page service, for example through `PAGE_MCP_CONTEXT_FILE`. Pass the request JSON as tool arguments. In an integration, the host supplies authorized data sources and action references.

Use the example JSON for any workflow to try it locally. Give each new single-use page a fresh UUID `request_id`, and reuse it with the same specification on retry.

### Native dashboards

Run one demo at a time after installation. Stop it with Ctrl+C before starting the next one.

```sh
instant-page-mcp-demo --dashboard
instant-page-mcp-demo --themes
```

Use the [fleet request](examples/dashboard-fleet.json) with its [context](examples/dashboard-context.json). Change `theme` and use a fresh request ID to switch styles.

```json
{"appearance":{"theme":"glass","layout":"wide"}}
```

Run `node bin/demo.mjs --dashboard` or pass the [daily brief](examples/dashboard.json) to `generate_interaction_page` with a fresh request UUID. The first six days are simulated. Place the optional `hero` first, then combine `metrics`, `chart`, `section`, `cards` and HTTPS `link` blocks. Charts take a title and labeled numeric items. Mark simulated items with `simulated: true`. Add a unit, source or note as needed. Line and bar charts allow 1–60 signed values. Pie and donut charts allow 1–12 nonnegative values with a positive sum. Pass `actions: []` for read-only reports or add input blocks and approvals and retrieve the response by page ID.

### Native single-product showcase and purchase interest (0.9.0)

A host supplies an authorized product catalog and calls the existing `generate_interaction_page` tool. The page shows product images, variant buttons and swatches, a quantity stepper, and a live total. After a review and explicit confirmation, the host reads the selected SKU, quantity and prices by page ID. The service verifies the catalog revision and calculates monetary amounts in integer minor units.

<p align="center"><img src="docs/images/ipm-product-desktop.jpg" alt="Native IPM product page tested on desktop" width="820"></p>

[Mobile screenshot](docs/images/ipm-product-mobile-390.jpg) · [Receipt](docs/images/ipm-product-receipt.jpg) · [Product catalog](examples/product/catalog.json) · [MCP request](examples/product/generate.json)

Run the local example from the source or installed package directory.

```powershell
node bin/demo.mjs --product
```

Set `PAGE_MCP_PRODUCT_CATALOG` to the absolute catalog path. Its scope must match the host context's `principal`, `workspace` and `task`. Discover authorized products with `describe_page_context`. The `product` block links `source_ref`, `option_refs` and `quantity_ref` to the existing input fields. The first version accepts one to three required select dimensions, one required integer quantity, an available default combination, and one `submit_response` action.

The submitted result includes `submission.product_selection` with `source_ref`, `revision`, `sku_id`, `currency`, `unit_price_minor`, `quantity`, and `total_minor`. The host handles order creation and payment. [Integration example and limits](examples/product/README.md)

## Release history

### 0.11.0 · Themes across all pages

All seven themes now work on forms, registers, product pages, approvals, receipts and dashboards. Preview in place, keep a per-tab choice or save a browser default. Existing MCP calls remain compatible. [Release notes](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.11.0)

### 0.10.0 · Native dashboards and four themes

Add metrics, line, bar, pie and donut charts, and reading cards. Mix charts with tables, inputs and approval actions. Six MCP tools and no third-party runtime dependencies.

### 0.9.0 · Native single-product pages

- Optional authorized product catalog and `product` block using the existing six tools.
- Linked product images, variant selection, quantity and price preview, two-step confirmation and immutable submitted price snapshots.

### 0.8.3 · Mobile register lists

- On narrow screens, the title gets a full row and entry and export actions wrap below it.
- Batch items appear as cards with readable field values, an attachment gallery, and a batch details link.
- Includes the attachment retention fix and document upload support from 0.8.2.

[GitHub release](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.8.3) · [npm 0.8.3](https://www.npmjs.com/package/instant-page-mcp/v/0.8.3)

### 0.8.2 · Keep attachments during edits and upload documents

- Register edit forms show saved record-level and row attachments. Editing other fields keeps the files on the original record and rows. Selecting new files replaces the corresponding attachment field.
- Reject stale edits so concurrent revisions cannot move attachments to the wrong rows.
- Set `accept: "images_and_documents"` to allow TXT, Markdown, CSV, DOCX, XLSX, and PPTX. TXT and Markdown offer plain-text previews and original downloads.

[GitHub release](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.8.2) · [npm 0.8.2](https://www.npmjs.com/package/instant-page-mcp/v/0.8.2)

### 0.8.1 · First attachment on a register record

- Editing an existing record to add its first image now publishes the updated record and attachment together. The record ID and revision history are preserved.
- Records left with an attachment directory but no record file can be read from their original JSON.

[GitHub release](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.8.1) · [npm 0.8.1](https://www.npmjs.com/package/instant-page-mcp/v/0.8.1)

### 0.8.0 · Host branding, page styles, and previews

- Configure the default brand name, logo, accent, canvas, corner radius, and density in the host context. Single-use pages and registers inherit those defaults.
- Override styling in the request’s `appearance` object. Run `instant-page-mcp-demo --preview` to see a form, spreadsheet-style table, and approval page.

[Branding setup](#host-branding-and-style-preview) · [GitHub release](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.8.0) · [npm 0.8.0](https://www.npmjs.com/package/instant-page-mcp/v/0.8.0)

### 0.7.2 · Work-package row attachment fixes

- **Save one or more files on a new record row.** IPM saves each file individually. Use an image column for one photo, or set `multiple`, `max_files`, and `accept: "images_and_pdf"` for several images and PDFs.
- **Open row attachments from the record list and detail page.** Both views show image and PDF links. The host can read the record and its row attachment metadata with `get_work_package_record`.
- **Declare extended field rules inline.** The work-package field contract accepts cascading choices, read-only columns, summaries, calculated columns, multiple-choice fields, and attachment options.

All **62 tests** passed. The new regression covers work-package submission, list rendering, PDF retrieval, and MCP readback.

[GitHub release notes](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.7.2) · [npm 0.7.2](https://www.npmjs.com/package/instant-page-mcp/v/0.7.2) · [Regression tests](https://github.com/joinwell52-AI/instant-page-mcp/blob/v0.7.2/test/v07-features.test.mjs)

### 0.7.1 · Multi-attachment readback and CSV masking fixes

- **Page-level attachments**. After a single-use page receives multiple files, `get_interaction_result` returns their IDs, names, media types, sizes, and SHA-256 hashes in `submission.attachments`.
- **Table cell attachments**. MCP reads attachment metadata arrays from submitted table cells on single-use pages. Work-package record readback uses the same validation rules.
- **CSV masking**. Both single-use receipts and work-package record lists apply field-specific masking to mobile numbers, citizen IDs, and `secret` fields.
- Creating a work-package record with row attachments returned HTTP 500 in 0.7.1. [Version 0.7.2](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.7.2) fixes the issue.

All 61 source tests passed. MCP attachment readback and CSV masking on both export routes were also verified with the public npm package.

[GitHub release notes](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.7.1) · [npm 0.7.1](https://www.npmjs.com/package/instant-page-mcp/v/0.7.1) · [Regression tests](https://github.com/joinwell52-AI/instant-page-mcp/blob/v0.7.1/test/v07-features.test.mjs)

### 0.7.0 · Conditional inputs, PDF attachments, CSV export, and record editing

**Require a field based on the button selected.** Set `required_when: {"actions":["reject"]}` on the comment field, where `reject` is the button's `reference`. Approval can proceed with an empty comment. On rejection, the service requires a comment. Single-use pages can set `label` inline on `decide_approval` and `submit_response` actions, for example `{"kind":"decide_approval","reference":"approve","label":"Approve"}`. The host reads the chosen action and applies its authorization rules to the originating task.

**Filter choices using a parent field.** Configure `depends_on: {"field":"brand","options_by_value":{"Brand A":["Model 1"],"Brand B":["Model 2"]}}` on a `select`, `multiselect`, or table `select` column. Include the complete set of choices in `options` and define the allowed subset for each parent value in `options_by_value`. Changing the brand updates the models shown on the page. The service also validates the submitted combination.

**Preview multiple images and PDFs from the receipt.** Set `accept: "images_and_pdf"`, `multiple: true`, and `max_files` on a page-level `attachment` or a table `image` column. After submission, users can open PDFs and view image thumbnails from the receipt. This works for invoices, contracts, and supporting files for individual lines.

**Export CSV in one click.** Export from the work-package record list at `GET /w/<id>/records.csv` or the single-use table receipt at `GET /p/<id>/export.csv`. IPM writes UTF-8 with a BOM so Excel can display Chinese text correctly. It escapes cells that might otherwise be interpreted as formulas.

**Revise saved work-package records.** Open **Edit** from the record detail page to update a record under its original `record_id`. The list and readback show the updated values. The `history` array in `record.json` stores the previous field values.

Version 0.7.0 shipped with incomplete MCP readback for page and table multi-attachments, and could export unmasked mobile numbers from single-use tables. [Version 0.7.1](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.7.1) fixes those issues.

The source suite passed all 60 tests with zero failures or skips. A clean install from public npm verified inline approval, browser submission, and MCP readback for that workflow.

[GitHub release notes](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.7.0) · [npm 0.7.0](https://www.npmjs.com/package/instant-page-mcp/v/0.7.0) · [Feature tests](https://github.com/joinwell52-AI/instant-page-mcp/blob/v0.7.0/test/v07-features.test.mjs)

### 0.6.1 · Automatic local port selection

The managed launcher asks the OS for an available port by default. Set `PAGE_MCP_PORT` to try a preferred port first. If it is taken, IPM switches to an available port so MCP sessions can start concurrently.

[Release notes and package](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.6.1) · [Local port configuration](#updates-and-local-ports)

### 0.6.0 · Multiple choices, row selection, calculations, and secrets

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

[Release notes](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.6.0)

### 0.5.0 · Spreadsheet entry, row images, and batch registers

**Enter line items in a spreadsheet-style table.** Use `type: "table"` and define `columns` for text, long text, numbers, dates, dropdowns, or images. Apply rules such as required values, numeric bounds, integers, or allowed options to each column. Users can paste a range from Excel or WPS into a starting cell. IPM fills the range and adds rows within the configured limit. In an input cell, Enter moves to the same column in the next row. Submission skips completely blank rows and identifies the row and column when validation fails. Set `initial_rows`, `min_rows`, and `max_rows` for row counts, and `row_numbers` and `allow_add_remove` for row controls. For a single-use review, pass an array of prefilled rows in `specification.initial_values` under the table field's reference. [Runnable single-use stock intake example](examples/page-batch-products.json)

**Attach images to individual line items.** Add a column of `type: "image"` to let a warehouse clerk attach an arrival photo to each item. Users can preview thumbnails and open full images from the receipt. The service checks file contents for PNG, JPEG, WebP, and GIF. For a standard single-use input table, `get_interaction_result` returns each image's `attachment_id`, filename, media type, size, and SHA-256. An authorized host can pass `{page_id, attachment_id}` to the local `POST /v1/pages/attachment` endpoint to retrieve the original bytes.

**Use a work package for repeat entry.** Pass the field definitions in `open_work_package` under `definition.fields`. When the register contains just one table field, the list lays out every batch's lines in submission order. If two items arrive in the morning and one in the afternoon, the list shows three items across two batches. **Add & merge** opens the form for another batch in the register. **Start fresh** opens a separate single-use page with the same fields. Each batch still has its own `record_id`. Open its details from the list or call `get_work_package_record({package_ref, record_id})` to read the entire batch. [Runnable batch register example](examples/work-package-batch-products.json)

[Release notes](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.5.0)

### 0.4.2 · Managed launcher and automatic updates

The managed launcher starts MCP and the local page service together. It checks and verifies npm updates in the background and switches versions at the next launch. Automatic updates are on by default and can be switched off or on again.

[Release notes](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.4.2)

### 0.4.1 · First public npm release

Generate data entry pages, ERP query selection pages, and editable reviews of image extraction results. Hosts can read submissions by record ID or page ID.

[Release notes](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.4.1)

## Page appearance and whole-page attachments

### Apply a blue or grayscale theme

Ask Codex “Use IPM to create a vehicle review page with a blue theme and two columns.” For a single-use page, add this `appearance` object inside `specification`, next to `fields`. For a new register, put it inside `definition`. The entry form, list, and details then share the same appearance.

```json
{
  "appearance": {
    "theme": "blue",
    "layout": "grid",
    "locale": "en"
  }
}
```

### Choose a theme and layout

| What you want | Value in `appearance` |
| --- | --- |
| Default green | `"theme": "default"` |
| Blue | `"theme": "blue"` |
| Grayscale with a light gray background and dark gray buttons | `"theme": "mono"` |
| Glass, dark, soft embossed or editorial | `"theme": "glass"`, `"dark"`, `"neo"`, `"editorial"` |
| One column for sequential entry | `"layout": "stacked"` |
| Two columns for short review fields, with one column on small screens | `"layout": "grid"` |
| Wide page for tables with many columns | `"layout": "wide"` |

### Preview and switch themes

Starting in 0.11.0, select **Theme** in the lower right on any form, approval, dashboard, product page, register or receipt. Preview a swatch without losing entries or files. Select **Cancel** or press Esc to revert.

- **This page** remembers the choice in this tab for the page and its receipt, or for the current register including details and edits.
- **Set default** applies the theme in this browser on the same origin (scheme, host and port). Page overrides take priority.
- **Reset to page settings** clears the site default and current override. The page then uses `appearance.theme`, host `branding.theme`, or green, in that order. Set `"branding": {"theme":"blue"}` in the host context to start in blue.

**Choosing a theme** Use `default` for routine entry, `blue` for approvals and `mono` for low-color reports. Try `glass` on product pages, `dark` for monitoring, `neo` for soft controls and `editorial` for reading. These are suggestions, and every theme works with every layout. Personal preferences do not change MCP submissions. Private browsing, clearing site data or changing the service port may reset preferences.

Run `node bin/demo.mjs --showcase` from the source tree for live examples. Themes and layouts can be combined. Registers keep their appearance with their definition. Use a new `package_ref` when creating a register with a new definition. To make a wide grayscale table, set `theme` to `"mono"` and `layout` to `"wide"`. Omit `appearance` to inherit host branding. The fallback is the default green single-column layout. Set `locale` to `zh-CN` or `en` for the starting language. Users can switch languages on the page. Supply both languages in `translations` for custom titles, descriptions, and field labels.

### Whole-page attachments

Add `attachment` to the page specification to collect original documents with the form. Single-use pages can use `accept: "images_and_pdf"` and `multiple: true` to collect several images or PDFs. [Multi-attachment input](examples/page-invoice-collection.json)

Use `accept: "images_and_documents"` to allow PNG, JPEG, WebP, GIF, PDF, Markdown (.md), TXT, CSV, DOCX, XLSX, and PPTX. This setting works for page-level attachments on single-use pages, one record-level attachment in a register, and `image` table columns. TXT and Markdown offer plain-text previews and original downloads. CSV and Office files are available as original downloads. Each file can be up to 10 MiB, subject to the overall submission limit.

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

## Feedback and contributions

Questions, bug reports, and ideas for new workflows are welcome. You can also contribute code, documentation, examples, and translations.

- **Ask a question.** Describe what you want IPM to do and where you got stuck. [Open an issue](https://github.com/joinwell52-AI/instant-page-mcp/issues/new)
- **Report a bug.** If you can, include the IPM version, steps to reproduce, and what you expected and observed. [Open an issue](https://github.com/joinwell52-AI/instant-page-mcp/issues/new)
- **Suggest a feature.** Describe the workflow and what you want people to be able to do on the page. [Open an issue](https://github.com/joinwell52-AI/instant-page-mcp/issues/new)
- **Contribute a change.** Fork the repository, make your changes on a branch, and open a pull request against this repository’s `main` branch. Describe what changed and how you verified it. You can run `npm test` locally for code changes. [Fork the repository](https://github.com/joinwell52-AI/instant-page-mcp/fork) · [Pull requests](https://github.com/joinwell52-AI/instant-page-mcp/pulls)

## License

Instant Page MCP is licensed under the MIT License. [Read the license](LICENSE)

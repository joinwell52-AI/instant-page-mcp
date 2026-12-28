<p align="center"><strong>简体中文</strong> · <a href="README.en.md">English</a></p>
<p align="center"><img src="docs/images/ipm-logo.png" alt="即页 · Instant Page MCP（IPM）" width="88"></p>
<h1 align="center">即页 · Instant Page MCP（IPM）</h1>
<p align="center"><strong>AI 时代，不定义页面，只定义工作</strong></p>
<p align="center">用自然语言告诉 AI 你要做什么，即页就能生成可操作的表单、看板、清单或审批页。你确认后，AI 接着做。</p>

<p align="center">
  <a href="https://joinwell52-ai.github.io/instant-page-mcp/#demo"><img src="https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/gh-pages/ipm-film-cover.png" width="560" alt="即页《这么快？》 (0:20)"></a><br>
  <strong><a href="https://joinwell52-ai.github.io/instant-page-mcp/#demo">▶ 即页《这么快？》 · 0:20</a></strong><br>
  <small>普通话对白 · 中英双语字幕 · 模拟预订数据</small>
</p>

<details>
<summary>查看片中带企业 Logo、名称和品牌色的预订表单（模拟数据）</summary>

![星途租车五一特价车预订表单](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/gh-pages/ipm-film-form.png)

</details>

<details>
<summary>更多租车示例：确认车辆与查看明细（模拟数据）</summary>

| 确认车辆 | 查看明细 |
| --- | --- |
| [![确认车辆](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/images/rent-zh-chosen.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/images/rent-zh-chosen.png) | [![查看明细](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/images/rent-zh-statement.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/images/rent-zh-statement.png) |

</details>

<p align="center">
  <a href="https://www.npmjs.com/package/instant-page-mcp"><img src="docs/images/badges/npm-install.png" alt="从 npm 安装"></a>
  <a href="https://github.com/joinwell52-AI/instant-page-mcp/releases"><img src="docs/images/badges/github-releases.png" alt="GitHub Release"></a>
  <a href="https://nodejs.org/"><img src="docs/images/badges/node-compatibility.png" alt="Node.js 22+"></a>
  <a href="https://registry.modelcontextprotocol.io/v0.1/servers/io.github.joinwell52-AI%2Finstant-page-mcp/versions/latest"><img src="docs/images/badges/mcp-registry.png" alt="官方 MCP Registry"></a>
  <a href="LICENSE"><img src="docs/images/badges/license-mit.png" alt="MIT 许可证"></a>
</p>

[本机试用](#下载和安装) · [接入指南](#怎么配置) · [页面示例](#页面示例)

## 一张表，七种主题

填表时也能换主题。点右下角 **主题**，选一张色卡，直接看当前页面的输入框、按钮和背景如何变化。点 **取消** 就能还原。下面是同一张车辆登记表的实测截图，点击可放大。

| 清新绿 | 商务蓝 | 极简灰 | 玻璃拟态 |
| :---: | :---: | :---: | :---: |
| [![清新绿](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-default.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-default.png) | [![商务蓝](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-blue.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-blue.png) | [![极简灰](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-mono.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-mono.png) | [![玻璃拟态](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-glass.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-glass.png) |

| 暗色科技 | 柔和新拟态 | 杂志排版 | 主题菜单 |
| :---: | :---: | :---: | :---: |
| [![暗色科技](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-dark.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-dark.png) | [![柔和新拟态](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-neo.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-neo.png) | [![杂志排版](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-editorial.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/form-editorial.png) | [![主题菜单](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/preview.png)](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/preview.png) |

[查看手机上的主题菜单](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/themes/mobile.png) · [如何设置默认主题](#在当前页面预览和切换主题)

安装后运行 `instant-page-mcp-demo --showcase`。打开车辆登记表，选 **玻璃拟态 → 设为默认**，再用同一浏览器打开审批页，就能看到相同风格。点 **清除默认，跟随页面设置** 可恢复原有外观。

## 同一份经营数据，四种看板风格

> 把本月租金、出租率和逾期应收放在最上面。对比各店收入，画出半年趋势，再列出闲置超过七天的车。

![即页汽车租赁经营看板四主题对比，使用模拟数据](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/images/ipm-dashboard-themes.jpg)

从左到右，上排是暗色科技 `dark`、柔和新拟态 `neo`，下排是杂志排版 `editorial`、玻璃拟态 `glass`。四张看板使用同一份模拟数据。点击图表下方的「查看数据」可核对每一项数值。

[看板参数](#原生看板与图表日报) · [电脑端日报](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/images/ipm-dashboard-1366.jpg) · [手机端日报](https://raw.githubusercontent.com/joinwell52-AI/instant-page-mcp/v0.11.0/docs/images/ipm-dashboard-390.jpg)

## 换个任务，页面也跟着变

| 你对 AI 说 | 即页生成的页面 | 提交后能拿到什么 |
| --- | --- | --- |
| “把盘点有差异的货列出来，账面数别让人改。” | [盘点核对表](examples/page-inventory-reconcile.json)，锁定账面数，可改实盘数 | 实盘数量和差异原因 |
| “这批货一起入库，帮我算小计。” | [批量录入表](examples/page-batch-products.json)，支持从 Excel 粘贴多行 | 每行数量、单价和小计 |
| “这份车辆报价要我审批，驳回时必须填原因。” | [审批页](examples/page-conditional-quote-approval.json)，驳回时要求填写原因 | 审批选择和填写的意见 |

### 接入现有系统

AI 根据任务组织数据，把字段、选项和校验规则写成 JSON。即页用 `generate_interaction_page` 生成页面，用户提交后，宿主用 `get_interaction_result` 按页号读回结果。需要长期登记时，可用 `open_work_package` 生成一套录入、列表和详情页。

ERP 等宿主系统负责查询授权数据、核验操作权限和写入业务记录。即页负责展示、收集和校验。开发者也可以复用[预定义字段和动作](examples/context.json)。

[查看页面示例](#页面示例) · [查看 MCP 工具](#mcp-工具) · [分享你的工作场景](https://github.com/joinwell52-AI/instant-page-mcp/issues/new)

## 下载和安装

需要 **Node.js 22 或更新版本**。以下为 Windows PowerShell 命令。核心通过本机 stdio MCP 运行，可以独立安装。

```powershell
npm install -g instant-page-mcp@0.11.0
instant-page-mcp-managed status
instant-page-mcp-demo
```

在浏览器打开终端打印的车辆登记表和记录列表链接。按 Ctrl+C 结束演示。也可以用 `instant-page-mcp-demo --interaction` 体验一次性页面，或用 `instant-page-mcp-demo --preview` 查看三种品牌样式预览。

[查看 GitHub 发布说明和源码](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.11.0)。需要离线安装包时，在联网环境运行 `npm pack instant-page-mcp@0.11.0`。将生成的文件拷到目标机器，再运行 `npm install -g .\instant-page-mcp-0.11.0.tgz`。

<details>
<summary>页面校验、安全与适用范围</summary>

### 为什么采用声明式出页

- **安全控制有明确的实现。** 即页校验页面规格并用自身的渲染器出页，使用内容安全策略（CSP）、HTML 转义和服务端输入校验。手机号和身份证在普通回读中按规则掩码。配置为 `secret` 的一次性凭据由授权宿主取用，成功取用后删除暂存值。业务数据权限、审批授权和正式写入由宿主负责。
- **页面体验一致。** 表单控件、错误定位、主题、布局、中英文切换和移动端适配由即页统一处理。任务变了，可以调整字段、选项和按钮，用户仍能用熟悉的方式操作。

### 适用范围

- **适合按需出页。** 动态表单、Excel 式批量录入和台账、查询结果筛选、盘点对账、OCR 结果核对、多按钮审批、凭证收集及 CSV 导出。
- **适合专用前端。** 复杂拖拽画布、实时协作文档、高频交易大屏，以及带复杂路由和多级导航的完整后台。

<details>
<summary>查看盘点核对实图</summary>

[![即页 0.8.0 的仓库盘点核对页，含可编辑实盘数、差异原因和合计](docs/images/ipm-table-zh-CN.png)](docs/images/ipm-table-zh-CN.png)

</details>

</details>

### 哪里可以找到 IPM

| 渠道 | 入口 |
| --- | --- |
| 安装与发布 | [npm](https://www.npmjs.com/package/instant-page-mcp) · [GitHub Releases](https://github.com/joinwell52-AI/instant-page-mcp/releases) |
| 官方 MCP Registry | [即页登记条目](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.joinwell52-AI%2Finstant-page-mcp/versions/latest) |
| 中文 MCP 目录 | [AgentHub](https://myagenthub.cn/p/io.github.joinwell52-AI/instant-page-mcp) |
| 其他 MCP 目录 | [AllMCPs](https://allmcps.com/mcp/instant-page-mcp-ipm) · [Serverdex](https://serverdex.io/server/io-github-joinwell52-ai-instant-page-mcp) · [TensorBlock](https://tensorblock.co/mcp/servers/github-joinwell52-ai-instant-page-mcp-53d4591d) · [VerifyMCP](https://verifymcp.io/servers/joinwell52-ai-instant-page-mcp/instant-page-mcp) |
| 开源目录收录 | [TensorBlock 收录 PR（已合并）](https://github.com/TensorBlock/awesome-mcp-servers/pull/7267) · [Chat2AnyLLM 来源索引 PR（已合并）](https://github.com/Chat2AnyLLM/awesome-repo-configs/pull/417) |

目录的版本和安装片段可能滞后。请以 npm 版本和本页安装步骤为准。

### 接入 Codex

安装后登记一次管理启动器，再重启宿主的 MCP 会话。然后试着说「用即页生成一个车辆核对表，我提交后再读回结果」。

```powershell
$ipmDir = Join-Path (npm root -g) 'instant-page-mcp'
codex mcp add instant-page-mcp -- node (Join-Path $ipmDir 'bin/managed.mjs')
```

其他支持本机 stdio 的宿主可使用同一 Node.js 命令。管理启动器同时启动 MCP 和本机页面服务。Windows 默认数据目录为 `%LOCALAPPDATA%\instant-page-mcp\data`。

### 更新和本机端口

```powershell
instant-page-mcp-managed status
instant-page-mcp-managed update off
instant-page-mcp-managed update on
```

管理模式默认开启自动更新。启动后和持续运行期间都会检查更新，上次检查已超过 24 小时才会查询 npm。新版通过校验和自检后在下次启动时切换。`status` 显示当前版本和待生效版本。想立即更新安装包，可运行 `npm install -g instant-page-mcp@0.11.0`，然后重启宿主的 MCP 会话。

- **管理启动器**默认由系统分配空闲端口。显式设置 `PAGE_MCP_PORT` 时先尝试该端口，被占用时自动改用空闲端口。
- 本机链接包含实际端口。重启后如果端口变化，可以用原 `page_id` 重新获取链接。固定地址交付可由宿主单独运行页面服务，并以相同端口和能力凭据连接 MCP。

迁移已有数据时沿用原来的 `PAGE_MCP_DATA_DIR`、`PAGE_MCP_CONTEXT_FILE` 和 `PAGE_MCP_CAPABILITY`。独立服务的启动参数和迁移步骤见[开发手册](通用即时页面生成器MCP-开发手册.md)。

## 怎么配置

### 直接告诉 AI 你想要什么页面

接入即页后，可以直接把这句话发给 AI。

> 用即页生成一张车辆核对页，页面用蓝色主题、双列布局。

AI 会为这次出页传入 `{"appearance":{"theme":"blue","layout":"grid"}}`。字段、校验、审批和附件也可以直接用自然语言指定。 [接入 Codex](#接入-codex) · [可配置参数一览](#可配置参数一览)

| 目标 | 可以这样说 |
| --- | --- |
| 输入规则与下拉选项 | 车架号必填且为 17 位，颜色只能选黑色、红色、白色，默认白色。 |
| 预填和附件 | 把识别出的车型、车牌预填成可编辑字段，同时允许上传原件和 PDF。 |
| 条件与动作 | 放「同意」和「驳回」两个按钮，只在驳回时要求填写理由。 |
| 批量登记 | 生成能连续使用的产品台账，每批可录多行，每行可附图，列表显示名称和价格。 |

### 启动时配置本机服务

按上面的步骤把管理启动器登记到 Codex 后，就可以直接生成页面。需要设定端口、数据目录或链接有效期时，在 Codex 的配置文件中把环境变量填到对应 MCP 的 `env` 段。Windows 的默认配置文件是 `%USERPROFILE%\.codex\config.toml`。已有这段配置时，在其中添加所需条目。下面把新建一次性页面的访问链接设为 30 分钟有效。

```toml
[mcp_servers.instant-page-mcp.env]
PAGE_MCP_LINK_TTL_SECONDS = "1800"
```

保存后重启该 MCP 会话。管理模式下可选的常用环境变量如下。 [Codex MCP 配置说明](https://learn.chatgpt.com/docs/extend/mcp?surface=cli#configure-with-configtoml)

| 参数名 | 作用 | 默认值（管理模式） |
| --- | --- | --- |
| `PAGE_MCP_PORT` | 页面服务监听端口 | 由系统分配。指定端口时先尝试该端口，被占用则改用空闲端口 |
| `PAGE_MCP_DATA_DIR` | 页面与记录存储目录 | Windows 上为 `%LOCALAPPDATA%\instant-page-mcp\data` |
| `PAGE_MCP_CONTEXT_FILE` | 宿主授权目录 JSON 路径 | 内置空业务上下文，支持内联生成表单和工作包 |
| `PAGE_MCP_CAPABILITY` | MCP 与页面服务的鉴权凭据 | 管理模式自动生成，独立部署时为两个进程配置同一个值 |
| `PAGE_MCP_LINK_TTL_SECONDS` | 新建一次性页面的链接有效期，单位为秒 | `0`，链接不设期限 |
| `PAGE_MCP_PRODUCT_CATALOG` | 授权商品目录 JSON 的路径 | 未启用商品目录 |

可用 `PAGE_MCP_MANAGED_HOME` 自定义管理目录，Windows 默认是 `%LOCALAPPDATA%\instant-page-mcp`。要使用 ERP 明细、共享字段或登记动作，先配置宿主上下文文件，再用 `describe_page_context({})` 查看授权引用。 [上下文样例](examples/context.json)

### 为一次任务配置页面

业务字段、校验和样式由智能体在调用 `generate_interaction_page` 时传入。可以直接在 Codex 说「用即页做车辆核对页，车架号必填且为 17 位，颜色可选黑色、红色、白色，默认白色」。下面是这句话对应的一次完整调用参数。

```json
{
  "request_id": "55843465-9a26-4fe6-9a52-c3b446a92106",
  "specification": {
    "title": "车辆信息核对",
    "purpose": "核对车架号和车身颜色后提交。",
    "fields": [
      {"ref":"vin","label":"车架号","type":"text","required":true,"min_length":17,"max_length":17},
      {"ref":"color","label":"车身颜色","type":"select","required":true,"options":["黑色","红色","白色"]}
    ],
    "blocks": [
      {"kind":"input","field_ref":"vin"},
      {"kind":"input","field_ref":"color"}
    ],
    "initial_values": {"color":"白色"},
    "appearance": {"theme":"blue","layout":"grid","locale":"zh-CN"},
    "actions": [{"kind":"submit_response","reference":"page-submit"}]
  }
}
```

`fields` 定义输入规则，`blocks` 决定显示顺序，`initial_values` 可以预填且用户可改。发起新任务时生成新的 UUID `request_id`，重试时沿用原来的请求号和规格。打开返回的 `url`，提交后用 `get_interaction_result({page_id})` 读取最终值。

### 宿主品牌和样式预览

**给宿主设置默认品牌。** 在 `PAGE_MCP_CONTEXT_FILE` 指向的 JSON 根级加入 `branding`，保存后重启 MCP 会话。一次性页面和工作包的表单、列表、详情都会继承这些默认值。下面的片段可合并到已有上下文。 [可运行的宿主上下文](examples/brand-context.json)

```json
{
  "branding": {
    "brand_name": "星云车队",
    "accent_color": "#4F46E5",
    "canvas_color": "#F8FAFC",
    "radius": "rounded",
    "density": "comfortable"
  }
}
```

| 参数 | 配置方法 |
| --- | --- |
| `brand_name` | 品牌名称，最多 60 个字符 |
| `logo_url` | 宿主 Logo，填 PNG、JPEG、WebP 或 GIF 的 Base64 数据 URI，完整值最多 65,536 个字符 |
| `accent_color`、`canvas_color` | 六位十六进制主色和背景色，例如 `#2563EB` 和 `#EFF6FF` |
| `radius` | `sharp` 小圆角、`rounded` 常规圆角、`pill` 胶囊形按钮 |
| `density` | `compact` 紧凑、`comfortable` 常规间距 |
| `theme`、`layout`、`locale` | 默认主题、页面布局、初始语言。 [可选取值](#页面外观和整页附件) |

**只给这一页换样式。** 可直接告诉 AI「用即页出一张核对页，主色用 `#2563EB`、背景用 `#EFF6FF`，间距紧凑」。一次性页把参数放进 `specification.appearance`，新建登记册放进 `definition.appearance`。

```json
{
  "appearance": {
    "accent_color": "#2563EB",
    "canvas_color": "#EFF6FF",
    "density": "compact"
  }
}
```

`appearance` 中写出的值逐项覆盖宿主的默认值，其余值继续继承。宿主已配置主色时，要换本页的配色可明确传 `accent_color`。Logo 统一通过宿主 `branding.logo_url` 配置。

**在本机看效果。** 安装 npm 包后运行下面任一命令，打开终端打印的三个链接即可预览普通表单、Excel 式表格和审批页。预览期间保持命令运行，按 Ctrl+C 结束。直接在源码仓库运行时，可用 `node bin/demo.mjs --preview`。

```powershell
instant-page-mcp-demo --preview
instant-page-mcp-demo --preview "D:\ipm\context.json"
```

<details>
<summary>宿主品牌样式实图预览（普通表单 / Excel 多列表格 / 审批决策页）</summary>

| 普通表单 | Excel 多列表格 | 审批决策页 |
| --- | --- | --- |
| [![带宿主 Logo 与自定义主色的普通表单预览](docs/images/ipm-branding-form-preview.png)](docs/images/ipm-branding-form-preview.png) | [![带宿主 Logo 与自定义主色的 Excel 多列表格预览](docs/images/ipm-branding-preview.png)](docs/images/ipm-branding-preview.png) | [![带宿主 Logo 与自定义主色的审批决策页预览](docs/images/ipm-branding-approval-preview.png)](docs/images/ipm-branding-approval-preview.png) |

</details>

### 为多次录入配置登记册

给 `open_work_package` 传 `package_ref` 和 `definition`。下面返回可重复录入的 `form_url` 和可查看记录的 `list_url`。

```json
{
  "package_ref": "vehicle-register-example",
  "definition": {
    "label": "车辆登记",
    "fields": [
      {"ref":"vin","label":"车架号","type":"text","required":true,"min_length":17,"max_length":17},
      {"ref":"color","label":"车身颜色","type":"select","required":true,"options":["黑色","红色","白色"]}
    ],
    "list_columns": ["vin","color"]
  }
}
```

`list_columns` 填要在列表展示的字段标识。重开原登记册只传 `package_ref`。每次提交有自己的 `record_id`，通过 `get_work_package_record({package_ref, record_id})` 回读。宿主已有固定版本的工作包页面时，按该版本和页面入口打开。 [完整车辆登记参数](examples/work-package-vehicle-registration.json) · [版本化页面入口](integrations/work-package/example-binding.json)

### 可配置参数一览

#### 页面内容与按钮

- **一次性页面**。在 `specification` 写入 `title`、`purpose`、`blocks` 和 `actions`。用 `fields` 定义本页输入项，`initial_values` 按字段标识预填，例如 `{"color":"白色"}`。表格可预填行数组。
- **页面区块**。用 `{"kind":"narrative","text":"请核对信息"}` 展示说明，用 `{"kind":"input","field_ref":"color"}` 引用输入字段。用 `facts` 或 `table` 加 `source_ref` 引用宿主数据。只读表格用 `columns` 选择展示列。
- **操作按钮**。每个动作配置 `kind`、`reference`，最多 4 个。只读页填 `"actions":[]`。`submit_response` 和 `decide_approval` 可内联 `label`，其他业务按钮使用宿主授权动作。 [审批参数](examples/page-conditional-quote-approval.json)
- **登记册**。在 `definition` 里用 `label` 命名、用 `fields` 配录入字段、用 `list_columns` 配列表列。已有登记册按 `package_ref` 打开。 [完整登记参数](examples/work-package-vehicle-registration.json)

#### 输入类型与校验

每个内联字段填写 `ref`、`label`、`type`，需要必填时加 `"required": true`。

| 类型 | 可选参数与写法 |
| --- | --- |
| 文本 `text`、长文本 `textarea` | `min_length`、`max_length`。固定 17 位就把两者都设为 `17` |
| 数字 `number` | `min`、`max`。需要整数时加 `"integer": true` |
| 日期 `date` | `min`、`max`，格式为 `YYYY-MM-DD` |
| 单选 `select`、多选 `multiselect` | `"options": ["黑色","红色","白色"]`。多选还可设 `min_choices`、`max_choices` |
| 特殊文本格式 `format` | `cn_mobile` 手机号、`cn_resident_id` 身份证、`secret` 一次性页密码框 |

一次性页面的文本、数字、日期和选择字段可通过 `"required_when":{"actions":["reject"]}` 实现驳回时必填，`reject` 是按钮的 `reference`。下拉可用 `"depends_on":{"field":"brand","options_by_value":{"品牌 A":["A100","A200"]}}`，同时把这些车型放进字段的 `options`。 [联动和条件必填完整参数](examples/page-conditional-quote-approval.json)

#### 表格、附件与外观

- **表格录入和选行**。字段写 `"type":"table"`，在 `columns` 配列。用 `initial_rows`、`min_rows`、`max_rows` 配行数，`row_numbers` 配行号，`allow_add_remove` 控制能否增删行，`selectable` 可选 `single` 或 `multiple`。 [批量录入参数](examples/page-batch-products.json)
- **表格列和计算**。列可用 `readonly` 固定值，`highlight` 标列。在预填行写 `"_highlight": true` 可标出整行。小计列可用 `"compute":{"op":"mul","refs":["qty","price"],"precision":2}`，`refs` 填前面已定义的数值列，`op` 也可用 `add`，`precision` 可设为 0 到 6。底部汇总可用 `"summary":"sum"` 或 `"count"`。 [差异核对与计算参数](examples/page-inventory-reconcile.json)
- **附件**。一次性页在 `specification.attachment` 配整页附件，表格逐行上传在 `columns` 配 `type: "image"`。可设置 `required`、`accept`、`multiple`、`max_files`。例如整页附件写 `{"label":"原件","accept":"images_and_pdf","multiple":true,"max_files":3}`。登记册整页收一份原件可用 `definition.attachment` 的 `label` 和 `required`，逐行多文件使用表格附件列。 [多附件参数](examples/page-invoice-collection.json)
- **样式与语言**。在 `specification.appearance` 或 `definition.appearance` 选 `theme` 配色、`layout` 布局、`locale` 初始语言和 `translations` 双语文案。 [蓝色、灰阶及其他样式写法](#页面外观和整页附件)

[完整 MCP 参数定义](src/schema.mjs)

## 内置能力

即页 **v0.11.0** 的核心运行在 Node.js 22 或更新版本，包含 **6 个 MCP 工具**，没有第三方运行时依赖。下面按用途归纳 **4 类、20 多项能力**。

### 架构与接入

- **工具与选型**。MCP 的 `initialize.instructions` 帮宿主选入口。一次性出页用 `generate_interaction_page`，重复录入用 `open_work_package`，提交后按页号或工作包记录号回读。[6 个 MCP 工具](#mcp-工具)
- **本机启动与自动更新**。管理启动器同时启动 MCP 和页面服务，并自动选取空闲端口。默认开启自动更新，每 24 小时最多查询一次 npm。新版通过 SHA-512 校验和 MCP 自检后，下次启动时切换。自动更新可关闭。[更新和本机端口](#更新和本机端口)

### 字段与页面区块

- **3 种只读区块**。`narrative` 放说明，`facts` 放摘要指标，`kind: "table"` 展示宿主查询出的明细。纯展示页设置 `actions: []`。
- **7 种页面输入字段和附件列**。`text`、`textarea`、`number`、`date`、`select`、`multiselect` 和 `type: "table"`。表格还可添加 `image` 列收集图片或 PDF。用 `initial_values` 预填一次性页的字段或表格行。

### 表格、审批与联动

- **批量录入、合并与修订**。Excel 或 WPS 多行粘贴可自动补行，输入框内按 Enter 跳至下一行同列。提交会跳过空行，校验错误定位到行和列。只有一个表格字段的工作包会合并多批明细，可「继续添加」或「全新录入」。详情支持编辑修订，沿用 `record_id` 并在 `history` 留下修改前快照。
- **表格计算与选行**。`compute` 支持 `mul`、`add` 和小数精度，按整数缩放计算。`summary` 支持列求和和计数。`readonly` 固定对照列，`highlight` 和 `_highlight` 标出差异，`selectable` 支持单选或多选并回读业务 `row_id`。
- **级联和审批**。用 `depends_on` 联动下拉选项，服务端校验父值与子值的组合。用 `required_when` 按选中的动作决定字段是否必填。一次性页可内联 `decide_approval` 等动作，单页最多 4 个操作按钮。

### 脱敏、附件、导出与外观

- **脱敏与凭据旁路**。`cn_mobile` 和 `cn_resident_id` 校验格式并按规则掩码。一次性页的 `secret` 文本字段用密码框收集。授权宿主可在提交后 5 分钟内通过本机 `POST /v1/pages/secret` 取用一次，成功取回后删除暂存值。
- **多附件与 PDF**。一次性页支持整页多附件，一次性页和工作包的表格列支持逐行附图或 PDF。行附件接受 PNG、JPEG、WebP、GIF，启用 `images_and_pdf` 后还可收集 PDF。图片可看缩略图，PDF 可通过回执或记录详情的附件链接打开。宿主可用回读的 `attachment_id` 取回文件。
- **CSV 与页面外观**。一次性表格回执和工作包记录列表均可导出带 UTF-8 BOM 的 CSV，含公式注入防护和敏感字段掩码。所有页面均支持七种主题和三种布局 `stacked`、`grid`、`wide`，以及页内切换 `zh-CN` 或 `en`。[页面外观和整页附件](#页面外观和整页附件)

## 页面示例

**11 个开箱即用场景**按业务用途分为四类。展开「实图预览」即可查看对应页面，示例 JSON 可在本机运行。

[登记与台账](#登记与台账) · [查询与核对](#查询与核对) · [审批与联动](#审批与联动) · [附件与敏感信息](#附件与敏感信息)

### 登记与台账

#### 1. 连续登记与台账

`open_work_package` 用字段定义生成录入表、记录列表和单条详情。车辆、产品、人员可以重复登记，每次提交都有独立的 `record_id`。

**示例** [车辆登记](examples/work-package-vehicle-registration.json)

<details>
<summary>实图预览</summary>

[![已保存两条记录的车辆登记台账](docs/images/scenarios/register-zh-CN.png)](docs/images/scenarios/register-zh-CN.png)

</details>

#### 2. Excel 式批量录入与逐行附图

用 `type: "table"` 收集多行明细。用户可从 Excel 或 WPS 复制后按 Ctrl+V，逐行选图并预览。仅含一个表格字段的工作包会汇总多批明细。「继续添加」向原台账追加一批，「全新录入」另开一次性页面。

**示例** [批量产品入库](examples/page-batch-products.json) · [多批入库台账](examples/work-package-batch-products.json)

<details>
<summary>实图预览</summary>

[![带逐行图片和合计的批量入库表](docs/images/scenarios/batch-zh-CN.png)](docs/images/scenarios/batch-zh-CN.png)

</details>

#### 3. 台账修订与 CSV 导出

联系地区变更后，从记录详情进入「编辑修订」，保存后继续使用原记录号，修改前的值留在历史快照。点击列表的「导出 CSV」，可在 Excel 核对更新后的明细，联系手机号按字段规则掩码。

**示例** [客户联系台账](examples/work-package-contact-register.json)

<details>
<summary>实图预览</summary>

[![已修订的联系台账展示脱敏手机号和导出 CSV 按钮](docs/images/scenarios/register-revision-zh-CN.png)](docs/images/scenarios/register-revision-zh-CN.png)

</details>

### 查询与核对

#### 4. 只读数据展示

宿主把查询得到的指标与明细登记到上下文，页面用 `facts` 展示摘要、用 `kind: "table"` 展示只读明细，并设置 `actions: []`。适合补足 ERP 缺少的临时列表或查询结果页。

**示例** [只读交车清单](examples/page-fleet-readonly.json) · [配套上下文](examples/context.json)

<details>
<summary>实图预览</summary>

[![含交车指标和缺项明细的只读页面](docs/images/scenarios/readonly-zh-CN.png)](docs/images/scenarios/readonly-zh-CN.png)

</details>

#### 5. 查询候选选择和多维筛选

用 `select` 从候选车牌中选一辆，用 `multiselect` 勾选多个部门或状态，用表格 `selectable` 勾选一条或多条订单。提交后返回选择值，表格还可带回业务 `row_id`，由宿主继续查询或办理。

**示例** [车牌筛选](examples/page-rent-query.json) · [调拨单勾选](examples/page-secret-approval.json)

<details>
<summary>实图预览</summary>

[![带候选车牌和多选状态的租金查询页](docs/images/scenarios/filter-zh-CN.png)](docs/images/scenarios/filter-zh-CN.png)

</details>

#### 6. 图片识别结果可编辑核对

宿主识别行驶证、发票等图片，再把结果作为 `initial_values` 预填到可编辑字段。需要随单提交原图时加 `attachment`。用户对照原件修改后，宿主回读最终提交值。

**示例** [行驶证核对](examples/page-license-review.json) · [上传原图配置](skills/instant-page-mcp/SKILL.md#主题布局和图片附件)

<details>
<summary>实图预览</summary>

[![预填行驶证字段和原图上传入口](docs/images/ipm-review-zh-CN.png)](docs/images/ipm-review-zh-CN.png)

</details>

#### 7. 盘点差异核对和报价计算

用 `readonly` 固定账面数量等基准列，用 `highlight` 标出差异原因列，或用行级 `_highlight` 标出异常行。`compute` 可按设定小数位计算数量乘单价等小计，`summary` 可在底部求和或计数。

**示例** [盘点差异核对](examples/page-inventory-reconcile.json) · [小计和合计](examples/page-batch-products.json)

<details>
<summary>实图预览</summary>

[![带异常高亮与计算列的盘点核对页](docs/images/ipm-table-zh-CN.png)](docs/images/ipm-table-zh-CN.png)

</details>

### 审批与联动

#### 8. 审批决策与关键操作确认

页面可展示摘要、待执行明细、意见框和最多 4 个已登记的操作按钮，如「同意放行」和「驳回修改」。动作可用 `decide_approval` 或宿主授权的命名空间动作。回读包含 `submission.action`（动作类型）、`submission.reference`（选中的按钮引用）和填写的意见，宿主依据原任务和权限执行审批或操作。

**示例** [采购审批请求](examples/page-approval.json) · [审批上下文](examples/approval-context.json)

<details>
<summary>实图预览</summary>

[![带采购明细和同意、驳回按钮的审批页](docs/images/scenarios/approval-zh-CN.png)](docs/images/scenarios/approval-zh-CN.png)

</details>

#### 9. 车辆报价联动审批

选品牌后联动车型。提交的车型须属于该品牌。点击「同意报价」时意见可选，点击「驳回报价」时必须填写原因。宿主按页号读回动作、车型、报价和意见。

**示例** [车辆报价联动审批](examples/page-conditional-quote-approval.json)

<details>
<summary>实图预览</summary>

[![报价审批表展示联动选择的车型、报价及两种处理按钮](docs/images/scenarios/conditional-approval-zh-CN.png)](docs/images/scenarios/conditional-approval-zh-CN.png)

</details>

### 附件与敏感信息

#### 10. 发票与合同多附件收集

一张页面收整单合同和逐行发票凭证。每行可附多份 PDF 或图片，整单可同时传合同和交付单。提交后在回执打开文件，宿主按附件标识取回原件。

**示例** [发票与合同收集](examples/page-invoice-collection.json)

<details>
<summary>实图预览</summary>

[![发票收集回执展示逐行发票附件、整单合同和 PDF 链接](docs/images/scenarios/invoice-files-zh-CN.png)](docs/images/scenarios/invoice-files-zh-CN.png)

</details>

#### 11. 敏感信息掩码与凭据旁路

`cn_mobile` 和 `cn_resident_id` 校验格式，回执和普通回读显示掩码。对密码、API Key 或授权码，给独立文本字段配置 `format: "secret"`。页面用密码框收集，普通回读显示 `***`。授权宿主可在 5 分钟内通过本机 `POST /v1/pages/secret` 取用一次，成功取回后即删除暂存值。

**示例** [手机号与身份证字段](examples/contact-intake-context.json) · [授权码旁路](examples/page-secret-approval.json)

<details>
<summary>实图预览</summary>

[![手机号、身份证和授权码已掩码的提交回执](docs/images/scenarios/masked-zh-CN.png)](docs/images/scenarios/masked-zh-CN.png)

</details>

运行只读交车清单或采购审批示例时，先让页面服务加载对应的上下文文件，例如用 `PAGE_MCP_CONTEXT_FILE` 指向它，再把请求 JSON 作为工具参数。宿主在实际接入时提供授权数据和动作引用。

用各场景的示例 JSON 可以在本机体验对应流程。新的一次性页面使用新的 UUID `request_id`。同一请求重试时沿用原编号和规格。

### 原生看板与图表日报

安装后运行以下命令。第一条生成资讯日报，第二条生成四套经营看板。每次演示在本机运行，按 Ctrl+C 结束后再试下一条。

```sh
instant-page-mcp-demo --dashboard
instant-page-mcp-demo --themes
```

将 [经营看板请求](examples/dashboard-fleet.json) 与 [配套上下文](examples/dashboard-context.json) 一起使用。要切换风格，修改下方的 `theme` 并换用新请求号。

```json
{"appearance":{"theme":"glass","layout":"wide"}}
```

在项目目录运行 `node bin/demo.mjs --dashboard`，打开终端给出的本机链接。用 [资讯日报样例](examples/dashboard.json) 调用一次 `generate_interaction_page` 即可生成同款页面。首次生成请换用新 UUID，重试保留同一请求号和参数。日报中前六天是模拟数据，最后一天按样例收录统计。

| 区块 | 配置 |
|---|---|
| `hero` | 仅放在第一位。使用页面标题和用途，可传 `eyebrow` 标明刊名、期次。 |
| `metrics` | 1–8 张指标卡。每项提供 `label`、`value` 和可选 `unit`。 |
| `chart` | 提供 `title`、`type` 和 `items`，每项包含标签 `label`、数值 `value`。模拟点设 `simulated: true`。可补充 `unit`、`note`、`source`。 |
| `section` | 用 `title` 和可选 `subtitle` 分组。 |
| `cards` | 1–20 张阅读卡，每项提供 `title`、`summary`，可选 `source`、`url` 及链接文字 `label`。 |
| `link` | 独立链接提供 `label` 和 `url`。链接仅支持 HTTPS，无需加载外部图表库。 |

折线图 `line`、柱状图 `bar` 支持 1–60 个点和负值。饼图 `pie`、环形图 `donut` 支持 1–12 项，数值非负且总和须大于零。统计数据由宿主提供，页面按生成时的数据展示。纯阅读传 `actions: []`。如需处理意见，可混排输入区块和审批按钮，确认后用 `get_interaction_result` 按页号回读。

### 原生单品展示与购买意向登记（0.9.0）

宿主配置商品目录后，使用现有 `generate_interaction_page` 工具即可生成一张单品页。支持规格按钮、色块、同源商品图、整数数量步进及实时金额预览。用户先预览再确认，宿主按 `page_id` 回读规格、货号、单价和合计。价格按授权商品版本在服务端重新校验，金额使用整数分。

<p align="center"><img src="docs/images/ipm-product-desktop.jpg" alt="即页原生商品页实测桌面效果" width="820"></p>

[手机尺寸预览](docs/images/ipm-product-mobile-390.jpg) · [确认回执](docs/images/ipm-product-receipt.jpg) · [商品目录](examples/product/catalog.json) · [MCP 请求](examples/product/generate.json)

本地体验（源码目录或安装产物中）

```powershell
node bin/demo.mjs --product
```

宿主可配置 `PAGE_MCP_PRODUCT_CATALOG` 为目录绝对路径，并让 `scope` 与 `PAGE_MCP_CONTEXT_FILE` 的 `principal`、`workspace`、`task` 一致。`describe_page_context` 返回授权商品和规格选项，图片由目录旁的 `media/` 提供。`product` 区块使用 `source_ref`、`option_refs` 和 `quantity_ref` 引用商品及原生输入字段。应用本期约束须使用 1 至 3 个必填单选规格、一个必填整数数量、一项 `submit_response` 动作以及有效默认值。

完成确认后，`get_interaction_result` 的 `submission.product_selection` 包含 `source_ref`、`revision`、`sku_id`、`currency`、`unit_price_minor`、`quantity`、`total_minor`。宿主后续核价、建单和收款。[完整接入与限制](examples/product/README.md)

## 版本升级记录

### 0.11.0 · 全页面主题切换

七种主题覆盖登记、台账、核对、审批、单品、回执和看板。新增右下角实时预览、单页选择、本站默认设置和恢复功能。原有六个 MCP 工具的调用方式不变。[发布说明](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.11.0)

### 0.10.0 · 原生看板与四套主题

新增指标卡、折线图、柱状图、饼图、环形图和资讯卡片。看板可与表格、输入字段和审批按钮混排。保留 6 个 MCP 工具和零外部运行时依赖。

### 0.9.0 · 原生单品展示

- 新增可选商品目录和 `product` 区块，通过现有六个 MCP 工具出页与回读。
- 支持规格联动图像、数量与金额预览、两步确认及版本检查，历史意向保留原金额。

### 0.8.3 · 手机端登记册列表

- 窄屏上，登记册标题独占一行，录入和导出操作排在标题下方并可换行。
- 产品明细按条显示为卡片，金额、数量和附件更易查看。「查看批次」仍可继续进入修订。
- 包含 0.8.2 的附件保留修复，以及 TXT、Markdown 等文档附件支持。

[GitHub Release](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.8.3) · [npm 0.8.3](https://www.npmjs.com/package/instant-page-mcp/v/0.8.3)

### 0.8.2 · 修订时保留附件，新增文档上传

- 登记册的编辑页展示已保存的整页和逐行附件。只改业务字段时，原附件继续随原记录和明细行保存。选择新文件时才替换对应附件栏。
- 拒绝提交已经过期的修订页，避免并行编辑把附件关联到错误的行。
- 设置 `accept: "images_and_documents"` 可上传 TXT、Markdown、CSV、DOCX、XLSX 和 PPTX。TXT、Markdown 支持纯文本预览和原文件下载。

[GitHub Release](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.8.2) · [npm 0.8.2](https://www.npmjs.com/package/instant-page-mcp/v/0.8.2)

### 0.8.1 · 登记册记录首次补图修复

- 修订无附件的旧记录并首次添加图片时，先把更新后的记录与附件写好，再发布到正式目录。原记录号和修订历史可继续使用。
- 兼容此前留下附件目录却缺少记录文件的情形，详情和回读可从原记录文件恢复。

[GitHub Release](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.8.1) · [npm 0.8.1](https://www.npmjs.com/package/instant-page-mcp/v/0.8.1)

### 0.8.0 · 宿主品牌、单页样式与预览

- 在宿主上下文配置默认品牌名、Logo、主色、背景、圆角或密度。一次性页和登记册继承同一套配置。
- 在出页参数的 `appearance` 中覆盖本页样式。在本机运行 `instant-page-mcp-demo --preview`，可同时预览表单、Excel 式表格和审批页。

[配置方法](#宿主品牌和样式预览) · [GitHub Release](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.8.0) · [npm 0.8.0](https://www.npmjs.com/package/instant-page-mcp/v/0.8.0)

### 0.7.2 · 工作包表格行附件修复

- **新记录可提交单个或多个行附件**。工作包会逐个保存文件。普通图片列可上传单张图片，多附件列可用 `multiple`、`max_files` 和 `accept: "images_and_pdf"` 收集图片与 PDF。
- **列表与详情可查看行附件**。记录列表和详情支持图片与 PDF 链接。宿主用 `get_work_package_record` 读回该条记录及行附件元数据。
- **工作包可内联声明扩展字段规则**。字段合同接受级联选项、只读列、合计、计算列、多选和附件配置等扩展属性。

61 项旧测试和新增的工作包行附件回归测试均通过，共 **62 项**。回归覆盖提交、列表、PDF 取回和 MCP 回读。

[GitHub 发布说明](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.7.2) · [npm 0.7.2](https://www.npmjs.com/package/instant-page-mcp/v/0.7.2) · [回归测试](https://github.com/joinwell52-AI/instant-page-mcp/blob/v0.7.2/test/v07-features.test.mjs)

### 0.7.1 · 多附件回读与 CSV 脱敏修复

- **整页多附件回读**。一次性页提交多个附件后，`get_interaction_result` 会在 `submission.attachments` 返回每个文件的标识、文件名、类型、大小和 SHA-256。
- **表格多附件回读**。一次性页的表格单元格内有多个附件时，MCP 可回读附件元数据数组。工作包记录回读也复用这套字段校验。
- **CSV 脱敏**。一次性表格回执和工作包记录列表都按字段规则脱敏。手机号、身份证号和 `secret` 字段按各自规则显示掩码。
- 0.7.1 的工作包新记录在提交行附件时会返回 HTTP 500。这个问题已在 [0.7.2](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.7.2) 修复。

源码 `npm test` 61 项全部通过。另用公开 npm 包复验了 MCP 回读和两种 CSV 导出。

[GitHub 发布说明](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.7.1) · [npm 0.7.1](https://www.npmjs.com/package/instant-page-mcp/v/0.7.1) · [回归测试](https://github.com/joinwell52-AI/instant-page-mcp/blob/v0.7.1/test/v07-features.test.mjs)

### 0.7.0 · 条件联动、PDF 附件、CSV 导出与记录修订

**按所点按钮决定是否必填。** 把审批意见配置为 `required_when: {"actions":["reject"]}`，其中 `reject` 是按钮的 `reference`。点「同意」时意见可留空，点「驳回」时服务端要求填写。一次性页可在 `decide_approval` 或 `submit_response` 动作中直接传 `label`，例如 `{"kind":"decide_approval","reference":"approve","label":"同意放行"}`。宿主读回按钮选择和字段后，按原任务权限执行业务动作。

**按父字段联动子选项。** 在 `select`、`multiselect` 或表格中的 `select` 列配置 `depends_on: {"field":"brand","options_by_value":{"品牌A":["车型一"],"品牌B":["车型二"]}}`。子字段的 `options` 列出全部候选项，`options_by_value` 划定各父值对应的子集。例如改选品牌后，页面更新可选车型，服务端也会校验提交的品牌与车型组合。

**在回执中预览多张图片和 PDF。** 整页 `attachment` 或表格 `image` 列可设置 `accept: "images_and_pdf"`、`multiple: true`、`max_files`。上传后可从回执打开 PDF 预览，也可查看图片缩略图。适用于发票、合同和逐行凭证。

**一键导出 CSV。** 工作包记录列表的 `GET /w/<id>/records.csv` 和一次性表格回执的 `GET /p/<id>/export.csv` 都有「导出 CSV」入口。文件采用带 BOM 的 UTF-8，便于 Excel 识别中文，并会转义可能被读成公式的单元格。

**修订已保存的工作包记录。** 从记录详情进入「编辑修订」并保存，沿用原 `record_id`。列表和回读显示修订后的值，`record.json` 的 `history` 保留修订前的字段快照。

0.7.0 发布时，整页多附件元数据缺失、表格多附件回读报错、一次性表格 CSV 中的手机号未掩码。这三项已在 [0.7.1](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.7.1) 修复。

源码 `npm test` 共 60 项通过，0 失败、0 跳过。公开 npm 包已在干净目录实装，验证了内联审批的页面提交和 MCP 回读。

[GitHub 发布说明](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.7.0) · [npm 0.7.0](https://www.npmjs.com/package/instant-page-mcp/v/0.7.0) · [专项测试](https://github.com/joinwell52-AI/instant-page-mcp/blob/v0.7.0/test/v07-features.test.mjs)

### 0.6.1 · 本机端口自动分配

管理启动器默认由系统分配空闲端口。显式设置 `PAGE_MCP_PORT` 时会优先尝试该端口。端口被占用时自动切换到空闲端口，支持多个 MCP 会话并行启动。

[发布说明与安装包](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.6.1) · [本机端口配置](#更新和本机端口)

### 0.6.0 · 多选、勾行、计算与凭据旁路

**多选条件和勾选业务行。** 仓库、部门或状态等候选项用 `type: "multiselect"`，通过 `options` 传入候选值，用 `min_choices` 和 `max_choices` 约束数量。表格设置 `selectable: "single"` 可单选一行，设置 `"multiple"` 可多选并使用表头全选。Agent 可在预填行中传订单号等业务 `row_id`。提交后，多选字段是字符串数组，可选表格返回 `rows`、`selected_indices` 和 `selected_rows`。索引以提交后去除空行的 `rows` 为准，从 0 开始。宿主可用所选行的 `row_id` 找回原任务里的订单。[批量调拨确认示例](examples/page-secret-approval.json)

例如勾选第二张调拨单后，`submission.values` 中的相关字段如下。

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

**在表格里计算小计和合计。** 给数字列设置 `compute: {"op":"mul","refs":["qty","price"],"precision":2}`，就能用前面的数量列和单价列计算小计。另一种操作 `"add"` 可加总同一行的数值列。录入时预览小计，提交时服务端按输入重算，回读结果包含计算列。例如数量 3、单价 0.1，回读的小计是数值 0.3。用 `summary: "sum"` 在表格底部展示该列合计，用 `"count"` 显示非空单元格数量。宿主需要总额时，可以用回读的明细计算。[产品入库计算示例](examples/page-batch-products.json)

**保留核对基准，突出差异。** 从 ERP 预填 SKU、账面数量和实盘数量。给 SKU 与账面数列加 `readonly: true`，用户在页面上可修改实盘数、选择差异原因和填写备注。用列级 `highlight: true` 强调差异原因栏，用行级 `_highlight: true` 标记已知异常行。即页回读最终明细，宿主可按原任务核对后再写入 ERP。[盘点差异核对示例](examples/page-inventory-reconcile.json)

**把授权码留在本机宿主通道。** 一次性页可以把独立文本字段设为 `type: "text"`、`format: "secret"`，供用户用密码框输入授权码。同页的业务字段正常回读，回执和 `get_interaction_result` 对授权码显示 `***`。宿主在提交后的 5 分钟内，使用 `Authorization: Bearer <PAGE_MCP_CAPABILITY>` 向本机 `POST /v1/pages/secret` 提交 `{page_id}`，从响应的 `secrets` 取值。成功取回后，服务端删除暂存值，普通回读标记 `submission.secret_consumed: true`。已取用或超时的凭据返回 `410 secret_consumed_or_expired`。[调拨授权码示例](examples/page-secret-approval.json)

[发布说明](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.6.0)

### 0.5.0 · 表格录入、逐行图片和多批台账

**像在 Excel 一样录入明细。** 将字段设为 `type: "table"`，再用 `columns` 定义文本、多行文本、数字、日期、下拉选项或图片列。每列可配置必填、数值范围、整数或候选项等校验。用户从 Excel 或 WPS 复制多行多列，在表格的起始单元格粘贴，即页按列填入并在允许的范围内补行。输入框内按 Enter 跳到下一行的同一列。提交会略过全空行，有误时指出具体行和列。用 `initial_rows`、`min_rows`、`max_rows` 控制行数，用 `row_numbers` 和 `allow_add_remove` 控制行号和加删。在一次性核对页，可用 `specification.initial_values` 按表格字段预填行数组。[一次性批量入库示例](examples/page-batch-products.json)

**为每条明细附图。** 在表格里加一列 `type: "image"`，例如让仓管给每件货物附上到货照。用户选图时可看缩略图，提交后可从回执打开原图。图片支持 PNG、JPEG、WebP 和 GIF，服务端按文件内容识别格式。一次性页的普通录入表在 `get_interaction_result` 中为每张图片返回 `attachment_id`、文件名、格式、大小和 SHA-256。宿主可用本机能力凭据向 `POST /v1/pages/attachment` 传入 `{page_id, attachment_id}` 读取原始字节。

**持续录入时用工作包。** 把同样的字段定义放进 `open_work_package` 的 `definition.fields`。工作包仅有一个表格字段时，记录列表把各批次的明细按录入顺序展开在同一张表。例如上午提交 2 行，下午提交 1 行，列表显示 3 条明细、2 批。「继续添加」录入下一批并汇入总表。「全新录入」用同一字段定义另开独立的一次性页面。每批仍有独立的 `record_id`，可从列表进入批次详情，或用 `get_work_package_record({package_ref, record_id})` 回读整批。[多批入库工作包示例](examples/work-package-batch-products.json)

[发布说明](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.5.0)

### 0.4.2 · 管理启动器与自动更新

管理启动器同时启动 MCP 和本机页面服务。后台检查并校验 npm 新版，验证通过后在下次启动时切换。自动更新默认开启，可以关闭或重新开启。

[发布说明](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.4.2)

### 0.4.1 · 首个公开 npm 版本

支持资料登记页、ERP 查询选择页和图片识别后的可编辑核对页。宿主可以按记录号或页号回读提交结果。

[发布说明](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.4.1)

## 页面外观和整页附件

### 蓝色或灰阶怎么配

可以直接对 Codex 说「用即页生成车辆核对页，页面颜色设为蓝色，双列布局」。调用工具时，把下面的 `appearance` 加到一次性页面的 `specification`，与 `fields` 同级。新建登记册时，把它加到 `definition`，录入、列表和详情会使用同一外观。

```json
{
  "appearance": {
    "theme": "blue",
    "layout": "grid",
    "locale": "zh-CN"
  }
}
```

### 配色和布局怎么选

| 想要的效果 | 在 `appearance` 中填写 |
| --- | --- |
| 默认绿色 | `"theme": "default"` |
| 蓝色 | `"theme": "blue"` |
| 灰阶。浅灰背景、深灰按钮 | `"theme": "mono"` |
| 玻璃拟态、暗色科技、柔和新拟态、杂志排版 | `"theme": "glass"`、`"dark"`、`"neo"`、`"editorial"` |
| 单列，适合逐项填写 | `"layout": "stacked"` |
| 双列，适合短字段比较多的核对页。小屏会排成单列 | `"layout": "grid"` |
| 宽版，适合列多的表格 | `"layout": "wide"` |

### 在当前页面预览和切换主题

从 0.11.0 起，登记表、查询、审批、看板、单品、台账和回执都能在右下角点 **主题**。选一张色卡就能在原页面预览，已填字段和已选文件会保留。点 **取消** 或按 Esc 可还原。

- **仅此页使用** 在当前标签页记住选择。同一张表的回执、同一本台账的列表与详情沿用该主题。
- **设为默认** 让当前浏览器在同一站点（协议、域名和端口相同）打开的其他页面也使用它。已单独选过主题的页面优先保留自己的选择。
- **清除默认，跟随页面设置** 清除本站个人默认和本页选择，依次采用页面的 `appearance.theme`、宿主的 `branding.theme`、清新绿。可在宿主上下文中写入 `"branding": {"theme":"blue"}` 设定起始主题。

**选主题的小建议**　日常登记用 `default`，审批用 `blue`，简洁报表用 `mono`。商品展示可试 `glass`，监控看板可试 `dark`，喜欢柔和立体按钮可选 `neo`，长文阅读可试 `editorial`。七种主题都可以搭配任意布局。个人偏好不会写入业务提交数据。无痕浏览、清除站点数据或服务更换端口后，可能需要重新设置。

从源码目录运行 `node bin/demo.mjs --showcase` 可对照预览各类页面。换主题无需重新生成页面。配色和布局可以独立组合。登记册的外观随定义保存，使用新定义开册时填写新的 `package_ref`。要做灰阶宽表，把示例的 `theme` 改成 `"mono"`、`layout` 改成 `"wide"`。省略 `appearance` 时继承宿主品牌。没有宿主品牌时使用默认绿色单列。用 `locale` 设定初始语言 `zh-CN` 或 `en`，用户可在页内切换。任务标题、说明和字段名可在 `translations` 提供中英文文案。

### 整页附件

需要随表单收原件时，在规格里加 `attachment`。一次性页可设 `accept: "images_and_pdf"` 和 `multiple: true` 来收多张图片或 PDF。 [多附件收集参数](examples/page-invoice-collection.json)

需要收文档时，设置 `accept: "images_and_documents"`。支持 PNG、JPEG、WebP、GIF、PDF、Markdown（.md）、TXT、CSV、DOCX、XLSX 和 PPTX。一次性页的整页附件、登记册的单个整页附件，以及表格的 `image` 附件列都可使用此选项。TXT 和 Markdown 可在浏览器中按纯文本预览，也可下载原文件。CSV 与 Office 文档提供原文件下载。单个文件最多 10 MiB，同时受整次提交的大小限制。

即页负责页面渲染、输入校验、记录保存和回读。图片识别、ERP 查询、审批权限和正式业务写入由宿主处理。跨设备分享可由宿主配置经过认证的 HTTPS 网关。

## MCP 工具

| 工具 | 输入与用途 |
| --- | --- |
| `describe_page_context` | 用 `{}` 查看当前授权范围的字段、数据引用、动作与登记册 |
| `generate_interaction_page` | 用 `request_id` 和 `specification` 生成一次性页面 |
| `get_interaction_page` | 按 `page_id` 获取页面链接和状态 |
| `get_interaction_result` | 按 `page_id` 回读提交状态和最终字段值 |
| `open_work_package` | 用 `package_ref` 打开登记册，或附 `definition` 创建登记表和列表 |
| `get_work_package_record` | 用 `package_ref` 和 `record_id` 读取单条登记记录 |

## 开发与接入资料

- [开发手册](通用即时页面生成器MCP-开发手册.md) · [智能体使用指南](skills/instant-page-mcp/SKILL.md) · [字段规范](schemas/work-package-fields-v1.schema.json)
- [版本化工作包示例](integrations/work-package/example-binding.json) · [开发规划](后续开发规划.md)
- [IPM Logo 下载](docs/images/ipm-logo.png)

在仓库根目录运行 `npm test`。用 `npm run demo` 从源码体验，或在 MCP 宿主登记 `node <仓库目录>/bin/managed.mjs`。可选的微信桥在 `integrations/weixin`，安装依赖后运行 `npm --prefix integrations/weixin test` 验证。

## 使用反馈与共建

欢迎提问、报告问题、建议新的使用场景，也欢迎贡献代码、文档、示例和翻译。

- **使用问题**。说明你想让即页完成什么，以及卡在哪一步。 [提交 Issue](https://github.com/joinwell52-AI/instant-page-mcp/issues/new)
- **报告问题**。如果方便，请附上即页版本、复现步骤、你预期的结果和实际表现。 [提交 Issue](https://github.com/joinwell52-AI/instant-page-mcp/issues/new)
- **功能建议**。描述业务场景，以及希望用户在页面上能完成什么。 [提交 Issue](https://github.com/joinwell52-AI/instant-page-mcp/issues/new)
- **提交贡献**。Fork 仓库，在自己的分支完成修改，再向本仓库的 `main` 提交 Pull Request。说明改了什么和如何验证，涉及代码时可在本机运行 `npm test`。 [Fork 仓库](https://github.com/joinwell52-AI/instant-page-mcp/fork) · [Pull Requests](https://github.com/joinwell52-AI/instant-page-mcp/pulls)

## 开源许可证

即页采用 MIT 许可证。[查看许可证全文](LICENSE)

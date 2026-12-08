<p align="center">
  <img src="docs/images/ipm-logo.png" alt="即页 · Instant Page MCP 标志" width="180">
</p>
<h1 align="center">即页 · Instant Page MCP（IPM）</h1>
<p align="center">让智能体为当前任务生成一张网页，交给人填写、核对或选择，再把结果读回原任务。</p>
<p align="center">
  <a href="https://www.npmjs.com/package/instant-page-mcp"><img src="docs/images/badges/npm-install.png" alt="从 npm 安装"></a>
  <a href="https://github.com/joinwell52-AI/instant-page-mcp/releases"><img src="docs/images/badges/github-releases.png" alt="GitHub Release"></a>
  <a href="https://nodejs.org/"><img src="docs/images/badges/node-compatibility.png" alt="Node.js 22+"></a>
  <a href="https://registry.modelcontextprotocol.io/v0.1/servers/io.github.joinwell52-AI%2Finstant-page-mcp/versions/latest"><img src="docs/images/badges/mcp-registry.png" alt="官方 MCP Registry"></a>
  <a href="LICENSE"><img src="docs/images/badges/license-mit.png" alt="MIT 许可证"></a>
</p>

**简体中文** · [English](README.en.md) · [下载和安装](#下载和安装) · [哪里可以找到 IPM](#哪里可以找到-ipm) · [页面示例](#页面示例) · [更多页面能力](#更多页面能力) · [MCP 工具](#mcp-工具) · [使用反馈](https://github.com/joinwell52-AI/instant-page-mcp/issues)

![即页 IPM 题图，展示从智能体消息出页到回读提交数据](docs/images/ipm-cover.png)

## 下载和安装

需要 **Node.js 22 或更新版本**。以下为 Windows PowerShell 命令。核心通过本机 stdio MCP 运行，可以独立安装。

```powershell
npm install -g instant-page-mcp@0.6.1
instant-page-mcp-managed status
instant-page-mcp-demo
```

在浏览器打开终端打印的车辆登记表和记录列表链接。按 Ctrl+C 结束演示，也可以用 `instant-page-mcp-demo --interaction` 体验一次性页面。

也可从 [GitHub Release](https://github.com/joinwell52-AI/instant-page-mcp/releases/tag/v0.6.1) 下载 `.tgz` 和 SHA-256 校验文件。在下载目录运行 `npm install -g .\instant-page-mcp-0.6.1.tgz`。

### 哪里可以找到 IPM

| 渠道 | 入口 |
| --- | --- |
| 安装与发布 | [npm](https://www.npmjs.com/package/instant-page-mcp) · [GitHub Releases](https://github.com/joinwell52-AI/instant-page-mcp/releases) |
| 官方 MCP Registry | [即页登记条目](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.joinwell52-AI%2Finstant-page-mcp/versions/latest) |
| 中文 MCP 目录 | [AgentHub](https://myagenthub.cn/p/io.github.joinwell52-AI/instant-page-mcp) |
| 其他 MCP 目录 | [AllMCPs](https://allmcps.com/mcp/instant-page-mcp-ipm) · [Serverdex](https://serverdex.io/server/io-github-joinwell52-ai-instant-page-mcp) · [TensorBlock](https://tensorblock.co/mcp/servers/github-joinwell52-ai-instant-page-mcp-53d4591d) · [VerifyMCP](https://verifymcp.io/servers/joinwell52-ai-instant-page-mcp/instant-page-mcp) |
| 开源目录收录 | [TensorBlock 收录 PR（已合并）](https://github.com/TensorBlock/awesome-mcp-servers/pull/7267) |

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

管理模式默认开启自动更新。启动时和运行期间每 24 小时检查 npm，校验并自检新版后在下次启动时切换。`status` 显示当前版本和待生效版本。想立即更新安装包，可运行 `npm install -g instant-page-mcp@0.6.1`，然后重启宿主的 MCP 会话。

- **0.6.1 管理启动器**默认由系统分配空闲端口。显式设置 `PAGE_MCP_PORT` 时先尝试该端口，被占用时自动改用空闲端口。
- 本机链接包含实际端口。重启后如果端口变化，可以用原 `page_id` 重新获取链接。固定地址交付可由宿主单独运行页面服务，并以相同端口和能力凭据连接 MCP。

迁移已有数据时沿用原来的 `PAGE_MCP_DATA_DIR`、`PAGE_MCP_CONTEXT_FILE` 和 `PAGE_MCP_CAPABILITY`。独立服务的启动参数和迁移步骤见[开发手册](通用即时页面生成器MCP-开发手册.md)。

## 页面示例

一次性页面用 `generate_interaction_page`，提交后按 `page_id` 回读。反复录入用 `open_work_package`，它返回录入页和记录列表，单条记录按 `package_ref` 和 `record_id` 读取。

| 要办的事 | 页面怎么用 | 可运行请求 |
| --- | --- | --- |
| 持续登记车辆 | 按车牌、车架号和尺寸等字段录入，提交后在列表中查看详情 | [车辆登记](examples/work-package-vehicle-registration.json) |
| 从 ERP 结果继续查询 | 展示查询上下文，让用户从候选车牌中选取，再由宿主继续查租金 | [租金查询](examples/page-rent-query.json) |
| 核对图片识别结果 | 预填可编辑字段，让用户对照原件修改，再回读最终值 | [行驶证核对](examples/page-license-review.json) |
| 批量入库和盘点 | 从 Excel 或 WPS 粘贴明细，逐行编辑、上传图片或核销差异 | [产品入库](examples/page-batch-products.json) · [盘点差异](examples/page-inventory-reconcile.json) |
| 调拨确认与凭据录入 | 收集业务字段，授权宿主单独读取敏感字段 | [凭据旁路](examples/page-secret-approval.json) |
| 采购审批决策 | 展示摘要与明细表，填写审批意见后点击同意或驳回（`decide_approval`） | [审批请求](examples/page-approval.json) · [审批上下文](examples/approval-context.json) |

![即页生成的可编辑行驶证核对表单，显示预填字段、提交按钮和语言选项](docs/images/ipm-review-zh-CN.png)

![即页生成的盘点差异表，显示账面数、实盘数、差异原因及高亮行](docs/images/ipm-table-zh-CN.png)

以上截图由即页生成，使用合成数据。示例 JSON 可直接作为对应 MCP 工具的参数。新的一次性页面使用新的 UUID `request_id`。同一请求重试时沿用原编号和规格。

### 更多页面能力

0.5 把表格录入、逐行图片和多批记录带进即页。0.6 增加多选、行勾选、表格计算和敏感字段旁路。下面的示例可以组合使用，例如先批量粘贴出库明细，再勾选本次要确认的行。

#### 0.5 · 表格录入、逐行图片和多批台账

**像在 Excel 一样录入明细。** 将字段设为 `type: "table"`，再用 `columns` 定义文本、多行文本、数字、日期、下拉选项或图片列。每列可配置必填、数值范围、整数或候选项等校验。用户从 Excel 或 WPS 复制多行多列，在表格的起始单元格粘贴，即页按列填入并在允许的范围内补行。输入框内按 Enter 跳到下一行的同一列。提交会略过全空行，有误时指出具体行和列。用 `initial_rows`、`min_rows`、`max_rows` 控制行数，用 `row_numbers` 和 `allow_add_remove` 控制行号和加删。在一次性核对页，可用 `specification.initial_values` 按表格字段预填行数组。[一次性批量入库示例](examples/page-batch-products.json)

**为每条明细附图。** 在表格里加一列 `type: "image"`，例如让仓管给每件货物附上到货照。用户选图时可看缩略图，提交后可从回执打开原图。图片支持 PNG、JPEG、WebP 和 GIF，服务端按文件内容识别格式。一次性页的普通录入表在 `get_interaction_result` 中为每张图片返回 `attachment_id`、文件名、格式、大小和 SHA-256。宿主可用本机能力凭据向 `POST /v1/pages/attachment` 传入 `{page_id, attachment_id}` 读取原始字节。

**持续录入时用工作包。** 把同样的字段定义放进 `open_work_package` 的 `definition.fields`。工作包仅有一个表格字段时，记录列表把各批次的明细按录入顺序展开在同一张表。例如上午提交 2 行，下午提交 1 行，列表显示 3 条明细、2 批。「继续添加」录入下一批并汇入总表。「全新录入」用同一字段定义另开独立的一次性页面。每批仍有独立的 `record_id`，可从列表进入批次详情，或用 `get_work_package_record({package_ref, record_id})` 回读整批。[多批入库工作包示例](examples/work-package-batch-products.json)

#### 0.6 · 多选、勾行、计算与凭据旁路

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

#### 页面外观和整页附件

宽表可用 `appearance.layout: "wide"`，短字段较多的核对页可用 `"grid"`，也可用默认的单列 `"stacked"`。主题可选 `default`、`blue` 或 `mono`。用 `appearance.locale` 指定初始语言，用户可在页内切换简体中文或英文。任务标题、说明和字段名可用 `appearance.translations` 提供两套文案。整份单据随字段提交时，在规格中另设 `attachment` 供用户上传原图。[外观与附件接入示例](skills/instant-page-mcp/SKILL.md#主题布局和图片附件)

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

## 开源许可证

即页采用 MIT 许可证。[查看许可证全文](LICENSE)

<p align="center">
  <img src="docs/images/ipm-logo.png" alt="即页 · Instant Page MCP 标志" width="340">
</p>
<h1 align="center">即页 · Instant Page MCP（IPM）</h1>
<p align="center">让智能体为当前任务生成一张网页，交给人填写、核对或选择，再把结果读回原任务。</p>
<p align="center">
  <a href="https://www.npmjs.com/package/instant-page-mcp"><img src="docs/images/badges/npm-install.png" alt="从 npm 安装"></a>
  <a href="https://github.com/joinwell52-AI/instant-page-mcp/releases"><img src="docs/images/badges/github-releases.png" alt="GitHub Release"></a>
  <a href="https://nodejs.org/"><img src="docs/images/badges/node-compatibility.png" alt="Node.js 22+"></a>
  <a href="https://registry.modelcontextprotocol.io/v0.1/servers/io.github.joinwell52-AI%2Finstant-page-mcp/versions/latest"><img src="docs/images/badges/mcp-registry.png" alt="官方 MCP Registry"></a>
</p>

**简体中文** · [English](README.en.md) · [下载和安装](#下载和安装) · [哪里可以找到 IPM](#哪里可以找到-ipm) · [页面示例](#页面示例) · [MCP 工具](#mcp-工具) · [使用反馈](https://github.com/joinwell52-AI/instant-page-mcp/issues)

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
| 签字与凭据录入 | 收集业务字段，授权宿主单独读取敏感字段 | [凭据旁路](examples/page-secret-approval.json) |

![即页生成的可编辑行驶证核对表单，显示预填字段、提交按钮和语言选项](docs/images/ipm-review-zh-CN.png)

![即页生成的盘点差异表，显示账面数、实盘数、差异原因及高亮行](docs/images/ipm-table-zh-CN.png)

以上截图由即页生成，使用合成数据。示例 JSON 可直接作为对应 MCP 工具的参数。新的一次性页面使用新的 UUID `request_id`。同一请求重试时沿用原编号和规格。

### 更多页面能力

- **多选和行勾选**。用 `multiselect` 收集多个选项。表格可配置单选或多选，并在回读时带回所选行和业务 `row_id`。
- **表格计算**。支持加法、乘法、精度设置、底部合计、只读列和差异高亮。
- **敏感字段旁路**。一次性页可用 `format: "secret"`。回执和普通 MCP 回读显示 `***`，本机单独暂存明文。授权宿主可在五分钟内通过本机接口取用一次，成功取用后删除暂存记录。
- **页面外观与附件**。支持主题和布局、页内中英文切换、可选原图。编辑表格还支持逐行图片。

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

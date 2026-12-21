# 即页原生单品页一期 · 本机验收

基线 0.8.3（1ddc5c0），本机候选 0.9.0。本次保留 6 个 MCP 工具及零运行时依赖。商品资料来自授权目录，保存结果为购买意向。仓库源码候选及本地 npm 安装验证，等待进一步实机验收。

## A01–A10

| 编号 | 检查结果 | 证据 |
|---|---|---|
| A01 | 本机浏览器通过，微信内置浏览器实机待验收 | 1366 / 360 / 390 px 宽度，整图等比显示，无横向溢出。原微信桥网关本地集成验证通过。 |
| A02 | 通过 | 27 个规格和数量用例通过真实 MCP、HTTP 预览、确认和回读，涵盖 9 个 SKU 和 1 / 2 / 20 件数量。 |
| A03 | 通过 | 陶土红横线版改为 72.50 元并升版，新版两本 ¥145，旧已保存两本仍 ¥136。 |
| A04 | 通过 | 空、0、负数、小数、21、不可用组合均拒绝。 |
| A05 | 通过 | 预览保持 open，返回保留字段，确认重试幂等，复用生成请求 UUID 返回原页面。 |
| A06 | 通过 | 价格、版本及下架校验阻止旧页登记，既有提交按原快照回读。 |
| A07 | 通过 | 缺图占位，拒绝越权读图、过期链接、超限图片、伪造摘要及额外价格字段。 |
| A08 | 通过 | 重启后通过 MCP 回读原页号、原规格、货号及金额。 |
| A09 | 通过 | 无目录时旧页面和工具正常，原功能全量回归通过。 |
| A10 | 通过 | 高山茶礼盒改为另一字段组合、图片和价格，禁用 JavaScript 后预览、确认并回读 ¥124。 |

## 实际结果

- [浏览器 MCP 回读记录](../examples/product/browser-result.json)
- [桌面](images/ipm-product-desktop.jpg) · [360px 手机](images/ipm-product-mobile-360.jpg) · [390px 手机](images/ipm-product-mobile-390.jpg) · [提交回执](images/ipm-product-receipt.jpg)
- 自动测试：72 项通过（含 6 项商品专项测试）。
- 样例检查：9 个 SKU，12 张图，27 组价格。使用任务书原图的等比压缩副本以保持已发布管理启动器的 2 MiB 包体限制，已重算并核验全部图片摘要。
- npm 实际安装：0.9.0，压缩包 1897901 字节，在独立空目录安装后用真实 MCP 和浏览器再次运行 A01、A05、A10。SHA-256 `53c89df791d43dde58193b9cc6eff681b885ab955ded0facee51bbcacaeff9c9`。
- 通过现有微信桥 mobile-pages 认证网关的本机 HTTP 集成检查，授权会话取图片、预览、确认、回读均正常，其他会话图片请求 403。
- 真实手机微信 WebView、真实 HTTPS 转发及生产微信会话仍需实机验收。

## 复跑

```powershell
node examples/product/verify.mjs
npm test
node bin/demo.mjs --product
```

可选的真实浏览器检查需已有 Playwright 浏览器。若项目外部安装 Playwright，可把其 index.mjs 的 file URL 赋给 IPM_PLAYWRIGHT_MODULE，随后运行：

```powershell
node test/product-browser.mjs
```

可设置 IPM_BROWSER_PACKAGE 指向干净目录的安装产物，而非源码目录。脚本在项目 docs/images 和 examples/product 写入本次实测截图与脱敏结果。


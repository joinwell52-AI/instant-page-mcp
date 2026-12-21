# Native product pages / 原生单品页（一期）

本地开发候选版本 0.9.0，示例采用虚构商品与演示价格。

## 本地运行 / Local demo

在源码根目录或解压后的 npm 包中运行：

```powershell
node bin/demo.mjs --product
```

Demo 通过真实 MCP 生成页面。打开提示的本地地址，选择陶土红和 7 mm 横线，数量改为 2，预览 ¥136，确认登记。在终端按回车回读结果，Ctrl+C 结束临时演示。

The demo generates a real page through MCP. Choose the clay-red cover, ruled paper and quantity 2, review ¥136 and confirm. Press Enter in the terminal to retrieve the result. Ctrl+C closes the temporary demo.

## 接入 / Integration

1. 使用 [catalog.json](catalog.json) 作为宿主商品目录。目录的 scope 与授权上下文 principal、workspace、task 三项完全一致。文件路径设置为 PAGE_MCP_PRODUCT_CATALOG，管理启动器会传递该环境参数，独立部署可通过 createPageService 的 productCatalog 传入路径。
2. 每个商品含 ref（对象键）、label、revision、description、attributes、currency（CNY）、unit、max_qty、variants、media，和可选 swatches。variants 的 sku_id、match、images、unit_price_minor 和 available 均由宿主管理。media 每项声明 file、mime、sha256、alt，可额外提供 label 作为图片切换按钮文案。
3. 使用 describe_page_context 发现商品标签、版本、规格原始值及数量限制。把 [generate.json](generate.json) 作为 generate_interaction_page 的参数，每次新请求生成 UUID。当前单品页限首个 product 区块及其 1–3 个必填 select 输入和一个必填整数 number 输入，使用单个 submit_response 和有效的 initial_values。
4. 预览阶段保持 open，明确确认才生成 submitted。get_interaction_result 按原页号返回原有字段与 product_selection，见 [expected-result.json](expected-result.json)。宿主以原任务和页号去重。业务方复核后按自己的流程创建订单或收款。

The catalog is host-owned. Set PAGE_MCP_PRODUCT_CATALOG or pass productCatalog to createPageService. Match the scope to the authorized context. Discover references through describe_page_context, then send generate.json with a new UUID. The initial version supports one product block followed by one to three required select inputs and one required integer quantity input, with one submit_response action and an available default combination. Use item labels and option values from the catalog. Review keeps the page open. Confirmation records the original values and a server-calculated product_selection.

## 版本、图片与校验 / Revision, media and validation

- 商品变动时更新 revision。每次出页及确认都会重新加载并整份校验目录。旧页保留展示快照，价格、货号、版本或可用状态变化时要求重新获取页面。已提交记录继续按原金额回读。
- 每商品至多 24 张 JPEG、PNG、WebP 图片，每张最多 2 MiB，每页合计 12 MiB。图片路径限制在目录旁 media/ 中，须匹配文件签名、摘要及声明类型。每个货号至多两张图片，允许共用；文件缺失时显示占位。样例图片为随任务书提供的等比缩小版，目录摘要已重新计算。
- 使用已有 /p/<page_id>/attachments/<uuid> 与 /p/<page_id>/submit 路由，网关按原页授权与到期规则处理。浏览器预览与确认均由服务端校验，通过签名确认令牌绑定已预览的规格及金额。
- 金额采用整数分。单品页一期适用单商品购买意向，后续购物车、库存、运费、优惠、实际建单及收款由宿主处理。禁用 JavaScript 时仍可在服务端预览、返回修改和确认。

Catalog changes require a new revision. The service loads and validates the whole catalog before generation and confirmation, retaining the page's original image and display snapshot. Expired prices and unavailable variants require a fresh page, while submitted results retain the original amount. Each product accepts up to 24 JPEG, PNG, or WebP images, with a 2 MiB limit per image and 12 MiB per page. Media must resolve within the catalog's media directory and match the registered SHA-256 and MIME signature. Missing files use placeholders. The existing authenticated page attachment and submission routes serve the images and process preview and confirmation. Browser scripts enhance the controls, while server-rendered preview and confirmation work with scripts disabled.

[27 sample cases](cases.json) · [Sample verifier](verify.mjs) · [MCP/browser result](browser-result.json)


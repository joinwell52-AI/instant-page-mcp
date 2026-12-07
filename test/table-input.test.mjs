import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { languageScriptHash } from '../src/appearance.mjs';
import { AnswerError, renderPage, validateAnswer } from '../src/render.mjs';
import { validToolArguments } from '../src/schema.mjs';
import { createPageService } from '../src/service.mjs';

const pngBytes = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
const jpgBytes = Buffer.from([255, 216, 255, 224, 0, 16, 74, 70, 73, 70, 0, 1]);

const productTableSpec = () => ({
  title: '产品批量入库登记',
  purpose: '一次录入最多 6 个产品，支持每行上传图片。',
  blocks: [{ kind: 'input', field_ref: 'items' }],
  fields: [{
    ref: 'items',
    label: '产品明细',
    type: 'table',
    required: true,
    initial_rows: 6,
    min_rows: 1,
    max_rows: 20,
    row_numbers: true,
    columns: [
      { ref: 'product_name', label: '产品名称', type: 'text', required: true },
      { ref: 'model', label: '型号', type: 'text', required: true },
      { ref: 'quantity', label: '数量', type: 'number', integer: true, min: 1, required: true },
      { ref: 'price', label: '价格', type: 'number', min: 0, required: true },
      { ref: 'spec', label: '规格', type: 'text' },
      { ref: 'warehouse', label: '仓库', type: 'text', required: true },
      { ref: 'deliverer', label: '送货人', type: 'text', required: true },
      { ref: 'delivery_date', label: '时间', type: 'date', required: true },
      { ref: 'photo', label: '图片', type: 'image' }
    ]
  }],
  actions: [{ kind: 'submit_response', reference: 'page-submit' }]
});

const emptyRegistry = { principal: 'p1', workspace: 'w1', task: 't1', facts: {}, tables: {}, fields: {}, actions: {} };

test('Excel 风格多列表格渲染 6 行、行号、列头、图片列与静态 CSP 脚本', () => {
  const args = { request_id: randomUUID(), specification: productTableSpec() };
  assert.equal(validToolArguments('generate_interaction_page', args), true);
  const html = renderPage(args.specification, emptyRegistry, {
    pageId: randomUUID(), state: 'open', formToken: 'tok-123'
  });
  assert.match(html, /class="ipm-excel"/);
  assert.match(html, /enctype="multipart\/form-data"/);
  assert.match(html, /name="field\.items\[5\]\.product_name"/);
  assert.match(html, /name="field\.items\[5\]\.photo"[^>]*type="file"/);
  assert.match(html, /data-ipm-table-add/);
  assert.match(html, /data-ipm-table-del/);
  const scripts = [...html.matchAll(/<script>([^]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  assert.equal('sha256-' + createHash('sha256').update(scripts[0][1]).digest('base64'), languageScriptHash);
});

test('表格校验跳过空行、校验非空行必填列并精确定位行号与列名', () => {
  const spec = productTableSpec();
  const okParams = new URLSearchParams({
    action: 'page-submit',
    'field.items[0].product_name': '螺丝',
    'field.items[0].model': 'M6',
    'field.items[0].quantity': '100',
    'field.items[0].price': '1.5',
    'field.items[0].warehouse': '一号仓',
    'field.items[0].deliverer': '张三',
    'field.items[0].delivery_date': '2026-12-07',
    'field.items[1].product_name': '',
    'field.items[1].model': ''
  });
  const ok = validateAnswer(spec, emptyRegistry, okParams);
  assert.equal(ok.fields.items.length, 1);
  assert.equal(ok.fields.items[0].quantity, 100);
  assert.equal(ok.fields.items[0].price, 1.5);

  const missingCol = new URLSearchParams(okParams);
  missingCol.set('field.items[1].product_name', '螺母');
  assert.throws(
    () => validateAnswer(spec, emptyRegistry, missingCol),
    err => err instanceof AnswerError && err.code === 'required' && err.fieldLabel === '产品明细 · 第 2 行 · 型号'
  );

  const allBlank = new URLSearchParams({ action: 'page-submit' });
  assert.throws(
    () => validateAnswer(spec, emptyRegistry, allBlank),
    err => err instanceof AnswerError && err.code === 'table_min_rows'
  );
});

test('端到端提交 6 行含每行图片，回读结构化数组并按 attachment_id 取回原图', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ipm-table-'));
  const contextFile = join(dir, 'context.json');
  writeFileSync(contextFile, JSON.stringify(emptyRegistry));
  const capability = 'cap-secret-123456789012345678901234567890';
  const service = createPageService({ directory: join(dir, 'data'), contextFile, capability });
  const port = await service.listen(0);
  const base = `http://127.0.0.1:${port}`;
  try {
    const genRes = await fetch(`${base}/v1/pages/generate`, {
      method: 'POST',
      headers: { authorization: `Bearer ${capability}`, 'content-type': 'application/json' },
      body: JSON.stringify({ request_id: randomUUID(), specification: productTableSpec() })
    });
    assert.equal(genRes.status, 200);
    const generated = await genRes.json();

    const pageHtml = await (await fetch(generated.url)).text();
    const tokenMatch = /name="form_token" value="([^"]+)"/.exec(pageHtml);
    assert(tokenMatch);

    const form = new FormData();
    form.set('form_token', tokenMatch[1]);
    form.set('action', 'page-submit');
    for (let i = 0; i < 6; i++) {
      form.set(`field.items[${i}].product_name`, `产品${i + 1}`);
      form.set(`field.items[${i}].model`, `M-${i + 1}`);
      form.set(`field.items[${i}].quantity`, String((i + 1) * 10));
      form.set(`field.items[${i}].price`, String(12.5 + i));
      form.set(`field.items[${i}].spec`, `规格${i + 1}`);
      form.set(`field.items[${i}].warehouse`, '中心仓');
      form.set(`field.items[${i}].deliverer`, '李四');
      form.set(`field.items[${i}].delivery_date`, '2026-12-07');
      const isPng = i % 2 === 0;
      form.set(`field.items[${i}].photo`, new File([isPng ? pngBytes : jpgBytes], `item-${i + 1}.${isPng ? 'png' : 'jpg'}`, {
        type: isPng ? 'image/png' : 'image/jpeg'
      }));
    }
    const submitUrl = new URL(generated.url);
    submitUrl.pathname += '/submit';
    const subRes = await fetch(submitUrl, {
      method: 'POST',
      headers: { origin: base },
      body: form,
      redirect: 'manual'
    });
    assert.equal(subRes.status, 303);

    const resultRes = await fetch(`${base}/v1/pages/result`, {
      method: 'POST',
      headers: { authorization: `Bearer ${capability}`, 'content-type': 'application/json' },
      body: JSON.stringify({ page_id: generated.page_id })
    });
    assert.equal(resultRes.status, 200);
    const result = await resultRes.json();
    assert.equal(result.state, 'submitted');
    assert.equal(result.submission.values.items.length, 6);
    assert.equal(result.submission.values.items[0].photo.filename, 'item-1.png');
    assert.equal(result.submission.values.items[1].photo.filename, 'item-2.jpg');

    const attId = result.submission.values.items[1].photo.attachment_id;
    const attRes = await fetch(`${base}/v1/pages/attachment`, {
      method: 'POST',
      headers: { authorization: `Bearer ${capability}`, 'content-type': 'application/json' },
      body: JSON.stringify({ page_id: generated.page_id, attachment_id: attId })
    });
    assert.equal(attRes.status, 200);
    assert.equal(attRes.headers.get('content-type'), 'image/jpeg');
    assert.deepEqual(Buffer.from(await attRes.arrayBuffer()), jpgBytes);

    const submittedUrl = new URL(generated.url);
    const submittedHtml = await (await fetch(submittedUrl)).text();
    assert.match(submittedHtml, /data-ipm-att-src="\/p\/[^"]+\/attachments\//);
    assert.match(submittedHtml, /data-ipm-next/);
    const nextUrl = new URL(`/p/${generated.page_id}/next`, base);
    nextUrl.search = submittedUrl.search;
    const nextRes = await fetch(nextUrl, { method: 'GET', redirect: 'manual' });
    assert.equal(nextRes.status, 303);
    assert.match(nextRes.headers.get('location') ?? '', /\/p\/[a-f0-9-]+\?k=/i);
    const browserAttUrl = new URL(`/p/${generated.page_id}/attachments/${attId}`, base);
    browserAttUrl.search = submittedUrl.search;
    const browserAttRes = await fetch(browserAttUrl);
    assert.equal(browserAttRes.status, 200);
    assert.deepEqual(Buffer.from(await browserAttRes.arrayBuffer()), jpgBytes);
  } finally {
    await service.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('工作包多列表格支持多次批量录入并在查看列表自动合并显示全部行', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ipm-wp-table-'));
  const contextFile = join(dir, 'context.json');
  writeFileSync(contextFile, JSON.stringify(emptyRegistry));
  const capability = 'cap-secret-123456789012345678901234567890';
  const service = createPageService({ directory: join(dir, 'data'), contextFile, capability });
  const port = await service.listen(0);
  const base = `http://127.0.0.1:${port}`;
  try {
    const openRes = await fetch(`${base}/v1/work-packages/open`, {
      method: 'POST',
      headers: { authorization: `Bearer ${capability}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        package_ref: 'vehicles-wp-1',
        definition: {
          label: '车辆批量录入登记',
          fields: productTableSpec().fields
        }
      })
    });
    assert.equal(openRes.status, 200);
    const opened = await openRes.json();

    const submitBatch = async (names) => {
      const html = await (await fetch(opened.form_url)).text();
      const token = /name="form_token" value="([^"]+)"/.exec(html)[1];
      const form = new FormData();
      form.set('form_token', token);
      names.forEach((name, i) => {
        form.set(`field.items[${i}].product_name`, name);
        form.set(`field.items[${i}].model`, 'M1');
        form.set(`field.items[${i}].quantity`, '1');
        form.set(`field.items[${i}].price`, '100');
        form.set(`field.items[${i}].warehouse`, 'A仓');
        form.set(`field.items[${i}].deliverer`, '张三');
        form.set(`field.items[${i}].delivery_date`, '2026-12-07');
      });
      const res = await fetch(opened.form_url, {
        method: 'POST', headers: { origin: base }, body: form, redirect: 'manual'
      });
      assert.equal(res.status, 303);
    };

    await submitBatch(['第一批-车A', '第一批-车B']);
    await submitBatch(['第二批-车C']);

    const listHtml = await (await fetch(opened.list_url)).text();
    assert.match(listHtml, /共 3 条明细（2 批）/);
    assert.match(listHtml, /第一批-车A/);
    assert.match(listHtml, /第一批-车B/);
    assert.match(listHtml, /第二批-车C/);
    assert.match(listHtml, /继续添加/);
    assert.match(listHtml, /全新录入/);
  } finally {
    await service.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

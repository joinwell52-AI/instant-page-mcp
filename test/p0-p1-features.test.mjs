import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { languageScriptHash } from '../src/appearance.mjs';
import { computeExactDecimal } from '../src/field-rules.mjs';
import { renderPage, validateAnswer } from '../src/render.mjs';
import { validToolArguments } from '../src/schema.mjs';
import { createPageService } from '../src/service.mjs';

const emptyRegistry = { principal: 'p1', workspace: 'w1', task: 't1', facts: {}, tables: {}, fields: {}, actions: {} };

test('P0-1 敏感字段 secret 旁路录入：回执与结果脱敏，宿主阅后即焚', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ipm-secret-'));
  const contextFile = join(dir, 'context.json');
  writeFileSync(contextFile, JSON.stringify(emptyRegistry));
  const capability = 'cap-secret-123456789012345678901234567890';
  const service = createPageService({ directory: join(dir, 'data'), contextFile, capability });
  const port = await service.listen(0);
  const base = `http://127.0.0.1:${port}`;
  try {
    const spec = {
      title: '凭据旁路录入',
      purpose: '请输入系统 API Key。',
      blocks: [{ kind: 'input', field_ref: 'api_key' }],
      fields: [{ ref: 'api_key', label: 'API Key', type: 'text', format: 'secret', required: true }],
      actions: [{ kind: 'submit_response', reference: 'page-submit' }]
    };
    const genRes = await fetch(`${base}/v1/pages/generate`, {
      method: 'POST',
      headers: { authorization: `Bearer ${capability}`, 'content-type': 'application/json' },
      body: JSON.stringify({ request_id: randomUUID(), specification: spec })
    });
    const generated = await genRes.json();
    const openHtml = await (await fetch(generated.url)).text();
    assert.match(openHtml, /type="password"/);
    const token = /name="form_token" value="([^"]+)"/.exec(openHtml)[1];

    const submitUrl = new URL(generated.url);
    submitUrl.pathname += '/submit';
    const subRes = await fetch(submitUrl, {
      method: 'POST',
      headers: { origin: base, 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ form_token: token, action: 'page-submit', 'field.api_key': 'sk-live-super-secret-999' }),
      redirect: 'manual'
    });
    assert.equal(subRes.status, 303);

    const submittedHtml = await (await fetch(generated.url)).text();
    assert.doesNotMatch(submittedHtml, /sk-live-super-secret-999/);
    assert.match(submittedHtml, /\*\*\*/);

    const resultRes = await fetch(`${base}/v1/pages/result`, {
      method: 'POST',
      headers: { authorization: `Bearer ${capability}`, 'content-type': 'application/json' },
      body: JSON.stringify({ page_id: generated.page_id })
    });
    const result = await resultRes.json();
    assert.equal(result.submission.values.api_key, '***');

    // First host consumption returns plaintext and burns it immediately
    const sec1 = await fetch(`${base}/v1/pages/secret`, {
      method: 'POST',
      headers: { authorization: `Bearer ${capability}`, 'content-type': 'application/json' },
      body: JSON.stringify({ page_id: generated.page_id })
    });
    assert.equal(sec1.status, 200);
    const sec1Json = await sec1.json();
    assert.equal(sec1Json.consumed, true);
    assert.equal(sec1Json.secrets.api_key, 'sk-live-super-secret-999');

    // Second read fails with 410 secret_consumed_or_expired
    const sec2 = await fetch(`${base}/v1/pages/secret`, {
      method: 'POST',
      headers: { authorization: `Bearer ${capability}`, 'content-type': 'application/json' },
      body: JSON.stringify({ page_id: generated.page_id })
    });
    assert.equal(sec2.status, 410);
  } finally {
    await service.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('P0-2 & P1-1 多选框、表格行勾选（含 row_id）、精确小数计算与 CSP 校验', () => {
  assert.equal(computeExactDecimal('mul', [0.1, 3], 2), 0.3);
  assert.equal(computeExactDecimal('add', [0.1, 0.2], 2), 0.3);

  const spec = {
    title: '批量出库与报价核对',
    purpose: '勾选要出库的明细并自动计算金额。',
    blocks: [{ kind: 'input', field_ref: 'depts' }, { kind: 'input', field_ref: 'lines' }],
    fields: [
      { ref: 'depts', label: '适用部门', type: 'multiselect', options: ['华东仓', '华南仓', '华北仓'], min_choices: 1, required: true },
      {
        ref: 'lines', label: '明细', type: 'table', selectable: 'multiple', initial_rows: 3, min_rows: 1,
        columns: [
          { ref: 'name', label: '品名', type: 'text', readonly: true, required: true },
          { ref: 'qty', label: '数量', type: 'number', min: 0, required: true },
          { ref: 'price', label: '单价', type: 'number', min: 0, required: true },
          { ref: 'amount', label: '小计', type: 'number', compute: { op: 'mul', refs: ['qty', 'price'], precision: 2 }, summary: 'sum' }
        ]
      }
    ],
    initial_values: {
      depts: ['华东仓'],
      lines: [
        { row_id: 'r-101', name: '配件A', qty: 3, price: 0.1 },
        { row_id: 'r-102', name: '配件B', qty: 2, price: 1.25 }
      ]
    },
    actions: [{ kind: 'submit_response', reference: 'page-submit' }]
  };

  assert.equal(validToolArguments('generate_interaction_page', { request_id: randomUUID(), specification: spec }), true);
  const html = renderPage(spec, emptyRegistry, { pageId: randomUUID(), state: 'open', formToken: 'tok-1' });
  assert.match(html, /class="ipm-multiselect"/);
  assert.match(html, /data-ipm-select-all/);
  assert.match(html, /data-compute-op="mul"/);
  assert.match(html, /data-summary-col="amount"/);
  const scripts = [...html.matchAll(/<script>([^]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  assert.equal('sha256-' + createHash('sha256').update(scripts[0][1]).digest('base64'), languageScriptHash);

  const form = new URLSearchParams([
    ['action', 'page-submit'],
    ['field.depts', '华东仓'],
    ['field.depts', '华南仓'],
    ['field.lines[0].__row_id', 'r-101'],
    ['field.lines[0].name', '配件A'],
    ['field.lines[0].qty', '3'],
    ['field.lines[0].price', '0.1'],
    ['field.lines[2].__row_id', 'r-102'],
    ['field.lines[2].name', '配件B'],
    ['field.lines[2].qty', '2'],
    ['field.lines[2].price', '1.25'],
    ['field.lines.__selected', '2']
  ]);
  const parsed = validateAnswer(spec, emptyRegistry, form);
  assert.deepEqual(parsed.fields.depts, ['华东仓', '华南仓']);
  assert.equal(parsed.fields.lines.rows[0].amount, 0.3);
  assert.equal(parsed.fields.lines.rows[1].amount, 2.5);
  assert.deepEqual(parsed.fields.lines.selected_indices, [1]);
  assert.equal(parsed.fields.lines.selected_rows[0].row_id, 'r-102');
});

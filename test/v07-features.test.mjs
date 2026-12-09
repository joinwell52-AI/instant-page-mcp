import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { AnswerError, renderPage, validateAnswer } from '../src/render.mjs';
import { validToolArguments } from '../src/schema.mjs';
import { createPageService } from '../src/service.mjs';

const emptyRegistry = { principal: 'p1', workspace: 'w1', task: 't1', facts: {}, tables: {}, fields: {}, actions: {} };
const pngBytes = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13]);
const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF');

test('内联审批按钮 + required_when 条件必填 + depends_on 级联联动', () => {
  const spec = {
    title: '车辆调价审批',
    purpose: '驳回时意见必填，车系随品牌联动。',
    blocks: [
      { kind: 'input', field_ref: 'brand' },
      { kind: 'input', field_ref: 'series' },
      { kind: 'input', field_ref: 'comment' }
    ],
    fields: [
      { ref: 'brand', label: '品牌', type: 'select', options: ['比亚迪', '吉利'], required: true },
      {
        ref: 'series', label: '车系', type: 'select', options: ['海豚', '海鸥', '曹操', '关羽'], required: true,
        depends_on: { field: 'brand', options_by_value: { '比亚迪': ['海豚', '海鸥'], '吉利': ['曹操', '关羽'] } }
      },
      { ref: 'comment', label: '审批意见', type: 'textarea', required_when: { actions: ['reject'] } }
    ],
    actions: [
      { kind: 'decide_approval', reference: 'approve', label: '同意放行' },
      { kind: 'decide_approval', reference: 'reject', label: '驳回修改' }
    ]
  };
  assert.equal(validToolArguments('generate_interaction_page', { request_id: randomUUID(), specification: spec }), true);
  const html = renderPage(spec, emptyRegistry, { pageId: randomUUID(), state: 'open', formToken: 'tok' });
  assert.match(html, /data-depends-field="brand"/);
  assert.match(html, /同意放行/);
  assert.match(html, /驳回修改/);

  // Approve without comment -> OK
  const approved = validateAnswer(spec, emptyRegistry, new URLSearchParams({
    action: 'approve', 'field.brand': '比亚迪', 'field.series': '海豚', 'field.comment': ''
  }));
  assert.equal(approved.action.reference, 'approve');

  // Reject without comment -> AnswerError
  assert.throws(
    () => validateAnswer(spec, emptyRegistry, new URLSearchParams({
      action: 'reject', 'field.brand': '比亚迪', 'field.series': '海豚', 'field.comment': ''
    })),
    err => err instanceof AnswerError && err.code === 'required' && err.fieldRef === 'comment'
  );

  // Reject with comment -> OK
  const rejected = validateAnswer(spec, emptyRegistry, new URLSearchParams({
    action: 'reject', 'field.brand': '吉利', 'field.series': '曹操', 'field.comment': '价格偏高'
  }));
  assert.equal(rejected.fields.comment, '价格偏高');

  // Mismatched cascade -> AnswerError
  assert.throws(
    () => validateAnswer(spec, emptyRegistry, new URLSearchParams({
      action: 'approve', 'field.brand': '比亚迪', 'field.series': '曹操'
    })),
    err => err instanceof AnswerError && err.code === 'invalid_choice'
  );
});

test('多文件与 PDF 附件上传预览 + 一次性页导出 CSV', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ipm-v07-'));
  const contextFile = join(dir, 'context.json');
  writeFileSync(contextFile, JSON.stringify(emptyRegistry));
  const capability = 'cap-secret-123456789012345678901234567890';
  const service = createPageService({ directory: join(dir, 'data'), contextFile, capability });
  const port = await service.listen(0);
  const base = `http://127.0.0.1:${port}`;
  try {
    const spec = {
      title: '发票与车辆核对',
      purpose: '支持多文件及 PDF 发票上传与 CSV 导出。',
      blocks: [{ kind: 'input', field_ref: 'items' }],
      fields: [{
        ref: 'items', label: '明细', type: 'table', initial_rows: 1, min_rows: 1,
        columns: [
          { ref: 'name', label: '名称', type: 'text', required: true },
          { ref: 'docs', label: '凭证', type: 'image', accept: 'images_and_pdf', multiple: true, max_files: 5 }
        ]
      }],
      attachment: { label: '整单附件', accept: 'images_and_pdf', multiple: true, max_files: 5 },
      actions: [{ kind: 'submit_response', reference: 'page-submit' }]
    };
    const genRes = await fetch(`${base}/v1/pages/generate`, {
      method: 'POST',
      headers: { authorization: `Bearer ${capability}`, 'content-type': 'application/json' },
      body: JSON.stringify({ request_id: randomUUID(), specification: spec })
    });
    const generated = await genRes.json();
    const html = await (await fetch(generated.url)).text();
    const token = /name="form_token" value="([^"]+)"/.exec(html)[1];

    const form = new FormData();
    form.set('form_token', token);
    form.set('action', 'page-submit');
    form.set('field.items[0].name', '=SUM(1,2)');
    form.append('field.items[0].docs', new File([pngBytes], 'pic.png', { type: 'image/png' }));
    form.append('field.items[0].docs', new File([pdfBytes], 'invoice.pdf', { type: 'application/pdf' }));
    form.append('attachment', new File([pdfBytes], 'contract.pdf', { type: 'application/pdf' }));

    const submitUrl = new URL(generated.url);
    submitUrl.pathname += '/submit';
    const subRes = await fetch(submitUrl, { method: 'POST', headers: { origin: base }, body: form, redirect: 'manual' });
    assert.equal(subRes.status, 303);

    const submittedHtml = await (await fetch(generated.url)).text();
    assert.match(submittedHtml, /invoice\.pdf/);
    assert.match(submittedHtml, /contract\.pdf/);
    assert.match(submittedHtml, /导出 CSV/);

    const resultRes = await fetch(`${base}/v1/pages/result`, {
      method: 'POST',
      headers: { authorization: `Bearer ${capability}`, 'content-type': 'application/json' },
      body: JSON.stringify({ page_id: generated.page_id })
    });
    const result = await resultRes.json();
    assert.equal(result.submission.values.items[0].docs.length, 2);
    const pdfAttId = result.submission.values.items[0].docs[1].attachment_id;

    const pdfRes = await fetch(`${base}/p/${generated.page_id}/attachments/${pdfAttId}${new URL(generated.url).search}`);
    assert.equal(pdfRes.status, 200);
    assert.equal(pdfRes.headers.get('content-type'), 'application/pdf');
    assert.deepEqual(Buffer.from(await pdfRes.arrayBuffer()), pdfBytes);

    const csvRes = await fetch(`${base}/p/${generated.page_id}/export.csv${new URL(generated.url).search}`);
    assert.equal(csvRes.status, 200);
    assert.match(csvRes.headers.get('content-type'), /text\/csv/);
    const csvText = await csvRes.text();
    assert.match(csvText, /'=SUM\(1,2\)/);
  } finally {
    await service.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('工作包记录修订与 CSV 导出', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ipm-wp-edit-'));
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
        package_ref: 'cars-edit-v1',
        definition: {
          label: '车辆台账',
          fields: [
            { ref: 'plate', label: '车牌', type: 'text', required: true },
            { ref: 'price', label: '价格', type: 'number', min: 0, required: true }
          ]
        }
      })
    });
    const opened = await openRes.json();
    const formHtml = await (await fetch(opened.form_url)).text();
    const token = /name="form_token" value="([^"]+)"/.exec(formHtml)[1];
    const [recordId] = token.split('.');

    const sub = await fetch(opened.form_url, {
      method: 'POST',
      headers: { origin: base, 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ form_token: token, 'field.plate': '苏A11111', 'field.price': '100000' }),
      redirect: 'manual'
    });
    assert.equal(sub.status, 303);

    // An older edit could leave a record directory without record.json beside the flat JSON.
    const contexts = join(dir, 'data', 'contexts');
    const packageId = new URL(opened.form_url).pathname.split('/')[2];
    const recordDir = join(contexts, readdirSync(contexts)[0], 'work-packages', packageId, 'records', recordId);
    mkdirSync(join(recordDir, 'attachments'), { recursive: true });

    const editUrl = opened.list_url.replace('/records', `/records/${recordId}/edit`);
    const editHtml = await (await fetch(editUrl)).text();
    assert.match(editHtml, /value="苏A11111"/);
    const editToken = /name="form_token" value="([^"]+)"/.exec(editHtml)[1];

    const editPost = await fetch(editUrl, {
      method: 'POST',
      headers: { origin: base, 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ form_token: editToken, 'field.plate': '苏A22222', 'field.price': '120000' }),
      redirect: 'manual'
    });
    assert.equal(editPost.status, 303);

    const listHtml = await (await fetch(opened.list_url)).text();
    assert.match(listHtml, /苏A22222/);
    assert.doesNotMatch(listHtml, /苏A11111/);
    assert.match(listHtml, /导出 CSV/);

    const csvUrl = opened.list_url.replace('/records', '/records.csv');
    const csvText = await (await fetch(csvUrl)).text();
    assert.match(csvText, /苏A22222,120000/);

    const recRes = await fetch(`${base}/v1/work-packages/record`, {
      method: 'POST',
      headers: { authorization: `Bearer ${capability}`, 'content-type': 'application/json' },
      body: JSON.stringify({ package_ref: 'cars-edit-v1', record_id: recordId })
    });
    const rec = await recRes.json();
    assert.equal(rec.values.plate, '苏A22222');
    assert.equal(rec.values.price, 120000);
    const saved = JSON.parse(readFileSync(join(recordDir, 'record.json'), 'utf8'));
    assert.equal(saved.history[0].values.plate, '苏A11111');
  } finally {
    await service.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('MCP stdio 回读整页多附件、表格多附件与 CSV 脱敏导出回归测试', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ipm-v071-mcp-'));
  const contextFile = join(dir, 'context.json');
  writeFileSync(contextFile, JSON.stringify(emptyRegistry));
  const capability = 'cap-secret-123456789012345678901234567890';
  const service = createPageService({ directory: join(dir, 'data'), contextFile, capability });
  const port = await service.listen(0);
  const base = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ['bin/mcp.mjs'], {
    cwd: process.cwd(),
    env: { ...process.env, PAGE_MCP_PORT: String(port), PAGE_MCP_CAPABILITY: capability },
    stdio: ['pipe', 'pipe', 'pipe']
  });
  const rl = createInterface({ input: child.stdout });
  const pending = new Map();
  rl.on('line', line => {
    const msg = JSON.parse(line);
    if (msg.id !== undefined && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  });
  const rpc = (id, method, params) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('MCP timeout: ' + method)), 5000);
    pending.set(id, msg => { clearTimeout(timer); resolve(msg); });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
  try {
    await rpc(1, 'initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }) + '\n');

    const gen = await rpc(2, 'tools/call', {
      name: 'generate_interaction_page',
      arguments: {
        request_id: randomUUID(),
        specification: {
          title: '多附件与脱敏导出复验',
          purpose: '验证整页多附件、表格多附件 MCP 回读及 CSV 手机号脱敏。',
          blocks: [{ kind: 'input', field_ref: 'items' }],
          fields: [{
            ref: 'items', label: '明细', type: 'table', initial_rows: 1, min_rows: 1,
            columns: [
              { ref: 'phone', label: '手机号', type: 'text', format: 'cn_mobile', required: true },
              { ref: 'docs', label: '凭证', type: 'image', accept: 'images_and_pdf', multiple: true, max_files: 5 }
            ]
          }],
          attachment: { label: '整页多附件', accept: 'images_and_pdf', multiple: true, max_files: 5 },
          actions: [{ kind: 'submit_response', reference: 'page-submit' }]
        }
      }
    });
    const page = gen.result.structuredContent;
    const html = await (await fetch(page.url)).text();
    const token = /name="form_token" value="([^"]+)"/.exec(html)[1];

    const form = new FormData();
    form.set('form_token', token);
    form.set('action', 'page-submit');
    form.set('field.items[0].phone', '13812345678');
    form.append('field.items[0].docs', new File([pngBytes], 'row1.png', { type: 'image/png' }));
    form.append('field.items[0].docs', new File([pdfBytes], 'row2.pdf', { type: 'application/pdf' }));
    form.append('attachment', new File([pngBytes], 'page1.png', { type: 'image/png' }));
    form.append('attachment', new File([pdfBytes], 'page2.pdf', { type: 'application/pdf' }));

    const submitUrl = new URL(page.url);
    submitUrl.pathname += '/submit';
    const subRes = await fetch(submitUrl, { method: 'POST', headers: { origin: base }, body: form, redirect: 'manual' });
    assert.equal(subRes.status, 303);

    const readRes = await rpc(3, 'tools/call', { name: 'get_interaction_result', arguments: { page_id: page.page_id } });
    assert.equal(readRes.result.isError, false);
    const sub = readRes.result.structuredContent.submission;
    assert.equal(sub.attachments.length, 2);
    assert.equal(sub.attachments[0].filename, 'page1.png');
    assert.equal(sub.attachments[1].filename, 'page2.pdf');
    assert.equal(sub.values.items[0].docs.length, 2);
    assert.equal(sub.values.items[0].phone, '+86138****5678');

    const csvRes = await fetch(`${base}/p/${page.page_id}/export.csv${new URL(page.url).search}`);
    const csvText = await csvRes.text();
    assert.match(csvText, /\+86138\*\*\*\*5678/);
    assert.doesNotMatch(csvText, /13812345678/);
  } finally {
    child.kill();
    await service.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('工作包新记录和首次补图均可预览附件并通过 MCP 回读', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ipm-wp-att-'));
  const contextFile = join(dir, 'context.json');
  writeFileSync(contextFile, JSON.stringify(emptyRegistry));
  const capability = 'cap-secret-123456789012345678901234567890';
  const service = createPageService({ directory: join(dir, 'data'), contextFile, capability });
  const port = await service.listen(0);
  const base = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ['bin/mcp.mjs'], {
    cwd: process.cwd(),
    env: { ...process.env, PAGE_MCP_PORT: String(port), PAGE_MCP_CAPABILITY: capability },
    stdio: ['pipe', 'pipe', 'pipe']
  });
  const rl = createInterface({ input: child.stdout });
  const pending = new Map();
  rl.on('line', line => {
    const msg = JSON.parse(line);
    if (msg.id !== undefined && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  });
  const rpc = (id, method, params) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('MCP timeout: ' + method)), 5000);
    pending.set(id, msg => { clearTimeout(timer); resolve(msg); });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
  try {
    await rpc(1, 'initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }) + '\n');

    const open = await rpc(2, 'tools/call', {
      name: 'open_work_package',
      arguments: {
        package_ref: 'wp-row-att-v1',
        definition: {
          label: '带附件台账',
          fields: [{
            ref: 'items', label: '明细', type: 'table', initial_rows: 1, min_rows: 1,
            columns: [
              { ref: 'name', label: '品名', type: 'text', required: true },
              { ref: 'photo', label: '主图', type: 'image' },
              { ref: 'docs', label: '凭证', type: 'image', accept: 'images_and_documents', multiple: true, max_files: 5 }
            ]
          }]
        }
      }
    });
    const opened = open.result.structuredContent;
    const formHtml = await (await fetch(opened.form_url)).text();
    const token = /name="form_token" value="([^"]+)"/.exec(formHtml)[1];
    const [recordId] = token.split('.');

    const form = new FormData();
    form.set('form_token', token);
    form.set('field.items[0].name', '配件X');
    form.set('field.items[0].photo', new File([pngBytes], 'main.png', { type: 'image/png' }));
    form.append('field.items[0].docs', new File([pngBytes], 'doc1.png', { type: 'image/png' }));
    form.append('field.items[0].docs', new File([pdfBytes], 'doc2.pdf', { type: 'application/pdf' }));

    const rowText = '采购备注';
    form.append('field.items[0].docs', new File([rowText], 'note.txt', { type: 'text/plain' }));
    form.set('field.items[1].name', '配件Y');
    form.set('field.items[1].photo', new File([pngBytes], 'second.png', { type: 'image/png' }));

    const subRes = await fetch(opened.form_url, { method: 'POST', headers: { origin: base }, body: form, redirect: 'manual' });
    assert.equal(subRes.status, 303);

    const listHtml = await (await fetch(opened.list_url)).text();
    assert.match(listHtml, /class="ipm-excel record-list"/);
    assert.match(listHtml, /class="record-primary"><span class="record-label"/);
    assert.match(listHtml, /class="record-attachments"><span class="record-label"/);
    assert.match(listHtml, /class="record-actions"><a[^>]+><span[^>]+>查看批次/);
    assert.match(listHtml, /main\.png/);
    assert.match(listHtml, /doc2\.pdf/);

    const rec = await rpc(3, 'tools/call', {
      name: 'get_work_package_record',
      arguments: { package_ref: 'wp-row-att-v1', record_id: recordId }
    });
    assert.equal(rec.result.isError, false);
    const item = rec.result.structuredContent.values.items[0];
    assert.equal(item.photo.filename, 'main.png');
    assert.equal(item.docs.length, 3);
    assert.equal(item.docs[2].content_type, 'text/plain');
    const textUrl = opened.list_url.replace('/records', '/records/' + recordId + '/attachments/' + item.docs[2].attachment_id);
    const textPreview = await fetch(textUrl);
    assert.equal(textPreview.headers.get('content-type'), 'text/plain; charset=utf-8');
    assert.equal(await textPreview.text(), rowText);
    const pdfAttId = item.docs[1].attachment_id;

    const attUrl = opened.list_url.replace('/records', `/records/${recordId}/attachments/${pdfAttId}`);
    const attRes = await fetch(attUrl);
    assert.equal(attRes.status, 200);
    assert.equal(attRes.headers.get('content-type'), 'application/pdf');
    assert.deepEqual(Buffer.from(await attRes.arrayBuffer()), pdfBytes);

    const batchEditUrl = opened.list_url.replace('/records', '/records/' + recordId + '/edit');
    const batchEditHtml = await (await fetch(batchEditUrl)).text();
    assert.match(batchEditHtml, /main\.png/);
    assert.match(batchEditHtml, /doc2\.pdf/);
    assert.match(batchEditHtml, /note\.txt/);
    // The row number is rewritten by the browser. Keep source identifiers in data cells.
    assert.match(batchEditHtml, /<td class="ipm-row-num">1<\/td><td><input type="hidden" name="field.items\[0\].__row_id" value="0"/);
    const batchEdit = new FormData();
    batchEdit.set('form_token', /name="form_token" value="([^"]+)"/.exec(batchEditHtml)[1]);
    batchEdit.set('field.items[0].__row_id', '1');
    batchEdit.set('field.items[0].name', '配件Y 修订');
    batchEdit.set('field.items[1].__row_id', '0');
    batchEdit.set('field.items[1].name', '配件X 修订');
    const saveBatch = () => fetch(batchEditUrl, { method: 'POST', headers: { origin: base }, body: batchEdit, redirect: 'manual' });
    assert.equal((await saveBatch()).status, 303);
    assert.equal((await saveBatch()).status, 409);
    const savedBatch = await rpc(4, 'tools/call', {
      name: 'get_work_package_record',
      arguments: { package_ref: 'wp-row-att-v1', record_id: recordId }
    });
    assert.equal(savedBatch.result.isError, false);
    const [firstRow, secondRow] = savedBatch.result.structuredContent.values.items;
    assert.equal(firstRow.name, '配件Y 修订');
    assert.equal(firstRow.photo.filename, 'second.png');
    assert.deepEqual(secondRow, { ...item, name: '配件X 修订' });
    assert.deepEqual(Buffer.from(await (await fetch(attUrl)).arrayBuffer()), pdfBytes);
    assert.match(await (await fetch(opened.list_url)).text(), /note\.txt/);

    const plainHtml = await (await fetch(opened.form_url)).text();
    const plainToken = /name="form_token" value="([^"]+)"/.exec(plainHtml)[1];
    const [plainId] = plainToken.split('.');
    const plainForm = new FormData();
    plainForm.set('form_token', plainToken);
    plainForm.set('field.items[0].name', '待补图配件');
    const plainRes = await fetch(opened.form_url, { method: 'POST', headers: { origin: base }, body: plainForm, redirect: 'manual' });
    assert.equal(plainRes.status, 303);

    const contexts = join(dir, 'data', 'contexts');
    const packageId = new URL(opened.form_url).pathname.split('/')[2];
    const records = join(contexts, readdirSync(contexts)[0], 'work-packages', packageId, 'records');
    const original = JSON.parse(readFileSync(join(records, plainId + '.json'), 'utf8'));
    const detailUrl = opened.list_url.replace('/records', `/records/${plainId}`);
    const editUrl = opened.list_url.replace('/records', `/records/${plainId}/edit`);
    const editHtml = await (await fetch(editUrl)).text();
    const editToken = /name="form_token" value="([^"]+)"/.exec(editHtml)[1];
    const editForm = new FormData();
    editForm.set('form_token', editToken);
    editForm.set('field.items[0].name', '已补图配件');
    editForm.set('field.items[0].photo', new File([pngBytes], 'first-photo.png', { type: 'image/png' }));
    const editRes = await fetch(editUrl, { method: 'POST', headers: { origin: base }, body: editForm, redirect: 'manual' });
    assert.equal(editRes.status, 303);

    const detailRes = await fetch(detailUrl);
    assert.equal(detailRes.status, 200);
    assert.match(await detailRes.text(), /first-photo\.png/);
    const revised = await rpc(5, 'tools/call', {
      name: 'get_work_package_record',
      arguments: { package_ref: 'wp-row-att-v1', record_id: plainId }
    });
    assert.equal(revised.result.isError, false);
    const revisedItem = revised.result.structuredContent.values.items[0];
    assert.equal(revisedItem.name, '已补图配件');
    assert.equal(revisedItem.photo.filename, 'first-photo.png');
    const migrated = JSON.parse(readFileSync(join(records, plainId, 'record.json'), 'utf8'));
    assert.deepEqual(migrated.history[0].values, original.values);
    const photoUrl = opened.list_url.replace('/records', `/records/${plainId}/attachments/${revisedItem.photo.attachment_id}`);
    const photoRes = await fetch(photoUrl);
    assert.equal(photoRes.status, 200);
    assert.deepEqual(Buffer.from(await photoRes.arrayBuffer()), pngBytes);
  } finally {
    child.kill();
    await service.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

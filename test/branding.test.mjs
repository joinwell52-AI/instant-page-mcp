import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { renderPage } from '../src/render.mjs';
import { validBranding, validToolArguments } from '../src/schema.mjs';
import { createPageService } from '../src/service.mjs';

const validLogo = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAFElEQVR42mP8z8BQz0AEYBxVSF8FABJADveWkH6oAAAAAElFTkSuQmCC';

test('宿主 branding 校验：允许安全栅格 Logo 与配色令牌，拒绝外链与 SVG 脚本', () => {
  assert.equal(validBranding({
    brand_name: '星云车队管理系统',
    logo_url: validLogo,
    accent_color: '#4f46e5',
    canvas_color: '#f8fafc',
    radius: 'pill',
    density: 'compact'
  }), true);

  assert.equal(validBranding({ logo_url: 'https://evil.example/logo.png' }), false);
  assert.equal(validBranding({ logo_url: 'data:image/svg+xml;base64,PHN2Zz4=' }), false);
  assert.equal(validBranding({ accent_color: 'red' }), false);
});

test('renderPage 继承宿主 branding，且支持单页 appearance 覆盖做样式预览', () => {
  const registry = {
    principal: 'p1', workspace: 'w1', task: 't1',
    branding: {
      brand_name: '星云车队管理系统',
      logo_url: validLogo,
      accent_color: '#4f46e5',
      radius: 'rounded',
      density: 'comfortable'
    },
    facts: {}, tables: {}, fields: {}, actions: {}
  };
  const spec = {
    title: '车辆录入',
    purpose: '测试宿主品牌渲染。',
    blocks: [{ kind: 'input', field_ref: 'plate' }],
    fields: [{ ref: 'plate', label: '车牌', type: 'text', required: true }],
    actions: [{ kind: 'submit_response', reference: 'page-submit' }]
  };
  const html = renderPage(spec, registry, { pageId: randomUUID(), state: 'open', formToken: 'tok' });
  assert.match(html, /星云车队管理系统/);
  assert.match(html, /class="ipm-host-logo"/);
  assert.match(html, /#4f46e5/);

  // Override per-page appearance for style preview
  const previewSpec = {
    ...spec,
    appearance: { accent_color: '#dc2626', radius: 'pill', density: 'compact', brand_name: '试穿品牌B' }
  };
  assert.equal(validToolArguments('generate_interaction_page', { request_id: randomUUID(), specification: previewSpec }), true);
  const previewHtml = renderPage(previewSpec, registry, { pageId: randomUUID(), state: 'open', formToken: 'tok' });
  assert.match(previewHtml, /#dc2626/);
  assert.match(previewHtml, /border-radius:999px/);
  assert.match(previewHtml, /试穿品牌B/);
});

test('工作包表单与记录列表自动应用宿主 branding 与 CSP data:image', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ipm-brand-'));
  const contextFile = join(dir, 'context.json');
  writeFileSync(contextFile, JSON.stringify({
    principal: 'p1', workspace: 'w1', task: 't1',
    branding: {
      brand_name: '华东物流台账',
      logo_url: validLogo,
      accent_color: '#0f766e',
      radius: 'sharp'
    },
    facts: {}, tables: {}, fields: {}, actions: {}
  }));
  const capability = 'cap-secret-123456789012345678901234567890';
  const service = createPageService({ directory: join(dir, 'data'), contextFile, capability });
  const port = await service.listen(0);
  const base = `http://127.0.0.1:${port}`;
  try {
    const openRes = await fetch(`${base}/v1/work-packages/open`, {
      method: 'POST',
      headers: { authorization: `Bearer ${capability}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        package_ref: 'brand-wp-1',
        definition: {
          label: '出库登记',
          fields: [{ ref: 'item', label: '品名', type: 'text', required: true }]
        }
      })
    });
    assert.equal(openRes.status, 200);
    const opened = await openRes.json();

    const formRes = await fetch(opened.form_url);
    assert.match(formRes.headers.get('content-security-policy') ?? '', /img-src 'self' blob: data:/);
    const formHtml = await formRes.text();
    assert.match(formHtml, /华东物流台账/);
    assert.match(formHtml, /#0f766e/);
    assert.match(formHtml, /border-radius:\.15rem/);

    const listHtml = await (await fetch(opened.list_url)).text();
    assert.match(listHtml, /华东物流台账/);
    assert.match(listHtml, /class="ipm-host-logo"/);
  } finally {
    await service.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('七种主题共享同一切换入口，单页覆盖品牌，初始只启用一套样式',()=>{
  const base={title:'确认',purpose:'演示',blocks:[{kind:'narrative',text:'内容'}],actions:[]};
  for(const theme of ['default','blue','mono','dark','glass','editorial','neo']){
    const registry={branding:{theme},fields:{},actions:{},tables:{},facts:{}};
    assert.equal(validBranding(registry.branding),true);
    for(const appearance of [undefined,{theme:'blue'}]){
      const html=renderPage(appearance?{...base,appearance}:base,registry,{pageId:randomUUID(),state:'open',formToken:'tok'});
      assert.equal(html.match(/data-choice="/g).length,7);
      assert.equal(html.match(/id="ipm-toggle"/g).length,1);
      assert.deepEqual([...html.matchAll(/data-ipm-skin="(\w+)" media="all"/g)].map(m=>m[1]),[appearance?.theme??theme]);
    }
  }
});

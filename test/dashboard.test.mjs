import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderPage} from '../src/render.mjs';
import {validToolArguments,validPageSpecification} from '../src/schema.mjs';

const sample=JSON.parse(readFileSync(new URL('../examples/dashboard.json',import.meta.url)));
const spec=sample.specification;
const withBlocks=(...blocks)=>({...spec,blocks});
const chart=(type,values)=>({kind:'chart',type,title:'图表',items:values.map((value,i)=>({label:String(i),value}))});
const render=s=>renderPage(s,{fields:{},actions:{}},{state:'open',pageId:'test',formToken:'token'});

test('日报可通过 MCP 声明，含 4 条外链、模拟标记与原生图表',()=>{
  assert.ok(validToolArguments('generate_interaction_page',sample));
  const html=render(spec);
  assert.equal(html.match(/rel="noopener noreferrer"/g).length,4);
  assert.equal(html.match(/>（模拟）</g).length,6);
  assert.equal(html.match(/<svg /g).length,3);
  assert.doesNotMatch(html,/<form|<svg[^>]*>[\s\S]*?<span[^>]*>合计<\/span><\/text>/);
  assert.match(html,/db-total"><strong>4<\/strong>/);
  assert.equal(html.match(/· 50%<\/strong>/g).length,2);
});
test('单点、零值、负值、满量程与两种占比图均可渲染',()=>{
  for(const b of [chart('line',[0]),chart('bar',[-5,0,10]),chart('line',Array(60).fill(-5)),chart('pie',[0,1]),chart('donut',[1,2])]){
    const html=render(withBlocks(b));
    assert.doesNotMatch(html.split('<script>')[0],/NaN|Infinity|undefined/);
    assert.match(html,/<svg/);
  }
});
test('拒绝非法数据、重复刊头、额外代码及无效链接',()=>{
  for(const s of [
    withBlocks(chart('pie',[-1,3])),withBlocks(chart('donut',[0])),withBlocks(chart('pie',Array(13).fill(1))),
    withBlocks(chart('line',[])),withBlocks(chart('line',Array(61).fill(1))),withBlocks(chart('line',[Infinity])),
    withBlocks(chart('bar',['3'])),withBlocks({kind:'hero'},{kind:'hero'}),withBlocks({kind:'hero',html:'x'}),
    ...['javascript:alert(1)','data:text/plain,x','https://name:pass@example.org','https://','http://a.org','https://a.org\nx'].flatMap(url=>[
      withBlocks({kind:'link',label:'x',url}),withBlocks({kind:'cards',items:[{title:'t',summary:'x',url}]})])
  ]){
    assert.equal(validPageSpecification(s),false);
    assert.equal(validToolArguments('generate_interaction_page',{...sample,specification:s}),false);
  }
});
test('看板文本全部转义，原文链接保留查询参数且禁止携带来源',()=>{
  const x='<img src=x onerror=alert(1)>';
  const html=render(withBlocks({kind:'metrics',items:[{label:x,value:x}]},
    {kind:'link',label:x,url:'https://example.org/?a=1&b=2'},
    {kind:'cards',items:[{title:x,summary:x,source:x}]},{...chart('line',[1]),source:x,note:x}));
  assert.doesNotMatch(html,/<img src=x/);
  assert.match(html,/&lt;img/);
  assert.match(html,/referrerpolicy="no-referrer" href="https:\/\/example.org\/\?a=1&amp;b=2"/);
});
test('看板与审批、输入字段混排，回执仍保留图表',()=>{
  const s={...spec,blocks:[...spec.blocks,{kind:'input',field_ref:'comment'}],
    fields:[{ref:'comment',type:'text',label:'意见'}],actions:[{kind:'decide_approval',reference:'approve',label:'批准'}]};
  assert.match(render(s),/<form/);
  const html=renderPage(s,{fields:{},actions:{}},{state:'submitted',submission:{reference:'approve',values:{comment:'已核实'}}});
  assert.match(html,/已核实/);
  assert.match(html,/db-wheel/);
  assert.doesNotMatch(html,/<form/);
});

test('玻璃主题只在选用时启用，保留四字门店标签与模拟标识',()=>{
  const b=chart('bar',[1,2,3,4]);
  b.items[1].label='高铁站店';
  const s=withBlocks(b,spec.blocks[2]);
  assert.match(render(s),/data-ipm-skin="glass" media="not all"/);
  const page=render({...s,appearance:{theme:'glass',layout:'wide'}});
  assert.match(page,/data-ipm-skin="glass" media="all"/);
  assert.match(page,/高铁站店<\/text>/);
  assert.match(page,/url\(#ipm-column-0\)/);
  assert.match(page,/url\(#ipm-spectrum-1\)/);
  assert.equal(page.match(/>（模拟）</g).length,6);
});

test('看板主题可经 MCP 选择，保留数据和原生展开控件',()=>{
  for (const theme of ['dark','neo','editorial']){
    const specification={...spec,appearance:{theme,layout:'wide'}};
    assert.ok(validToolArguments('generate_interaction_page',{...sample,specification}));
    const html=render(specification);
    assert.match(html,/<details><summary>/);
    assert.match(html,/details\[open\] summary/);
    assert.match(html,/db-total"><strong>4</);
    assert.ok(html.includes({dark:'#080e1b',neo:'#e7eaf4',editorial:'#f6f1e8'}[theme]));
  }
  assert.equal(validPageSpecification({...spec,appearance:{theme:'invalid'}}),false);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {randomUUID,randomBytes,createHash} from 'node:crypto';
import {createInterface} from 'node:readline';
import {mkdtempSync,cpSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createPageService} from '../src/service.mjs';

const path = suffix=>fileURLToPath(new URL('../examples/'+suffix,import.meta.url));
const json = p=>JSON.parse(readFileSync(p,'utf8'));
const spec = ()=>({...json(path('product/generate.json')),request_id:randomUUID()});
const cases = json(path('product/cases.json'));
const notebook = json(path('product/catalog.json')).products['notebook-a5'];
const token = (html,name)=>new RegExp('name="'+name+'" value="([^"]+)"').exec(html)?.[1];
const selection = {color:'陶土红',paper:'7 mm 横线',qty:2};

async function setup(t, {ttl=0,scope,directoryEnabled=true}={}) {
  const dir=mkdtempSync(join(tmpdir(),'ipm-product-test-'));
  cpSync(path('product'),join(dir,'catalog'),{recursive:true});
  const productCatalog=join(dir,'catalog','catalog.json'), contextFile=join(dir,'context.json');
  const context=json(path('local-context.json'));
  writeFileSync(contextFile,JSON.stringify({...context,...scope}));
  const capability=randomBytes(32).toString('base64url'), directory=join(dir,'data');
  let service, child, exited, base, lines, serial=0;
  async function start() {
    service=createPageService({directory,contextFile,capability,productCatalog:directoryEnabled?productCatalog:undefined,linkTtlSeconds:ttl});
    base='http://127.0.0.1:'+await service.listen(0);
    child=spawn(process.execPath,[fileURLToPath(new URL('../bin/mcp.mjs',import.meta.url))],{
      env:{...process.env,PAGE_MCP_PORT:new URL(base).port,PAGE_MCP_CAPABILITY:capability},stdio:['pipe','pipe','inherit'],windowsHide:true});
    exited=once(child,'exit');
    lines=createInterface({input:child.stdout})[Symbol.asyncIterator]();
    await request('initialize',{protocolVersion:'2025-11-25',clientInfo:{name:'product-test',version:'1'},capabilities:{}});
    child.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n');
  }
  async function request(method,params={}) {
    const id=++serial;
    child.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n');
    const reply=JSON.parse((await lines.next()).value);
    assert.equal(reply.id,id);
    assert.ok(reply.result,JSON.stringify(reply));
    return reply.result;
  }
  async function tool(name,args={}) {
    const result=await request('tools/call',{name,arguments:args});
    assert.equal(result.isError,false,JSON.stringify(result));
    return result.structuredContent;
  }
  async function close() { if(child){child.stdin.end();await exited;child=undefined;} if(service){await service.close();service=undefined;} }
  t.after(async()=>{await close();rmSync(dir,{recursive:true,force:true});});
  await start();
  const api=(op,args)=>fetch(base+'/v1/pages/'+op,{method:'POST',headers:{
    authorization:'Bearer '+capability,'content-type':'application/json'},body:JSON.stringify(args)});
  const post=(page,html,stage,values,extra={})=>{
    const params={form_token:token(html,'form_token'),action:'interest',product_stage:stage,
      ...Object.fromEntries(Object.entries(values).map(([ref,value])=>['field.'+ref,String(value)])),...extra};
    const confirmation=token(html,'product_confirmation');
    if(confirmation) params.product_confirmation=confirmation;
    return fetch(new URL('/p/'+page.page_id+'/submit',base),{method:'POST',headers:{origin:base,'content-type':'application/x-www-form-urlencoded',
      accept:'application/json'},redirect:'manual',body:new URLSearchParams(params)});
  };
  async function create(args=spec()) {const page=await tool('generate_interaction_page',args);const response=await fetch(page.url);
    assert.equal(response.status,200);return {page,html:await response.text()};}
  async function preview(page,html,values) {const response=await post(page,html,'preview',values);assert.equal(response.status,200,await response.clone().text());return response.text();}
  return {dir,productCatalog,context,tool,request,api,create,post,preview,restart:async()=>{await close();await start();},
    get service(){return service;},get base(){return base;},updateCatalog:fn=>{const data=json(productCatalog);fn(data);writeFileSync(productCatalog,JSON.stringify(data));}};
}

test('27 个商品组合通过真实 MCP 与 HTTP 预览确认回读，重复提交幂等', {timeout:30000}, async t=>{
  const s=await setup(t);
  const {tools}=await s.request('tools/list');
  assert.equal(tools.length,6);
  const catalog=await s.tool('describe_page_context');
  assert.equal(catalog.products[0].ref,'notebook-a5');
  assert.equal(catalog.products[0].options.length,2);
  assert.ok(!JSON.stringify(catalog).includes('media/'));
  for(const {options,qty,expected_sku,expected_total_minor} of cases) {
    const args=spec(), {page,html}=await s.create(args), id={page_id:page.page_id};
    assert.match(html,/¥68/);
    assert.match(html,/product_stage" value="preview"/);
    const url=/src="(\/p\/[^"]+\/attachments\/[^"]+)"/.exec(html)?.[1];
    assert.ok(url);
    const image=await fetch(new URL(url,s.base));
    assert.equal(image.status,200);
    assert.equal(image.headers.get('content-type'),'image/jpeg');
    await image.arrayBuffer();
    const denied=await fetch(new URL(url.split('?')[0],s.base));
    assert.equal(denied.status,403);
    await denied.arrayBuffer();
    const values={...options,qty};
    const confirm=await s.preview(page,html,values);
    assert.match(confirm,/确认登记/);
    const selectedVariant=notebook.variants.find(v=>v.sku_id===expected_sku);
    const selectedUrl=/src="(\/p\/[^\"]+\/attachments\/[^\"]+)"/.exec(confirm)?.[1];
    assert.ok(selectedUrl);
    const selectedImage=await fetch(new URL(selectedUrl,s.base));
    assert.equal(selectedImage.status,200);
    assert.equal(createHash('sha256').update(Buffer.from(await selectedImage.arrayBuffer())).digest('hex'),notebook.media[selectedVariant.images[0]].sha256);
    assert.deepEqual(await s.tool('get_interaction_result',id),{...id,state:'open'});
    assert.equal((await s.post(page,confirm,'confirm',values)).status,303);
    const result=await s.tool('get_interaction_result',id);
    assert.equal(result.state,'submitted');
    assert.deepEqual(result.submission.values,values);
    assert.equal(result.submission.product_selection.sku_id,expected_sku);
    assert.equal(result.submission.product_selection.total_minor,expected_total_minor);
    assert.equal((await s.post(page,confirm,'confirm',values)).status,303);
    assert.equal((await s.tool('generate_interaction_page',args)).page_id,page.page_id);
  }
});

test('预览返回保留选项、拒绝直接确认与额外定价字段，版本变化阻止未成交意向且历史结果不变', async t=>{
  const s=await setup(t);
  const {page,html}=await s.create();
  const confirm=await s.preview(page,html,selection);
  const edit=await s.post(page,confirm,'edit',selection);
  assert.equal(edit.status,200);
  assert.match(await edit.text(),/value="陶土红" checked/);
  assert.equal((await s.post(page,html,'confirm',selection)).status,403);
  assert.equal((await s.post(page,confirm,'confirm',selection,{unit_price_minor:'1'})).status,400);
  for(const qty of ['',0,-1,1.5,21]) assert.equal((await s.post(page,html,'preview',{...selection,qty})).status,400);
  assert.equal((await s.post(page,confirm,'confirm',{...selection,qty:3})).status,403);
  assert.equal((await s.post(page,confirm,'confirm',selection)).status,303);
  const saved=await s.tool('get_interaction_result',{page_id:page.page_id});
  assert.deepEqual(saved.submission,json(path('product/expected-result.json')).submission);
  const old=await s.create(), oldPreview=await s.preview(old.page,old.html,selection);
  s.updateCatalog(c=>{ const p=c.products['notebook-a5'];p.revision='demo-2';p.variants.find(v=>v.sku_id==='A5-CLAY-LINED').unit_price_minor=7250; });
  assert.equal((await s.post(old.page,oldPreview,'confirm',selection)).status,409);
  const fresh=await s.create();
  const price=await s.preview(fresh.page,fresh.html,selection);
  assert.match(price,/¥145/);
  const unchanged=await s.preview(fresh.page,fresh.html,{color:'松针绿',paper:'5 mm 点阵',qty:2});
  assert.match(unchanged,/¥136/);
  assert.equal((await s.post(fresh.page,price,'confirm',selection)).status,303);
  await s.restart();
  assert.deepEqual(await s.tool('get_interaction_result',{page_id:page.page_id}),saved);
  assert.equal((await s.tool('get_interaction_result',{page_id:old.page.page_id})).state,'open');
  assert.equal((await s.tool('get_interaction_result',{page_id:fresh.page.page_id})).submission.product_selection.total_minor,14500);
});

test('目录权限、商品组合与图片资源均经过校验，无目录可继续使用普通页面', async t=>{
  const disabled=await setup(t,{directoryEnabled:false});
  assert.equal((await disabled.tool('describe_page_context')).products,undefined);
  assert.equal((await disabled.api('generate',spec())).status,404);
  const mismatch=await setup(t,{scope:{task:'other-task'}});
  assert.equal((await mismatch.tool('describe_page_context')).products,undefined);
  assert.equal((await mismatch.api('generate',spec())).status,404);
  const s=await setup(t);
  const a=spec();a.specification.blocks[0].option_refs=['color','qty'];
  assert.equal((await s.api('generate',a)).status,404);
  const {page,html}=await s.create();
  const other=await s.create();
  const url=new URL(/src="(\/p\/[^"]+\/attachments\/[^"]+)"/.exec(html)[1],s.base);
  url.pathname=url.pathname.replace(page.page_id,other.page.page_id);
  url.search=new URL(other.page.url).search;
  assert.equal((await fetch(url)).status,404);
  s.updateCatalog(c=>{c.products['notebook-a5'].variants.find(v=>v.sku_id==='A5-CLAY-LINED').available=false;});
  assert.equal((await s.post(page,html,'preview',selection)).status,409);
  const updated=await s.create();
  assert.equal((await s.post(updated.page,updated.html,'preview',selection)).status,400);
  s.updateCatalog(c=>{c.products['notebook-a5'].variants.push(c.products['notebook-a5'].variants[0]);});
  assert.notEqual((await s.api('generate',spec())).status,200);
});

test('非文具商品使用另一组字段和价格，缺失图片占位，图片与页面链接同期限', async t=>{
  const s=await setup(t,{ttl:1});
  s.updateCatalog(c=>{c.products['tea-box']={label:'高山茶礼盒',revision:'tea-1',description:'两种规格',unit:'盒',currency:'CNY',max_qty:8,
    attributes:[],variants:[{sku_id:'TEA-S',match:{pack:'小盒'},images:['tea'],available:true,unit_price_minor:3150},{sku_id:'TEA-L',match:{pack:'大盒'},images:[],available:true,unit_price_minor:6200}],
    media:{tea:{file:'media/missing.jpg',mime:'image/jpeg',sha256:'a'.repeat(64),alt:'茶礼盒'}}};});
  const args=spec();
  args.specification={title:'高山茶礼盒',purpose:'选规格登记意向',blocks:[{kind:'product',source_ref:'tea-box',option_refs:['pack'],quantity_ref:'boxes'},
    {kind:'input',field_ref:'pack'},{kind:'input',field_ref:'boxes'}],
    fields:[{ref:'pack',label:'包装',required:true,type:'select',options:['小盒','大盒']},{ref:'boxes',label:'盒数',required:true,type:'number',integer:true,min:1,max:10}],
    initial_values:{pack:'小盒',boxes:1},actions:[{kind:'submit_response',reference:'interest',label:'登记'}]};
  const {page,html}=await s.create(args);
  assert.match(html,/暂无图片/);
  assert.match(html,/¥31.50/);
  const values={pack:'大盒',boxes:2};
  const preview=await s.preview(page,html,values);
  assert.match(preview,/¥124/);
  assert.equal((await s.post(page,preview,'confirm',values)).status,303);
  const result=await s.tool('get_interaction_result',{page_id:page.page_id});
  assert.equal(result.submission.product_selection.sku_id,'TEA-L');
  assert.equal(result.submission.product_selection.total_minor,12400);
  const second=await s.create();
  const image=new URL(/src="(\/p\/[^"]+\/attachments\/[^"]+)"/.exec(second.html)[1],s.base);
  await new Promise(resolve=>setTimeout(resolve,1050));
  assert.equal((await fetch(image)).status,410);
  assert.equal((await fetch(second.page.url)).status,410);
});



test('现有认证网关路由可读取商品图片及两步提交，未授权会话和本机链接钥匙均被拒绝',async t=>{
  const s=await setup(t);
  const {createServer}=await import('node:http');
  const origin='https://pages.example';
  const gateway=createServer(s.service.createAuthenticatedBrowserHandler({origin,
    authenticate:req=>req.headers['x-test-session']==='authorized'?s.context:undefined}));
  await new Promise(resolve=>gateway.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>gateway.close(resolve)));
  const base='http://127.0.0.1:'+gateway.address().port;
  const {page}=await s.create();
  const path='/p/'+page.page_id;
  const headers={'x-test-session':'authorized'};
  const response=await fetch(base+path,{headers});
  assert.equal(response.status,200);
  const open=await response.text();
  const image=/src="(\/p\/[^"]+\/attachments\/[^"]+)"/.exec(open)[1];
  assert.ok(!image.includes('?'));
  assert.equal((await fetch(base+image,{headers})).status,200);
  assert.equal((await fetch(base+image)).status,403);
  assert.equal((await fetch(base+image+new URL(page.url).search,{headers})).status,403);
  const post=(html,stage)=>fetch(base+path+'/submit',{method:'POST',headers:{...headers,origin,'content-type':'application/x-www-form-urlencoded'},
    redirect:'manual',body:new URLSearchParams({form_token:token(html,'form_token'),action:'interest',product_stage:stage,
      'field.color':selection.color,'field.paper':selection.paper,'field.qty':'2',
      ...(stage==='confirm'?{product_confirmation:token(html,'product_confirmation')}:{})})});
  const preview=await post(open,'preview');
  assert.equal(preview.status,200);
  assert.equal((await s.tool('get_interaction_result',{page_id:page.page_id})).state,'open');
  assert.equal((await post(await preview.text(),'confirm')).status,303);
  assert.equal((await s.tool('get_interaction_result',{page_id:page.page_id})).submission.product_selection.total_minor,13600);
});

test('目录拒绝重复货号、重复组合、超限金额、外部路径和伪造的图片摘要',async t=>{
  const s=await setup(t);
  const original=json(s.productCatalog);
  const changes=[
    p=>{p.variants[1].sku_id=p.variants[0].sku_id;},
    p=>{p.variants[1].match=p.variants[0].match;},
    p=>{p.variants[0].unit_price_minor=Number.MAX_SAFE_INTEGER;},
    p=>{p.media.pine.file='../unapproved.jpg';},
    p=>{p.media.pine.sha256='0'.repeat(64);},
    p=>{p.media.pine.mime='image/png';}
  ];
  for(const mutate of changes) {
    const data=structuredClone(original);mutate(data.products['notebook-a5']);
    writeFileSync(s.productCatalog,JSON.stringify(data));
    assert.equal((await s.api('generate',spec())).status,400);
  }
  writeFileSync(s.productCatalog,JSON.stringify(original));
  writeFileSync(join(s.dir,'catalog','media','pine.jpg'),Buffer.alloc(2*1024*1024+1));
  assert.equal((await s.api('generate',spec())).status,400);
});


const {chromium} = await import(process.env.IPM_PLAYWRIGHT_MODULE ?? 'playwright');
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createInterface} from 'node:readline';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {randomUUID,randomBytes} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const packageRoot=resolve(process.env.IPM_BROWSER_PACKAGE ?? '.');
const {createPageService}=await import(pathToFileURL(join(packageRoot,'src','service.mjs')));
const dir=mkdtempSync(join(tmpdir(),'ipm-themes-'));
const capability=randomBytes(32).toString('base64url');
const service=createPageService({directory:dir,contextFile:join(packageRoot,'examples','local-context.json'),capability,productCatalog:join(packageRoot,'examples','product','catalog.json')});
const port=await service.listen(0);
const mcp=spawn(process.execPath,[join(packageRoot,'bin','mcp.mjs')],{env:{...process.env,PAGE_MCP_PORT:String(port),PAGE_MCP_CAPABILITY:capability},stdio:['pipe','pipe','inherit']});
const exited=once(mcp,'exit'); const lines=createInterface({input:mcp.stdout})[Symbol.asyncIterator](); let serial=0;
async function rpc(method,params){const id=++serial; mcp.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n');const r=JSON.parse((await lines.next()).value); assert.equal(r.id,id);return r.result;}
async function tool(name,args){const r=await rpc('tools/call',{name,arguments:args});assert.equal(r.isError,false,JSON.stringify(r));return r.structuredContent;}
const {themeSamples}=await import(pathToFileURL(join(packageRoot,'bin','theme-samples.mjs')));
const out=process.env.IPM_THEME_SHOTS;
if(out)mkdirSync(out,{recursive:true});
let browser;
try{
 await rpc('initialize',{protocolVersion:'2025-11-25',clientInfo:{name:'browser-acceptance',version:'1'},capabilities:{}});
 mcp.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n');
 browser=await chromium.launch({headless:true});
 const {form,approval,product,book,dashboard}=await themeSamples(tool);
 const ctx=await browser.newContext({viewport:{width:1280,height:850}});
 ctx.setDefaultTimeout(3500);
 const errors=[];
 ctx.on('page',tab=>{
   tab.on('pageerror',e=>errors.push(e.message));
   tab.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 });
 const p=await ctx.newPage();
 const click=sel=>p.locator(sel).click();
 const shot=async name=>{if(out)await p.screenshot({path:join(out,name+'.png')})};
 async function check(key,tab=p){
   await tab.waitForSelector('#ipm-toggle');
   assert.equal(await tab.locator('html').getAttribute('data-ipm-theme'),key);
   assert.deepEqual(await tab.locator('style[data-ipm-skin][media=all]').evaluateAll(ss=>ss.map(s=>s.dataset.ipmSkin)),[key]);
   assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),tab.url().split('?')[0]+' '+key);
 }
 async function switchTo(key,action='apply'){
   await click('#ipm-toggle');await click('[data-choice='+key+']');await check(key);
   if(action)await click('#ipm-'+action);
 }
 async function fill(){
   await p.fill('[name="field.plate"]','苏A123456');
   await p.fill('[name="field.model"]','示例车型');
   await p.selectOption('[name="field.branch"]',{label:'中心店'});
 }
 await p.goto(form.url);await check('default');await fill();
 await p.setInputFiles('#attachment',{name:'demo.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAFElEQVR42mP8z8BQz0AEYBxVSF8FABJADveWkH6oAAAAAElFTkSuQmCC','base64')});
 await switchTo('glass',null);await shot('preview');await p.keyboard.press('Escape');await check('default');
 const keys=['default','blue','mono','dark','neo','editorial','glass'];
 const colors=new Set();
 for(const key of keys){
   await switchTo(key);
   colors.add(await p.evaluate(()=>getComputedStyle(document.documentElement).backgroundColor));
   await shot('form-'+key);
 }
 console.log(colors);assert.equal(colors.size,7);
 assert.equal(await p.locator('#attachment').evaluate(el=>el.files.length),1);
 await click('form button[type=submit]');await p.waitForSelector('.receipt');await check('glass');
 const result=await tool('get_interaction_result',{page_id:form.page_id});
 assert.equal(result.submission.values.plate,'苏A123456');
 assert.equal((result.submission.attachments?.[0]??result.submission.attachment).filename,'demo.png');
 console.log('PASS form, receipt, file, MCP');
 await p.goto(approval.url);await check('default');
 await switchTo('dark','save');await p.reload();await check('dark');
 const other=await ctx.newPage();await other.goto(product.url);await check('dark',other);
 await p.setViewportSize({width:390,height:844});
 await p.goto(dashboard.url);await check('dark');
 await switchTo('glass',null);await shot('mobile');
 await click('#ipm-cancel');await check('dark');
 await switchTo('blue','reset');await check('default');await check('default',other);
 await p.setViewportSize({width:320,height:700});
 for(const url of [product.url,dashboard.url,approval.url,book.form_url]){
   await p.goto(url);
   for(const key of keys)await switchTo(key);
   console.log('PASS 320px',await p.title());
 }
 await fill();await click('form button[type=submit]');await p.waitForLoadState('load');
 await p.goto(book.list_url);await check('glass');await switchTo('neo');
 await click('a[href*="/records/"]');await check('neo');await switchTo('dark');
 await click('a[href*="/edit"]');await check('dark');await switchTo('blue');
 assert.equal(await p.inputValue('[name="field.plate"]'),'苏A123456');
 await p.selectOption('#ipm-language','en');await click('#ipm-toggle');
 assert.match(await p.innerText('#ipm-save'),/Set default/);
 assert.deepEqual(errors,[]);
 console.log('PASS default, reset, ledger, edit, language, no browser errors');
}finally{
 await browser?.close();mcp.stdin.end();await exited;await service.close();rmSync(dir,{recursive:true,force:true});
}

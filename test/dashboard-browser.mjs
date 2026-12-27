const {chromium} = await import(process.env.IPM_PLAYWRIGHT_MODULE ?? 'playwright');
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createInterface} from 'node:readline';
import {mkdtempSync,readFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {randomUUID,randomBytes} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const packageRoot=resolve(process.env.IPM_BROWSER_PACKAGE ?? '.');
const {createPageService}=await import(pathToFileURL(join(packageRoot,'src','service.mjs')));
const dir=mkdtempSync(join(tmpdir(),'ipm-dashboard-'));
const capability=randomBytes(32).toString('base64url');
const service=createPageService({directory:dir,contextFile:join(packageRoot,'examples','local-context.json'),capability});
const port=await service.listen(0);
const mcp=spawn(process.execPath,[join(packageRoot,'bin','mcp.mjs')],{env:{...process.env,PAGE_MCP_PORT:String(port),PAGE_MCP_CAPABILITY:capability},stdio:['pipe','pipe','inherit']});
const exited=once(mcp,'exit'); const lines=createInterface({input:mcp.stdout})[Symbol.asyncIterator](); let serial=0;
async function rpc(method,params){const id=++serial; mcp.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n');const r=JSON.parse((await lines.next()).value); assert.equal(r.id,id);return r.result;}
async function tool(name,args){const r=await rpc('tools/call',{name,arguments:args});assert.equal(r.isError,false,JSON.stringify(r));return r.structuredContent;}
const payload=JSON.parse(readFileSync(join(packageRoot,'examples','dashboard.json'),'utf8'));
async function makePage(args=payload){return tool('generate_interaction_page',{...args,request_id:randomUUID()});}
mkdirSync('docs/images',{recursive:true});
let browser;
try{
 await rpc('initialize',{protocolVersion:'2025-11-25',clientInfo:{name:'browser-acceptance',version:'1'},capabilities:{}});
 mcp.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n');
 browser=await chromium.launch({headless:true});
 const daily=await makePage();
 const errors=[];
 for(const width of [1366,768,390,360,320]){
   const page=await browser.newPage({viewport:{width,height:900},javaScriptEnabled:width!==320});
   page.on('pageerror',e=>errors.push(e.message));
   const res=await page.goto(daily.url);
   assert.equal(res.status(),200);
   assert.equal(await page.locator('.db-cards article').count(),4);
   assert.equal(await page.locator('.db-axis circle[fill="white"]').count(),6);
   assert.deepEqual(await page.locator('.db-link').evaluateAll(links=>links.map(a=>a.href)),
     payload.specification.blocks.filter(b=>b.kind==='cards').flatMap(b=>b.items.map(c=>c.url)));
   assert.equal(await page.locator('form').count(),0);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   const center=await page.locator('.db-total').boundingBox(),wheel=await page.locator('.db-wheel svg').boundingBox();
   assert.ok(Math.abs(center.x+center.width/2-wheel.x-wheel.width/2)<1 && Math.abs(center.y+center.height/2-wheel.y-wheel.height/2)<1);
   if([1366,390].includes(width)) await page.screenshot({path:'docs/images/ipm-dashboard-'+width+'.jpg',fullPage:true,quality:85});
   await page.locator('details summary').click();
   assert.equal(await page.locator('details li:visible').count(),7);
   if(width===390){
     await page.selectOption('#ipm-language','en');
     assert.equal(await page.locator('.db-total small').innerText(),'Total');
   }
   await page.close();
 }
 const blocks=[{kind:'chart',type:'bar',title:'调整量',items:[{label:'甲',value:-5},{label:'乙',value:7}]},
   {...payload.specification.blocks[3],type:'pie'},{kind:'input',field_ref:'note'}];
 const approval=await makePage({specification:{title:'复核',purpose:'演示',blocks,
   fields:[{ref:'note',label:'意见',type:'text',required:true}],
   actions:[{kind:'decide_approval',reference:'accept',label:'通过'}]}});
 const page=await browser.newPage({viewport:{width:360,height:800}});
 await page.goto(approval.url);
 await page.locator('input[type="text"]').fill('已核对');
 await page.getByRole('button',{name:'通过'}).click();
 await page.locator('.receipt').waitFor({timeout:5000});
 const result=await tool('get_interaction_result',{page_id:approval.page_id});
 assert.equal(result.state,'submitted');
 assert.equal(result.submission.values.note,'已核对');
 assert.equal(result.submission.reference,'accept');
 assert.equal(await page.locator('article svg').count(),2);
 assert.deepEqual(errors,[]);
 console.log('PASS 1366/768/390/360/320, links, simulated points, bilingual ring, no JS, approval & MCP readback');
} finally {
 await browser?.close();mcp.stdin.end();await exited;await service.close();rmSync(dir,{recursive:true,force:true});
}

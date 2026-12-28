#!/usr/bin/env node
// 本机演示使用包内合成数据，真实运行 MCP 协议，不需要 npm 安装。
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { once } from 'node:events';
import { createPageService } from '../src/service.mjs';
import { version } from '../src/version.mjs';

const at = path => fileURLToPath(new URL(path,import.meta.url));
const mode = process.argv[2];
const customContext = process.argv[3];
if (process.argv.length > 4 || (mode !== undefined && mode !== '--showcase' && mode !== '--themes' && mode !== '--dashboard' && mode !== '--interaction' && mode !== '--fields' && mode !== '--preview' && mode !== '--product') ||
    (customContext !== undefined && mode !== '--preview')) {
  console.error('用法：node bin/demo.mjs [--showcase | --themes | --dashboard | --interaction | --fields | --product | --preview [context.json]]');
  process.exit(2);
}
const dashboardMode=mode==='--dashboard';
const productMode=mode==='--product'||mode==='--showcase';
const showInteractions=mode==='--interaction' || productMode || dashboardMode;
const fieldMode=mode==='--fields';
const previewMode=mode==='--preview';
const contextFile = mode==='--themes' ? at('../examples/dashboard-context.json') : dashboardMode || productMode ? at('../examples/local-context.json') : previewMode
  ? (customContext ?? at('../examples/brand-context.json'))
  : at(fieldMode?'../examples/contact-intake-context.json':showInteractions?'../examples/context.json':'../examples/work-package-context.json');
const dir=await mkdtemp(join(tmpdir(),'instant-page-demo-'));
const capability=randomBytes(32).toString('base64url');
const service=createPageService({directory:dir,contextFile,capability,productCatalog:productMode ? at('../examples/product/catalog.json') : undefined});
let child;
let endClient;
let closing=false;
async function close(){
  if(closing) return;
  closing=true;
  if (child) child.stdin.end();
  if (endClient) await endClient;
  await service.close();
  await rm(dir,{recursive:true,force:true});
}
try {
  const port=await service.listen(0);
  child=spawn(process.execPath,[at('../src/mcp.mjs')],{
    env:{...process.env,PAGE_MCP_PORT:String(port),PAGE_MCP_CAPABILITY:capability},
    stdio:['pipe','pipe','inherit'],windowsHide:true
  });
  endClient=once(child,'exit');
  const lines=createInterface({input:child.stdout})[Symbol.asyncIterator]();
  const write = value => child.stdin.write(JSON.stringify({jsonrpc:'2.0',...value})+'\n');
  let sequence=0;
  async function rpc(method,params){
    const id=++sequence;write({id,method,params});
    const next=await lines.next();
    if(next.done) throw Error('MCP 进程已退出');
    const msg=JSON.parse(next.value);
    if(msg.id!==id || !msg.result) throw Error('MCP 请求未完成');
    return msg.result;
  }
  await rpc('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'instant-page-demo',version}});
  write({method:'notifications/initialized'});
  const catalog=await rpc('tools/list',{});
  console.log('可用工具：'+catalog.tools.map(t=>t.name).join('、'));
  const pages=[];
  if (mode==='--showcase') {
    const {themeSamples}=await import('./theme-samples.mjs');
    const {form,approval,book,product,dashboard}=await themeSamples(async(name,args)=>{
      const out=await rpc('tools/call',{name,arguments:args});
      if(out.isError)throw Error(name+' '+JSON.stringify(out.structuredContent));
      return out.structuredContent;
    });
    pages.push(form,approval,product);
    for(const [name,url] of Object.entries({车辆登记:form.url,审批:approval.url,台账录入:book.form_url,台账列表:book.list_url,单品:product.url,看板:dashboard.url}))console.log(name+'\n'+url);
    console.log('右下角可切换主题。演示数据仅临时保存，Ctrl+C 退出。');
  } else if (mode==='--themes') {
    const {specification}=JSON.parse(await readFile(at('../examples/dashboard-fleet.json'),'utf8'));
    for (const theme of ['dark','neo','editorial','glass']) {
      const args={request_id:randomUUID(),specification:{...specification,appearance:{...specification.appearance,theme}}};
      const out=await rpc('tools/call',{name:'generate_interaction_page',arguments:args});
      if(out.isError) throw Error('生成失败：'+out.structuredContent?.code);
      console.log(theme+'\n'+out.structuredContent.url);
    }
    console.log('四套经营看板均使用模拟数据。Ctrl+C 结束演示。');
  } else if (previewMode) {
    const samples = [
      {
        title: '样式预览 · 普通表单',
        purpose: '预览宿主品牌 Logo、主色、圆角与密度在普通表单中的效果。',
        blocks: [{ kind: 'input', field_ref: 'name' }, { kind: 'input', field_ref: 'dept' }],
        fields: [
          { ref: 'name', label: '联系人', type: 'text', required: true },
          { ref: 'dept', label: '部门', type: 'select', options: ['运营中心', '财务部', '技术部'], required: true }
        ],
        actions: [{ kind: 'submit_response', reference: 'page-submit' }]
      },
      {
        title: '样式预览 · Excel 多列表格',
        purpose: '预览宿主品牌配色在 Excel 表头、斑马纹与合计行中的效果。',
        blocks: [{ kind: 'input', field_ref: 'items' }],
        fields: [{
          ref: 'items', label: '明细', type: 'table', initial_rows: 3, min_rows: 1,
          columns: [
            { ref: 'item', label: '品名', type: 'text', required: true },
            { ref: 'qty', label: '数量', type: 'number', min: 1, required: true },
            { ref: 'price', label: '单价', type: 'number', min: 0, required: true },
            { ref: 'amount', label: '小计', type: 'number', compute: { op: 'mul', refs: ['qty', 'price'], precision: 2 }, summary: 'sum' }
          ]
        }],
        actions: [{ kind: 'submit_response', reference: 'page-submit' }]
      },
      {
        title: '样式预览 · 审批决策页',
        purpose: '预览宿主品牌样式在多按钮审批页中的效果。',
        blocks: [{ kind: 'input', field_ref: 'comment' }],
        fields: [{ ref: 'comment', label: '审批意见', type: 'textarea', required_when: { actions: ['reject'] } }],
        actions: [
          { kind: 'decide_approval', reference: 'approve', label: '同意放行' },
          { kind: 'decide_approval', reference: 'reject', label: '驳回修改' }
        ]
      }
    ];
    for (const specification of samples) {
      const out = await rpc('tools/call', { name: 'generate_interaction_page', arguments: { request_id: randomUUID(), specification } });
      if (out.isError) throw Error('预览生成失败：' + out.structuredContent?.code);
      pages.push(out.structuredContent);
      console.log(specification.title + '\n' + out.structuredContent.url);
    }
    console.log('打开以上链接即可预览宿主品牌样式。按 Ctrl+C 结束预览。');
  } else if (showInteractions) {
    for (const path of dashboardMode ? ['../examples/dashboard.json'] : productMode ? ['../examples/product/generate.json'] : ['../examples/page-fleet.json','../examples/page-other.json']) {
      const args=JSON.parse(await readFile(at(path),'utf8'));
      if (productMode || dashboardMode) args.request_id = randomUUID();
      const out=await rpc('tools/call',{name:'generate_interaction_page',arguments:args});
      if (out.isError) throw Error('生成失败：'+out.structuredContent?.code);
      pages.push(out.structuredContent);
      console.log(args.specification.title+'\n'+out.structuredContent.url);
    }
    console.log(dashboardMode ? '只读日报。按 Ctrl+C 结束演示。' : '提交后在终端按回车查询结果。按 Ctrl+C 结束演示。');
  } else {
    const out=await rpc('tools/call',{name:'open_work_package',arguments:{package_ref:fieldMode?'contact-intake':'vehicle-intake'}});
    if (out.isError) throw Error('打开工作包失败：'+out.structuredContent?.code);
    const data=out.structuredContent;
    console.log(data.title+' · 新增记录\n'+data.form_url);
    console.log(data.title+' · 查看记录\n'+data.list_url);
    console.log('可连续录入两条，再从列表打开任一条详情。按 Ctrl+C 结束本次临时演示。');
  }
  process.once('SIGINT',()=>{void close();});
  process.once('SIGTERM',()=>{void close();});
  if(process.stdin.isTTY){
    const terminal=createInterface({input:process.stdin});
    let chain=Promise.resolve();
    terminal.on('line',()=>{chain=chain.then(async()=>{
      if(closing) return;
      for(const page of pages){
        const out=await rpc('tools/call',{name:'get_interaction_result',arguments:{page_id:page.page_id}});
        console.log(page.title,JSON.stringify(out.structuredContent));
      }
    }).catch(()=>console.error('读取演示结果未成功。'));});
    endClient.then(()=>terminal.close());
  }
} catch(error){console.error(error.message);await close();process.exitCode=1;}

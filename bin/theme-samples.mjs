import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';

export async function themeSamples(call){
  const fields=[
    {ref:'plate',label:'车牌号码',type:'text',required:true},
    {ref:'model',label:'车辆型号',type:'text',required:true},
    {ref:'branch',label:'所属门店',type:'select',options:['中心店','高铁站店','机场店'],required:true},
    {ref:'rent',label:'日租金（元）',type:'number',min:0},
    {ref:'note',label:'备注',type:'textarea'}
  ];
  const create=specification=>call('generate_interaction_page',{request_id:randomUUID(),specification});
  const sample=async name=>create(JSON.parse(await readFile(new URL('../examples/'+name+'.json',import.meta.url),'utf8')).specification);
  const blocks=fields.map(f=>({kind:'input',field_ref:f.ref}));
  const form=await create({title:'车辆登记',purpose:'登记新到店的车辆，核对信息后提交。',fields,blocks,
    appearance:{layout:'grid'},attachment:{label:'车辆照片',multiple:true,max_files:3},
    actions:[{kind:'submit_response',reference:'page-submit',label:'提交登记'}]});
  const approval=await create({title:'维修费用审批',purpose:'苏A123456 · 高铁站店',
    blocks:[{kind:'narrative',text:'本次保养包含更换机油、滤芯和前雨刷，报价合计 680 元。'},{kind:'input',field_ref:'note'}],
    fields:[{...fields[4],label:'审批意见',required_when:{actions:['reject']}}],
    actions:['approve','reject'].map((reference,i)=>({kind:'decide_approval',reference,label:i?'驳回':'同意'}))});
  const book=await call('open_work_package',{package_ref:'fleet-demo',definition:{label:'车辆台账',fields,list_columns:['plate','model','branch','rent']}});
  return {form,approval,book,product:await sample('product/generate'),dashboard:await sample('dashboard')};
}

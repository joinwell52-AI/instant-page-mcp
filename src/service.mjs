import { dashboardKind, dashboardStyles } from './dashboard.mjs';
import http from 'node:http';
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { languageScriptHash, pageAppearance } from './appearance.mjs';
import { MAX_ATTACHMENT_BYTES, attachmentDisposition, browserAttachmentHeaders, readAttachmentForm } from './attachment.mjs';
import { isObject, validAction, validPageId, validReference, validToolArguments } from './schema.mjs';
import { displayFieldValue, isSensitiveField, validateFormAt } from './field-rules.mjs';
import { UnknownReference, AnswerError, validateAnswer, renderPage, fieldDefinition, resolvePageFields, pageHasImageUpload, toCsv, escape, pageBrand, styles } from './render.mjs';
import { PageError, PageStore, scopeKeys } from './store.mjs';
import { createWorkPackagePages } from './work-package.mjs';
import { readProductCatalog, describeProducts, productSelection, checkCurrentProduct } from './product.mjs';
import { productScriptHash } from './product-render.mjs';

const privateHeaders = { 'cache-control':'no-store', 'referrer-policy':'strict-origin', 'x-content-type-options':'nosniff', 'x-robots-tag':'noindex, nofollow' };
const apiRoutes = new Map([
  ['/v1/pages/context','describe_page_context'],
  ['/v1/work-packages/open','open_work_package'],
  ['/v1/work-packages/record','get_work_package_record'],
  ['/v1/work-packages/attachment','get_work_package_record'],
  ['/v1/pages/generate','generate_interaction_page'],
  ['/v1/pages/read','get_interaction_page'],
  ['/v1/pages/result','get_interaction_result'],
  ['/v1/pages/attachment','get_interaction_result'],
  ['/v1/pages/secret','get_interaction_result']
]);
const csp = "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' blob: data:; base-uri 'none'; script-src '" +
  languageScriptHash + "' '" + productScriptHash + "'; form-action 'self'; frame-ancestors 'none'";
function sameSecret(value,expected) {
  const digest=s=>createHash('sha256').update(String(s)).digest();
  return timingSafeEqual(digest(value),digest(expected));
}
function json(res,status,value) {
  res.writeHead(status,{...privateHeaders,'content-type':'application/json; charset=utf-8'});
  res.end(JSON.stringify(value));
}
function reject(code,message) { throw new PageError(code,message); }
async function readBytes(req, type, limit) {
  if ((req.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase() !== type) reject(415,'wrong_content_type');
  if (Number(req.headers['content-length']) > limit) reject(413,'content_too_large');
  const chunks=[];
  let size=0;
  for await (const chunk of req) {
    size+=chunk.length;
    if (size>limit) reject(413,'content_too_large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
async function readBody(req, type) {
  const limit = type === 'application/x-www-form-urlencoded' ? 2 * 1024 * 1024 : 256 * 1024;
  return (await readBytes(req, type, limit)).toString('utf8');
}
async function readSubmission(req, attachment, formUrl, appearance, { allowRowImages = false } = {}) {
  if (!attachment && !allowRowImages) return {form: new URLSearchParams(await readBody(req, 'application/x-www-form-urlencoded'))};
  const limit = (allowRowImages ? 10 * MAX_ATTACHMENT_BYTES : MAX_ATTACHMENT_BYTES) + 512 * 1024;
  const bytes = await readBytes(req, 'multipart/form-data', limit);
  try {
    return await readAttachmentForm(bytes, req.headers['content-type'], attachment, { allowRowImages });
  } catch (error) {
    if (error instanceof AnswerError) {
      error.formUrl = formUrl;
      error.appearance = appearance;
    }
    throw error;
  }
}
function sendAttachment(res, metadata, image) {
  res.writeHead(200, {...privateHeaders, 'content-type':metadata.content_type,
    'content-disposition':attachmentDisposition(metadata), 'content-length':image.length});
  res.end(image);
}
const answerErrorsEn = new Map([
  ['id_shape','Enter 18 characters. The last character can be X.'],
  ['id_birth_date','The date of birth in the ID number is invalid.'],
  ['id_checksum','The ID number check digit does not match.'],
  ['phone_format','Enter an 11-digit mainland China mobile number. The +86 prefix is optional.'],
  ['invalid_type','Enter a text value.'],
  ['required','Fill in this required field.'],
  ['text_format','Enter text in the expected format.'],
  ['text_length','The text length is outside the allowed range.'],
  ['invalid_choice','This option is no longer available.'],
  ['number_format','Enter a valid number.'],
  ['number_range','The number is outside the allowed range.'],
  ['date_format','Enter a valid date.'],
  ['date_range','The date is outside the allowed range.'],
  ['invalid_multipart','The attachment upload format is invalid.'],
  ['invalid_attachment','Attach only one image.'],
  ['attachment_required','Attach the original file.'],
  ['attachment_too_large','Each attachment must be at most 10 MiB.'],
  ['invalid_attachment_type','Select a valid file format accepted by this attachment field.'],
  ['record_changed','This record has changed. Reopen it to edit the latest revision.'],
  ['table_min_rows','Fill in the required minimum number of rows.'],
  ['table_max_rows','The number of table rows exceeds the allowed maximum.']
]);

function formFeedback(req, res, error) {
  const status = error.code === 'record_changed' ? 409 : 400;
  const wantsJson = (req.headers.accept ?? '').split(',').some(range => {
    const [media, ...params] = range.toLowerCase().trim().split(';');
    return media.trim() === 'application/json' && !params.some(p => /^\s*q\s*=\s*0(?:\.0*)?\s*$/.test(p));
  });
  if (wantsJson || !error.formUrl) {
    return json(res, status, { code: 'invalid_answer', reason: error.code, field_ref: error.fieldRef });
  }
  const presentation = pageAppearance(error.appearance);
  const {lang,text,markup} = presentation;
  const title = text('请检查填写内容','Check your entries');
  const message = markup(error.message, answerErrorsEn.get(error.code) ?? 'Check the submitted fields and action.');
  const field = error.fieldLabel ? '<strong>' + escape(error.fieldLabel) + '</strong>' + text('：',': ') : '';
  res.writeHead(status, { ...privateHeaders, 'content-type': 'text/html; charset=utf-8', 'content-security-policy': csp });
  res.end('<!doctype html><html lang="' + lang + '"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"><title>' + title + '</title>' +
    '<style>' + styles + presentation.css + '</style>'+presentation.skins+'</head><body><main' + presentation.mainAttributes + '><h1>' + markup('请检查填写内容','Check your entries') + '</h1>' +
    '<p role="alert">' + field + message + '</p><p>' +
    markup('请使用浏览器返回键修改，或重新打开表单。','Go back in your browser or reopen the form.') + '</p>' +
    '<a href="' + escape(error.formUrl) + '">' + markup('重新打开表单','Reopen form') + '</a>' +
    pageBrand(presentation) + '</main></body></html>');
}
function errors(req,res,error) {
  if (res.headersSent) { res.destroy(); return; }
  if (error instanceof PageError && error.message === 'page_link_expired' && req.headers.accept?.includes('text/html')) {
    const english = /^en\b/i.test(req.headers['accept-language'] ?? '');
    const expired=pageAppearance({locale:english?'en':'zh-CN'});
    const title = english ? 'This form link has expired' : '表单链接已过期';
    const message = english ? 'Saved submissions are kept. Return to the conversation to check the result or request a fresh link.' :
      '已提交的资料会保留。请回到原会话查询结果，或请发起人重新发送链接。';
    res.writeHead(410, { ...privateHeaders, 'content-type': 'text/html; charset=utf-8', 'content-security-policy': csp });
    return res.end('<!doctype html><html lang="'+(english?'en':'zh-CN')+'"><head><meta charset="utf-8">'+
      '<meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>'+styles+expired.css+'</style>'+expired.skins+
      '</head><body><main><h1>'+title+'</h1><p>'+message+'</p>'+pageBrand(expired)+'</main></body></html>');
  }
  if(error instanceof PageError) return json(res,error.status,{code:error.message});
  if(error instanceof UnknownReference) return json(res,404,{code:'unknown_reference'});
  if(error instanceof AnswerError) return formFeedback(req,res,error);
  return json(res,500,{code:'page_service_error'});
}
const guarded = handler => (req,res)=>handler(req,res).catch(error=>errors(req,res,error));

function describeContext(registry, inlinePackages) {
  // Project only public schema labels. Data rows, identity, option values and credentials never enter this response.
  const fromMap = (map, project) => Object.entries(map).map(([ref,entry])=>{
    if (!validReference(ref) || !isObject(entry) || typeof entry.label !== 'string' || !entry.label.trim()) throw new PageError(503,'invalid_context_metadata');
    return project(ref,entry);
  });
  const packages = registry.work_packages;
  if (packages !== undefined && !isObject(packages)) throw new PageError(503,'invalid_context_metadata');
  const workPackages = [...fromMap(packages ?? {}, (ref, {label}) => ({ref, label})), ...inlinePackages];
  return {
    ...(packages === undefined && !workPackages.length ? {} : {work_packages:workPackages}),
    facts:fromMap(registry.facts,(ref,{label})=>({ref,label})),
    tables:fromMap(registry.tables,(ref,{label,columns})=>{
      if (!isObject(columns)) throw new PageError(503,'invalid_context_metadata');
      const safe=Object.entries(columns).map(([id,label])=>{
        if (!/^[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(id) || typeof label!=='string' || !label.trim()) throw new PageError(503,'invalid_context_metadata');
        return {id,label};
      });
      return {ref,label,columns:safe};
    }),
    fields:fromMap(registry.fields,(ref)=> {
      const {label,type,format} = fieldDefinition(registry, ref);
      return format === undefined ? {ref,label,type} : {ref,label,type,format};
    }),
    actions:fromMap(registry.actions,(reference,{label,kind})=>{
      if (!validAction({kind,reference})) throw new PageError(503,'invalid_context_metadata');
      return {reference,label,kind};
    }),
  };
}
function setting(name) {
  const preferred=process.env['PAGE_MCP_'+name];
  const legacy=process.env['CFM_PAGE_'+name];
  if (preferred!==undefined && legacy!==undefined && preferred!==legacy) throw Error('conflicting_configuration');
  return preferred ?? legacy;
}
// Keep the stored business content of open pages created before the theme picker.
function themedSnapshot(store,page){
  const html=store.html(page);
  if(html.includes('<aside id="ipm-themes"'))return html;
  const source=html.toString('utf8');
  const footer=source.lastIndexOf('<footer class="ipm-brand">');
  if(footer<0)return html;
  const view=pageAppearance(page.data.specification.appearance,store.registry.branding);
  const head=source.indexOf('<style>');
  const end=source.indexOf('</head>');
  if(head<0||end<head||end>footer)return html;
  const css=styles+view.css+(page.data.specification.blocks.some(dashboardKind)?dashboardStyles(view):'');
  return source.slice(0,head)+'<style>'+css+'</style>'+view.skins+source.slice(end,footer)+
    pageBrand(view)+'</main></body></html>';
}

export function createPageService({directory,contextFile,capability,linkTtlSeconds,productCatalog}) {
  if(typeof capability !== 'string'||!/^[A-Za-z0-9._~-]{32,512}$/.test(capability)) throw Error('invalid_capability');
  if(typeof directory!=='string'||!directory||typeof contextFile!=='string'||!contextFile) throw Error('missing_page_storage_or_context');
  const store=new PageStore({directory,contextFile,capability,linkTtlSeconds,productCatalog});
  const packages=createWorkPackagePages(store);
  const base=()=> 'http://127.0.0.1:'+server.address().port;
  const pagePath=page=>'/p/'+page.data.page_id;
  const localUrl=page=>base()+pagePath(page)+'?k='+page.data.access;
  async function browser(req,res,origin,authenticate) {
    if(typeof req.url!=='string'||!req.url.startsWith('/')||req.url.startsWith('//')) reject(404,'not_found');
    const u = new URL(req.url,origin);
    if (u.origin!==origin) reject(404,'not_found');
    if (packages.matches(u.pathname)) return packages.handle(req,res,{origin,authenticate,readSubmission,headers:privateHeaders,csp});
    const attParsed = /^\/p\/([a-f0-9-]+)\/attachments\/([a-f0-9-]+)$/i.exec(u.pathname);
    if (attParsed && validPageId(attParsed[1]) && validPageId(attParsed[2])) {
      if (req.method !== 'GET') reject(405, 'method_not_allowed');
      if (authenticate) {
        const user = await authenticate(req);
        if (!user || !scopeKeys.every(key => user[key] === store.registry[key])) reject(403, 'access_denied');
      }
      const page = store.get(attParsed[1]);
      if ((!authenticate && (u.searchParams.getAll('k').length !== 1 || !sameSecret(u.searchParams.get('k'), page.data.access))) ||
          (authenticate && u.searchParams.has('k'))) reject(403, 'access_denied');
      store.assertBrowserLinkActive(page);
      const { metadata, image } = store.productImage(page,attParsed[2]) ?? store.rowAttachment(page, attParsed[2]);
      res.writeHead(200, { ...privateHeaders, ...browserAttachmentHeaders(metadata, image), 'content-length': image.length });
      res.end(image);
      return;
    }
    const parsed = /^\/p\/([a-f0-9-]+)(?:\/(submit|next|export\.csv))?$/i.exec(u.pathname);
    if(!parsed||!validPageId(parsed[1])) reject(404,'not_found');
    const routeAction = parsed[2]?.toLowerCase();
    const submit = routeAction === 'submit';
    if(req.method!==(submit?'POST':'GET')) reject(405,'method_not_allowed');
    if(authenticate) {
      const user=await authenticate(req);
      if(!user || !scopeKeys.every(key=>user[key]===store.registry[key])) reject(403,'access_denied');
    }
    const page=store.get(parsed[1]);
    if (routeAction === 'export.csv') {
      if ((!authenticate && (u.searchParams.getAll('k').length !== 1 || !sameSecret(u.searchParams.get('k'), page.data.access))) ||
          (authenticate && u.searchParams.has('k'))) reject(403, 'access_denied');
      store.assertBrowserLinkActive(page);
      if (page.state !== 'submitted' || !page.submission?.values) reject(404, 'not_found');
      const fields = resolvePageFields(page.data.specification, store.registry);
      const tableEntry = Array.from(fields).find(([, f]) => f.type === 'table');
      if (!tableEntry) reject(404, 'not_found');
      const [tRef, tField] = tableEntry;
      const rawVal = page.submission.values[tRef];
      const rowsList = Array.isArray(rawVal) ? rawVal : (Array.isArray(rawVal?.rows) ? rawVal.rows : []);
      const csv = toCsv(['#', ...tField.columns.map(c => c.label)],
        rowsList.map((r, i) => [i + 1, ...tField.columns.map(c => displayFieldValue(c, r?.[c.ref]))]));
      res.writeHead(200, { ...privateHeaders, 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="export.csv"' });
      res.end(csv);
      return;
    }
    if (routeAction === 'next') {
      if ((!authenticate && (u.searchParams.getAll('k').length !== 1 || !sameSecret(u.searchParams.get('k'), page.data.access))) ||
          (authenticate && u.searchParams.has('k'))) reject(403, 'access_denied');
      store.assertBrowserLinkActive(page);
      const next = store.generate({ request_id: randomUUID(), specification: page.data.specification });
      res.writeHead(303, { ...privateHeaders, location: authenticate ? pagePath(next) : localUrl(next) });
      res.end();
      return;
    }
    if(!submit) {
      if((!authenticate && (u.searchParams.getAll('k').length!==1||!sameSecret(u.searchParams.get('k'),page.data.access))) ||
         (authenticate && u.searchParams.has('k'))) reject(403,'access_denied');
      store.assertBrowserLinkActive(page);
      // Render submitted records with current confirmation copy and masking rules.
      const fields = resolvePageFields(page.data.specification, store.registry);
      const sensitive = [...fields.values()].some(isSensitiveField);
      const html = page.state === 'submitted' || sensitive || page.data.product ? renderPage(page.data.specification,store.registry,{
        pageId:page.data.page_id,state:page.state,formToken:page.data.formToken,submission:page.submission,
        product:page.data.product,accessKey:authenticate ? undefined : page.data.access
      }) : themedSnapshot(store,page);
      res.writeHead(200,{...privateHeaders,'content-type':'text/html; charset=utf-8','content-security-policy':csp});
      res.end(html);
      return;
    }
    if(req.headers.origin!==origin) reject(403,'origin_denied');
    store.assertBrowserLinkActive(page);
    const {specification} = page.data;
    const formUrl=authenticate ? pagePath(page) : localUrl(page);
    const allowRowImages = pageHasImageUpload(specification, store.registry);
    const {form, upload, uploads, rowUploads} = await readSubmission(req, specification.attachment, formUrl, specification.appearance, { allowRowImages });
    if(form.getAll('form_token').length!==1||!sameSecret(form.get('form_token'),page.data.formToken)) reject(403,'invalid_form');
    if (page.data.product) return productSubmit(req,res,page,form,authenticate,formUrl);
    const answer=validateFormAt(formUrl, () => validateAnswer(specification,store.registry,form,rowUploads), specification.appearance);
    const settled=store.submit(page,answer,upload,rowUploads,uploads);
    res.writeHead(303,{...privateHeaders,location:authenticate?pagePath(settled):localUrl(settled)});
    res.end();
  }
  function productSubmit(req,res,page,form,authenticate,formUrl) {
    const { specification, product, previewKey, page_id, formToken, access } = page.data;
    const stage = form.get('product_stage');
    const confirmation = form.get('product_confirmation');
    if (form.getAll('product_stage').length !== 1 || !['preview','edit','confirm'].includes(stage) ||
        form.getAll('product_confirmation').length > 1) reject(400,'invalid_product_stage');
    form.delete('product_stage');
    form.delete('product_confirmation');
    const answer = validateFormAt(formUrl, () => validateAnswer(specification,store.registry,form),specification.appearance);
    const options = {pageId:page_id,state:'open',formToken,product,values:answer.fields,accessKey:authenticate ? undefined : access};
    const send = (status,extra) => {
      res.writeHead(status,{...privateHeaders,'content-type':'text/html; charset=utf-8','content-security-policy':csp});
      res.end(renderPage(specification,store.registry,{...options,...extra}));
    };
    const redirect = () => { res.writeHead(303,{...privateHeaders,location:formUrl}); res.end(); };
    if (stage === 'edit') {
      if (page.state === 'submitted') return redirect();
      return send(200,{});
    }
    try {
      const selection = productSelection(product,answer.fields);
      const signed = createHmac('sha256',previewKey).update(JSON.stringify({answer,selection})).digest('base64url');
      if (stage === 'preview') {
        if (page.state === 'submitted') return redirect();
        checkCurrentProduct(product,selection,answer.fields,productCatalog,store.registry);
        return send(200,{preview:selection,confirmation:signed});
      }
      if (!confirmation || !sameSecret(confirmation,signed)) reject(403,'invalid_product_confirmation');
      store.submit(page,answer);
      return redirect();
    } catch(error) {
      if (!(error instanceof AnswerError)) throw error;
      if (req.headers.accept?.includes('application/json')) return json(res,error.code==='product_changed'?409:400,
        {code:'invalid_answer',reason:error.code});
      return send(error.code==='product_changed'?409:400,{error:error.message,errorCode:error.code});
    }
  }
  const server=http.createServer(guarded(async(req,res)=>{
    if(req.headers.host!==new URL(base()).host) reject(403,'invalid_host');
    if(req.url?.startsWith('/p/') || req.url?.startsWith('/w/')) return browser(req,res,base(),undefined);
    if(!apiRoutes.has(req.url)||req.method!=='POST') reject(404,'not_found');
    if(!sameSecret(req.headers.authorization,'Bearer '+capability)||
       (req.headers.origin && req.headers.origin!==base())) reject(403,'scope_denied');
    const body=await readBody(req,'application/json');
    let args;
    try{args=JSON.parse(body);}catch{reject(400,'invalid_json');}
    if (req.url === '/v1/pages/attachment') {
      if (!isObject(args) || !validPageId(args.page_id) ||
          (args.attachment_id !== undefined && !validPageId(args.attachment_id)) ||
          Object.keys(args).some(k => k !== 'page_id' && k !== 'attachment_id')) {
        reject(400, 'invalid_arguments');
      }
      const page = store.get(args.page_id);
      if (args.attachment_id) {
        const { metadata, image } = store.rowAttachment(page, args.attachment_id);
        return sendAttachment(res, metadata, image);
      }
      const image = store.attachment(page);
      return sendAttachment(res, page.submission.attachment, image);
    }
    if (req.url === '/v1/pages/secret') {
      if (!isObject(args) || !validPageId(args.page_id) || Object.keys(args).some(k => k !== 'page_id')) {
        reject(400, 'invalid_arguments');
      }
      const page = store.get(args.page_id);
      const secrets = store.consumeSecret(page);
      return json(res, 200, { page_id: page.data.page_id, secrets, consumed: true });
    }
    if(!validToolArguments(apiRoutes.get(req.url),args)) reject(400,'invalid_arguments');
    if (req.url==='/v1/pages/context') {
      store.current();
      const catalog = readProductCatalog(productCatalog,store.registry);
      return json(res,200,{...describeContext(store.registry,packages.listInline()),
        ...(catalog ? {products:describeProducts(catalog)} : {})});
    }
    if (req.url==='/v1/work-packages/record') {
      return json(res,200,packages.getRecord(args.package_ref,args.record_id));
    }
    if (req.url==='/v1/work-packages/attachment') {
      const {metadata,image} = packages.getAttachment(args.package_ref,args.record_id);
      return sendAttachment(res,metadata,image);
    }
    if (req.url==='/v1/work-packages/open') {
      const {package_ref,title,form_path,list_path,access_key}=packages.open(args.package_ref,args.definition);
      const link=path=>{
        const url=new URL(path,base());
        url.searchParams.set('k',access_key);
        return url.href;
      };
      return json(res,200,{package_ref,title,form_url:link(form_path),list_url:link(list_path)});
    }
    const page=req.url==='/v1/pages/generate' ? store.generate(args) : store.get(args.page_id);
    const response={page_id:page.data.page_id,state:page.state};
    if(req.url==='/v1/pages/result') {
      if (page.submission) {
        const visible = [];
        for (const [ref, field] of resolvePageFields(page.data.specification, store.registry)) {
          if (Object.hasOwn(page.submission.values, ref)) {
            visible.push([ref, displayFieldValue(field, page.submission.values[ref])]);
          }
        }
        response.submission={...page.submission,values:Object.fromEntries(visible)};
      }
    } else {
      response.url=localUrl(page);
      response.title=page.data.specification.title;
    }
    json(res,200,response);
  }));
  return {
    server,
    listen(port=0) {
      return new Promise((resolve,reject)=>{
        server.once('error',reject);
        server.listen(port,'127.0.0.1',()=>{server.removeListener('error',reject);resolve(server.address().port);});
      });
    },
    close:()=>new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve())),
    createAuthenticatedBrowserHandler({origin,authenticate}) {
      const canonical=new URL(origin);
      if(canonical.protocol!=='https:'||canonical.origin!==origin||typeof authenticate!=='function') throw Error('invalid_gateway_configuration');
      return guarded((req,res)=>browser(req,res,origin,authenticate));
    },
  };
}
export function pageServiceSettings({ allowAutomaticPort = false } = {}) {
  if(setting('PUBLIC_BASE')) throw Error('public_base_requires_authenticated_gateway');
  const portText = setting('PORT') ?? (allowAutomaticPort ? '0' : '');
  const automatic = allowAutomaticPort && portText === '0';
  if (!automatic && (!/^[1-9][0-9]{0,4}$/.test(portText) || Number(portText) > 65535)) throw Error('invalid_port');
  const ttlText = setting('LINK_TTL_SECONDS');
  if (ttlText !== undefined && !/^[0-9]+$/.test(ttlText)) throw Error('invalid_link_ttl');
  return { directory:setting('DATA_DIR'), contextFile:setting('CONTEXT_FILE'), capability:setting('CAPABILITY'),
    productCatalog:setting('PRODUCT_CATALOG'), port:Number(portText), linkTtlSeconds:ttlText === undefined ? 0 : Number(ttlText) };
}

export async function runPageService() {
  try {
    const { port, ...settings } = pageServiceSettings();
    const instance=createPageService(settings);
    await instance.listen(port);
    console.log('独立页面服务已在本机回环接口启动。');
  } catch {
    console.error('服务启动失败，请核对上下文文件、存储目录、能力值与本机端口。');
    process.exitCode=1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await runPageService();
}

import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { join, toNamespacedPath } from 'node:path';
import { withoutAttachmentIds } from './attachment.mjs';
import { isObject, validBranding, validPageId } from './schema.mjs';
import { renderPage, resolvePageFields } from './render.mjs';
import { validateFieldContract } from './field-contract.mjs';
import { prepareProduct, readProductCatalog, productSelection, checkCurrentProduct } from './product.mjs';

const SECRET_TTL_MS = 5 * 60 * 1000;

function sorted(value) {
  if (Array.isArray(value)) return value.map(sorted);
  if (!isObject(value)) return value;
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, sorted(value[key])]));
}
function fingerprint(value) {
  return createHash('sha256').update(JSON.stringify(sorted(value))).digest('hex');
}
export class PageError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const scopeKeys = ['principal','workspace','task'];
function loadContext(path) {
  const registry = JSON.parse(readFileSync(path,'utf8'));
  if (!isObject(registry) || !scopeKeys.every(k => typeof registry[k] === 'string' && registry[k].trim()) ||
      !['facts','tables','fields','actions'].every(k => isObject(registry[k]))) throw Error('invalid_page_context');
  if (registry.branding !== undefined && !validBranding(registry.branding)) throw Error('invalid_page_context');
  validateFieldContract(registry);
  return registry;
}
function record(path, data) {
  writeFileSync(path, JSON.stringify(data), { encoding:'utf8', mode:0o600, flag:'wx' });
}
function read(path) { return JSON.parse(readFileSync(path,'utf8')); }
function nonce() { return randomBytes(32).toString('base64url'); }
// Both files are ready before a directory becomes visible. An existing committed directory is never overwritten.
export function publishDirectory(parent, name, write) {
  // Windows mkdtemp needs an extended-length path for deeply nested page data.
  const stage = mkdtempSync(toNamespacedPath(join(parent,'.stage-')));
  const dest = join(parent,name);
  try {
    write(stage);
    try { renameSync(stage,dest); return true; }
    catch (error) { if (!existsSync(dest)) throw error; return false; }
  } finally { rmSync(stage,{ recursive:true, force:true }); }
}
export class PageStore {
  constructor({directory, contextFile, capability, linkTtlSeconds = 0, productCatalog}) {
    if (!Number.isSafeInteger(linkTtlSeconds) || linkTtlSeconds < 0 ||
        !Number.isSafeInteger(Date.now() + linkTtlSeconds * 1000)) throw Error('invalid_link_ttl');
    this.linkTtlSeconds = linkTtlSeconds;
    this.directory = directory;
    this.contextFile = contextFile;
    this.registry = loadContext(contextFile);
    this.productCatalog = productCatalog;
    readProductCatalog(productCatalog, this.registry);
    this.contextDigest = fingerprint(this.registry);
    this.root = join(directory,'contexts',this.contextDigest);
    mkdirSync(this.root,{ recursive:true, mode:0o700 });
    // A local host capability already used for one business identity cannot be reused for a different one.
    const keys = join(directory,'capabilities');
    mkdirSync(keys,{ recursive:true, mode:0o700 });
    const scope = fingerprint(scopeKeys.map(k=>this.registry[k]));
    const key = fingerprint(capability);
    publishDirectory(keys,key,dir=>record(join(dir,'scope.json'),{scope}));
    if (read(join(keys,key,'scope.json')).scope !== scope) throw Error('capability_bound_to_other_context');
    this.byPage = new Map();
    this.refreshIndex();
  }
  current() {
    try {
      if (fingerprint(loadContext(this.contextFile)) === this.contextDigest) return;
    } catch { /* Revoked or malformed host state is inaccessible. */ }
    throw new PageError(403,'context_unavailable');
  }
  refreshIndex() {
    for (const id of readdirSync(this.root)) {
      if (!validPageId(id)) continue;
      const {page_id} = read(join(this.root,id,'page.json'));
      if (!validPageId(page_id)) throw Error('invalid_page_store');
      this.byPage.set(page_id,id);
    }
  }
  generate({request_id,specification}) {
    this.current();
    const id = request_id.toLowerCase();
    const reqDir = join(this.root,id);
    const hash = fingerprint(specification);
    if (!existsSync(reqDir)) {
      const page = {page_id:randomUUID(),access:nonce(),formToken:nonce(),hash,specification};
      if (this.linkTtlSeconds > 0) page.browser_expires_at_ms = Date.now() + this.linkTtlSeconds * 1000;
      let product;
      try {
        product = prepareProduct(specification, resolvePageFields(specification,this.registry), this.productCatalog, this.registry);
      } catch (error) {
        if (['invalid_product_catalog','invalid_product_media'].includes(error.message)) throw new PageError(400,error.message);
        throw error;
      }
      if (product) {
        page.product = product.snapshot;
        page.previewKey = nonce();
      }
      const html = renderPage(specification,this.registry,{pageId:page.page_id,formToken:page.formToken,state:'open',product:page.product,accessKey:page.access});
      publishDirectory(this.root,id,dir=>{
        record(join(dir,'page.json'),page);
        if (product?.images.size) {
          const images = join(dir,'product-media');
          mkdirSync(images,{mode:0o700});
          for (const [imageId,bytes] of product.images) writeFileSync(join(images,imageId),bytes,{mode:0o600,flag:'wx'});
        }
        writeFileSync(join(dir,'open.html'),html,{mode:0o600,flag:'wx'});
      });
    }
    const page = read(join(reqDir,'page.json'));
    if (page.hash !== hash) throw new PageError(409,'request_conflict');
    this.byPage.set(page.page_id,id);
    return this.get(page.page_id);
  }
  get(id) {
    this.current();
    id = id.toLowerCase();
    if (!this.byPage.has(id)) this.refreshIndex();
    const key = this.byPage.get(id);
    if (!key) throw new PageError(404,'page_not_found');
    const path = join(this.root,key);
    const data = read(join(path,'page.json'));
    const submitted = existsSync(join(path,'answer'));
    let submission = submitted ? read(join(path,'answer','answer.json')) : undefined;
    if (submission && existsSync(join(path,'answer','secret-consumed.json'))) {
      submission = { ...submission, secret_consumed: true };
    }
    return {path,data,state:submitted?'submitted':'open',submission};
  }
  assertBrowserLinkActive(page) {
    const deadline = page.data.browser_expires_at_ms;
    if (deadline !== undefined && (!Number.isSafeInteger(deadline) || Date.now() >= deadline)) {
      throw new PageError(410, 'page_link_expired');
    }
  }
  html(page) {
    return readFileSync(page.state==='submitted'?join(page.path,'answer','submitted.html'):join(page.path,'open.html'));
  }
  attachment(page) {
    if (!page.submission?.attachment) throw new PageError(404,'attachment_not_found');
    return readFileSync(join(page.path,'answer','attached-image'));
  }
  rowAttachment(page, attachmentId) {
    if (!validPageId(attachmentId) || !page.submission) throw new PageError(404,'attachment_not_found');
    const single = page.submission.attachment;
    if (single?.attachment_id === attachmentId) return { metadata: single, image: this.attachment(page) };
    let metadata;
    if (Array.isArray(page.submission.attachments)) {
      metadata = page.submission.attachments.find(a => isObject(a) && a.attachment_id === attachmentId);
    }
    for (const val of Object.values(page.submission.values ?? {})) {
      if (metadata) break;
      const rows = Array.isArray(val) ? val : (isObject(val) && Array.isArray(val.rows) ? val.rows : null);
      if (!rows) continue;
      for (const row of rows) {
        if (!isObject(row)) continue;
        for (const cell of Object.values(row)) {
          const items = Array.isArray(cell) ? cell : [cell];
          const hit = items.find(c => isObject(c) && c.attachment_id === attachmentId);
          if (hit) { metadata = hit; break; }
        }
        if (metadata) break;
      }
    }
    if (!metadata) throw new PageError(404,'attachment_not_found');
    return { metadata, image: readFileSync(join(page.path,'answer','attachments',attachmentId)) };
  }
  productImage(page, imageId) {
    const metadata = Object.values(page.data.product?.media ?? {}).find(item => item.id === imageId);
    if (!metadata || !validPageId(imageId)) return undefined;
    let image;
    try { image = readFileSync(join(page.path,'product-media',imageId)); }
    catch { throw new PageError(404,'attachment_not_found'); }
    if (createHash('sha256').update(image).digest('hex') !== metadata.sha256) throw new PageError(404,'attachment_not_found');
    return { metadata:{content_type:metadata.mime}, image };
  }
  consumeSecret(page) {
    this.current();
    const secretPath = join(page.path, 'answer', 'secrets.json');
    if (!existsSync(secretPath)) throw new PageError(410, 'secret_consumed_or_expired');
    const data = read(secretPath);
    unlinkSync(secretPath);
    if (!Number.isSafeInteger(data?.expires_at_ms) || Date.now() >= data.expires_at_ms) {
      throw new PageError(410, 'secret_consumed_or_expired');
    }
    const marker = join(page.path, 'answer', 'secret-consumed.json');
    if (!existsSync(marker)) record(marker, { consumed_at: new Date().toISOString() });
    return data.values;
  }
  submit(page, answer, upload, rowUploads = new Map(), pageUploads = undefined) {
    this.current();
    this.assertBrowserLinkActive(page);
    const fields = resolvePageFields(page.data.specification, this.registry);
    const secrets = {};
    const redactSecrets = (fieldsMap, vals) => {
      const out = {};
      for (const [ref, val] of Object.entries(vals ?? {})) {
        const f = fieldsMap.get(ref);
        if (f?.format === 'secret') {
          secrets[ref] = val;
          out[ref] = '***';
        } else if (f?.type === 'table' && Array.isArray(val) && f.columns.some(c => c.format === 'secret')) {
          const secCols = new Set(f.columns.filter(c => c.format === 'secret').map(c => c.ref));
          const rowSecs = [];
          out[ref] = val.map((r, i) => {
            const copy = { ...r };
            const rSec = {};
            for (const cRef of secCols) {
              if (Object.hasOwn(copy, cRef)) { rSec[cRef] = copy[cRef]; copy[cRef] = '***'; }
            }
            if (Object.keys(rSec).length) rowSecs.push({ index: i, ...rSec });
            return copy;
          });
          if (rowSecs.length) secrets[ref] = rowSecs;
        } else {
          out[ref] = val;
        }
      }
      return out;
    };
    const redactedValues = redactSecrets(fields, answer.fields);
    const product = page.data.product;
    const selection = product ? productSelection(product,answer.fields) : undefined;
    const logical = {action:answer.action.kind,reference:answer.action.reference,values:redactedValues,
      ...(selection ? {product_selection:selection} : {}),
      ...(upload ? {attachment:upload.metadata} : {}),
      ...(pageUploads?.length ? {attachments:pageUploads.map(u => u.metadata)} : {})};
    if (!page.submission) {
      if (product) checkCurrentProduct(product,selection,answer.fields,this.productCatalog,this.registry);
      const submission = {...logical, submitted_at:new Date().toISOString()};
      const html = renderPage(page.data.specification,this.registry,{
        pageId:page.data.page_id,state:'submitted',formToken:'',submission,product,accessKey:page.data.access
      });
      publishDirectory(page.path,'answer',dir=>{
        record(join(dir,'answer.json'),submission);
        if (Object.keys(secrets).length) {
          record(join(dir,'secrets.json'), { expires_at_ms: Date.now() + SECRET_TTL_MS, values: secrets });
        }
        if (upload) writeFileSync(join(dir,'attached-image'),upload.image,{mode:0o600,flag:'wx'});
        if (rowUploads?.size || pageUploads?.length) {
          const attDir = join(dir,'attachments');
          mkdirSync(attDir,{mode:0o700});
          for (const itemOrArr of rowUploads?.values() ?? []) {
            const items = Array.isArray(itemOrArr) ? itemOrArr : [itemOrArr];
            for (const item of items) {
              writeFileSync(join(attDir, item.metadata.attachment_id), item.image, {mode:0o600,flag:'wx'});
            }
          }
          for (const item of pageUploads ?? []) {
            writeFileSync(join(attDir, item.metadata.attachment_id), item.image, {mode:0o600,flag:'wx'});
          }
        }
        writeFileSync(join(dir,'submitted.html'),html,{mode:0o600,flag:'wx'});
      });
    }
    const settled = this.get(page.data.page_id);
    const {submitted_at, secret_consumed, ...saved} = settled.submission;
    if (fingerprint(withoutAttachmentIds(logical)) !== fingerprint(withoutAttachmentIds(saved))) {
      throw new PageError(409,'page_already_submitted');
    }
    return settled;
  }
}

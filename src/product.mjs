import { createHash, randomUUID } from 'node:crypto';
import { readFileSync, statSync, realpathSync } from 'node:fs';
import { dirname, resolve, relative, isAbsolute } from 'node:path';
import { isObject, validReference } from './schema.mjs';
import { UnknownReference, AnswerError, normalizeFieldInput } from './field-rules.mjs';

const MiB = 1024 * 1024;
const scopeKeys = ['principal', 'workspace', 'task'];
const strings = (v, max = 200) => typeof v === 'string' && v.length > 0 && v.length <= max &&
  v === v.trim() && !/[\u0000-\u001f\u007f]/u.test(v);
const integer = (v, min = 0) => Number.isSafeInteger(v) && v >= min;
const entries = v => isObject(v) ? Object.entries(v) : [];
const validKeys = (v, allowed) => isObject(v) && Object.keys(v).every(key => allowed.includes(key));
const imageName = /^[A-Za-z0-9_-]{1,64}$/u;
const digest = b => createHash('sha256').update(b).digest('hex');
function catalogCheck(condition) {
  if (!condition) throw Error('invalid_product_catalog');
}
function bindingCheck(condition) {
  if (!condition) throw new UnknownReference('商品引用、规格字段或默认组合无效。');
}
function imageType(bytes) {
  if (bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return 'image/png';
  if (bytes.subarray(0, 3).equals(Buffer.from([255,216,255]))) return 'image/jpeg';
  if (bytes.length >= 12 && bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP') return 'image/webp';
}
function inside(parent, child) {
  const path = relative(parent, child);
  return path !== '' && !isAbsolute(path) && path !== '..' && !path.startsWith('../') && !path.startsWith('..\\');
}
function loadMedia(root, metadata) {
  const path = resolve(root, metadata.file);
  try {
    const actual = realpathSync(path);
    const mediaRoot = realpathSync(resolve(root, 'media'));
    catalogCheck(inside(realpathSync(root),mediaRoot) && inside(mediaRoot,actual));
    const stat = statSync(actual);
    catalogCheck(stat.isFile() && stat.size > 0 && stat.size <= 2 * MiB);
    const bytes = readFileSync(actual);
    catalogCheck(bytes.length <= 2 * MiB && imageType(bytes) === metadata.mime && digest(bytes) === metadata.sha256);
    return bytes;
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw Error('invalid_product_media');
  }
}
function dimensions(product) {
  const refs = Object.keys(product.variants[0].match).sort();
  return refs.map(ref => ({ ref, options: [...new Set(product.variants.map(variant => variant.match[ref]))] }));
}
function validateProduct(product) {
  catalogCheck(validKeys(product, ['label','revision','description','attributes','currency','unit','max_qty','swatches','variants','media']) &&
    strings(product.label, 80) && strings(product.revision, 128) && strings(product.description, 1000) &&
    strings(product.unit, 20) && product.currency === 'CNY' && integer(product.max_qty, 1) &&
    Array.isArray(product.attributes) && product.attributes.length <= 24 &&
    product.attributes.every(a => validKeys(a, ['label','value']) && strings(a.label, 80) && strings(a.value, 300)) &&
    isObject(product.media) && Object.keys(product.media).length <= 24 &&
    Array.isArray(product.variants) && product.variants.length > 0 && product.variants.length <= 300);
  for (const [id, meta] of entries(product.media)) {
    catalogCheck(imageName.test(id) && validKeys(meta, ['file','mime','sha256','alt','label']) &&
      typeof meta.file === 'string' && /^media\/[A-Za-z0-9_-]+\.(?:png|jpe?g|webp)$/iu.test(meta.file) &&
      ['image/jpeg','image/png','image/webp'].includes(meta.mime) &&
      typeof meta.sha256 === 'string' && /^[a-f0-9]{64}$/u.test(meta.sha256) && strings(meta.alt, 300) && (meta.label === undefined || strings(meta.label,80)));
  }
  const skus = new Set(), combinations = new Set();
  let refs;
  for (const v of product.variants) {
    catalogCheck(validKeys(v, ['sku_id','match','images','unit_price_minor','available']) &&
      strings(v.sku_id, 128) && isObject(v.match) && Object.keys(v.match).length >= 1 && Object.keys(v.match).length <= 3 &&
      entries(v.match).every(([ref, value]) => validReference(ref) && strings(value)) &&
      integer(v.unit_price_minor) && integer(v.unit_price_minor * product.max_qty) &&
      typeof v.available === 'boolean' && Array.isArray(v.images) && v.images.length <= 2 &&
      new Set(v.images).size === v.images.length && v.images.every(id => Object.hasOwn(product.media,id)));
    const keys = Object.keys(v.match).sort();
    refs ??= keys;
    catalogCheck(JSON.stringify(keys) === JSON.stringify(refs));
    const key = JSON.stringify(keys.map(ref => v.match[ref]));
    catalogCheck(!skus.has(v.sku_id) && !combinations.has(key));
    skus.add(v.sku_id);
    combinations.add(key);
  }
  const options = new Set(dimensions(product).flatMap(d => d.options));
  catalogCheck(product.swatches === undefined || (isObject(product.swatches) &&
    entries(product.swatches).every(([value, color]) => options.has(value) &&
      typeof color === 'string' && /^#[0-9a-f]{6}$/iu.test(color))));
}
export function readProductCatalog(path, registry) {
  if (!path) return undefined;
  let catalog;
  try {
    catalogCheck(statSync(path).size <= MiB);
    catalog = JSON.parse(readFileSync(path,'utf8'));
    catalogCheck(validKeys(catalog,['scope','products']) && validKeys(catalog.scope,scopeKeys) &&
      scopeKeys.every(key => strings(catalog.scope[key], 1000)) && isObject(catalog.products) &&
      Object.keys(catalog.products).length <= 100);
    for (const [ref, product] of entries(catalog.products)) {
      catalogCheck(validReference(ref));
      validateProduct(product);
    }
  } catch { throw Error('invalid_product_catalog'); }
  if (!scopeKeys.every(key => catalog.scope[key] === registry[key])) return undefined;
  return catalog.products;
}
export function describeProducts(catalog) {
  return entries(catalog).map(([ref,p]) => ({
    ref,label:p.label,revision:p.revision,currency:p.currency,unit:p.unit,max_qty:p.max_qty,options:dimensions(p)
  }));
}
export function productBlock(spec) { return spec.blocks.find(b => b.kind === 'product'); }
export function matchProduct(product, values) {
  return product.variants.find(v => Object.entries(v.match).every(([ref,value]) => Object.hasOwn(values,ref) && values[ref] === value));
}
export function productSelection(product, values) {
  const variant = matchProduct(product, values);
  if (!variant?.available) throw new AnswerError('所选规格组合暂不可用，请修改选择。','product_unavailable');
  const quantity = values[product.quantity_ref];
  if (!integer(quantity, product.min_qty) || quantity > product.max_qty) {
    throw new AnswerError('数量超出商品可登记范围。','product_quantity');
  }
  const total = quantity * variant.unit_price_minor;
  if (!integer(total)) throw new AnswerError('金额超出安全范围。','product_quantity');
  return { source_ref:product.source_ref, revision:product.revision, sku_id:variant.sku_id,
    currency:product.currency, unit_price_minor:variant.unit_price_minor, quantity, total_minor:total };
}
export function prepareProduct(spec, fields, catalogPath, registry) {
  const b = productBlock(spec);
  if (!b) return undefined;
  const catalog = readProductCatalog(catalogPath,registry);
  const product = Object.hasOwn(catalog ?? {},b.source_ref) ? catalog[b.source_ref] : undefined;
  bindingCheck(product && spec.blocks.filter(x => x.kind === 'product').length === 1 &&
    spec.blocks[0] === b && b.option_refs.length > 0 && !b.option_refs.includes(b.quantity_ref) &&
    spec.actions.length === 1 && spec.actions[0].kind === 'submit_response' && !spec.attachment &&
    fields.size === b.option_refs.length + 1 && spec.blocks.slice(1).every(x => x.kind === 'input'));
  const options = dimensions(product);
  bindingCheck(options.length === b.option_refs.length);
  for (const ref of b.option_refs) {
    const field = fields.get(ref);
    const optionsForRef = options.find(d => d.ref === ref)?.options;
    bindingCheck(field?.type === 'select' && field.required === true && !field.depends_on &&
      optionsForRef && field.options.every(value => optionsForRef.includes(value)));
  }
  const qty = fields.get(b.quantity_ref);
  bindingCheck(qty?.type === 'number' && qty.required === true && qty.integer === true);
  const min_qty = Math.max(1, Math.ceil(qty.min ?? 1));
  const max_qty = Math.min(product.max_qty, Math.floor(qty.max ?? product.max_qty));
  bindingCheck(integer(min_qty, 1) && integer(max_qty, min_qty));
  const variants = product.variants.filter(v => b.option_refs.every(ref => fields.get(ref).options.includes(v.match[ref])));
  bindingCheck(Object.keys(spec.initial_values ?? {}).every(ref=>fields.has(ref)));
  const defaultValues = Object.fromEntries([...fields].map(([ref,field]) => {
    const raw = spec.initial_values?.[ref];
    return [ref, normalizeFieldInput(field,field.type === 'number' && typeof raw === 'number' ? String(raw) : raw)];
  }));
  const images = new Map(), media = Object.create(null);
  let size = 0;
  for (const [key, metadata] of entries(product.media)) {
    const bytes = loadMedia(dirname(resolve(catalogPath)),metadata);
    if (!bytes) { media[key] = {alt:metadata.alt,label:metadata.label}; continue; }
    size += bytes.length;
    catalogCheck(size <= 12 * MiB);
    const id = randomUUID();
    media[key] = {id,mime:metadata.mime,alt:metadata.alt,label:metadata.label,sha256:metadata.sha256};
    images.set(id,bytes);
  }
  const snapshot = {source_ref:b.source_ref, label:product.label, revision:product.revision,
    description:product.description, attributes:product.attributes, currency:product.currency, unit:product.unit,
    option_refs:b.option_refs, quantity_ref:b.quantity_ref, min_qty,max_qty,swatches:product.swatches ?? {},variants,media};
  productSelection(snapshot,defaultValues);
  return {snapshot,images};
}
export function checkCurrentProduct(snapshot, selection, values, catalogPath, registry) {
  try {
    const catalog = readProductCatalog(catalogPath,registry);
    const current = Object.hasOwn(catalog ?? {},snapshot.source_ref) ? catalog[snapshot.source_ref] : undefined;
    const variant = current && matchProduct(current,values);
    if (current?.revision === snapshot.revision && variant?.available && variant.sku_id === selection.sku_id &&
        variant.unit_price_minor === selection.unit_price_minor && selection.quantity <= current.max_qty) return;
  } catch { /* A missing or invalid catalog cannot authorize a new purchase intention. */ }
  throw new AnswerError('商品价格、版本或可用状态已变化，请联系发起人重新获取页面。','product_changed');
}
export function validProductSelection(value) {
  return validKeys(value,['source_ref','revision','sku_id','currency','unit_price_minor','quantity','total_minor']) &&
    validReference(value.source_ref) && strings(value.revision,128) && strings(value.sku_id,128) &&
    value.currency === 'CNY' && integer(value.unit_price_minor) && integer(value.quantity,1) &&
    integer(value.total_minor) && value.unit_price_minor * value.quantity === value.total_minor;
}
export function safeProductDescription(value) {
  if (!validKeys(value,['ref','label','revision','currency','unit','max_qty','options']) ||
      !validReference(value.ref) || !strings(value.label,80) || !strings(value.revision,128) ||
      value.currency !== 'CNY' || !strings(value.unit,20) || !integer(value.max_qty,1) ||
      !Array.isArray(value.options) || value.options.length < 1 || value.options.length > 3 ||
      !value.options.every(d => validKeys(d,['ref','options']) && validReference(d.ref) &&
        Array.isArray(d.options) && d.options.length > 0 && d.options.length <= 300 && d.options.every(v => strings(v)))) {
    return undefined;
  }
  return { ref:value.ref,label:value.label,revision:value.revision,currency:value.currency,unit:value.unit,
    max_qty:value.max_qty,options:value.options.map(d=>({ref:d.ref,options:d.options})) };
}


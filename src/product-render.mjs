import { createHash } from 'node:crypto';
import { escape } from './appearance.mjs';
import { matchProduct, productSelection } from './product.mjs';

const css = `
main.ipm-product{max-width:72rem;padding:clamp(.9rem,3vw,2.5rem)}
.ipm-product header{border-bottom:1px solid #d5ddd8;padding:0 0 .8rem}
.ipm-product header h1{font-size:clamp(1.4rem,3vw,2rem)}
.product-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.9fr);gap:clamp(1rem,4vw,3rem);align-items:start;margin:1.4rem 0}
.product-layout>*{min-width:0}.product-gallery{min-width:0}.product-photo{background:#f3f3ef;display:grid;place-items:center;position:relative;border-radius:.8rem;overflow:hidden;aspect-ratio:1/1}
 .product-photo img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:contain}.product-photo img[hidden],.product-photo span[hidden],[hidden]{display:none!important}
.product-tabs{display:flex;flex-wrap:wrap;gap:.4rem;margin:.65rem 0}.product-tabs button,.product-step button,.product-back{background:white;color:inherit;border:1px solid #a9b9af;min-height:44px}
.product-tabs button[aria-pressed=true]{border:2px solid currentColor;font-weight:650} .product-details h1{font-size:clamp(1.35rem,3vw,2rem);margin:0 0 .5rem}.product-details h2{font-size:1.4rem}.product-purpose{font-size:.9rem;color:#50685c;margin:.6rem 0}.product-price{font-size:1.8rem;font-weight:750;font-variant-numeric:tabular-nums;margin:.3rem 0}.product-description{color:#4a6259;margin:.3rem 0 1rem}
.product-attributes{display:flex;gap:.6rem;flex-wrap:wrap;margin:.7rem 0}.product-attributes div{flex:1;min-width:5rem}.product-choices{border:0;padding:0;min-width:0;margin:1rem 0}.product-choices legend{font-weight:650;padding:0;margin-bottom:.4rem}.product-options{display:flex;flex-wrap:wrap;gap:.5rem}.product-option{position:relative;display:flex;align-items:center;gap:.4rem;cursor:pointer;min-height:44px;padding:.5rem .75rem;border:1px solid #b9c5bf;border-radius:.5rem;font-weight:500;overflow-wrap:anywhere}.product-option:has(input:checked){border:2px solid currentColor;padding:calc(.5rem - 1px) calc(.75rem - 1px);background:#eef3ef}.product-option:has(input:focus-visible){outline:3px solid #b47e1b;outline-offset:2px}.product-option input{width:1rem;height:1rem;margin:0;flex:none;accent-color:currentColor}.product-swatch{display:block;width:1rem;height:1rem;border-radius:50%;border:1px solid #9ca3af;flex:none}
.product-step{display:flex;gap:.4rem;align-items:center;margin-top:.4rem}.product-step input{max-width:7rem;text-align:center;margin:0;min-height:44px}.product-step button{min-width:44px;padding:.4rem}.product-total{display:flex;justify-content:space-between;align-items:center;gap:.5rem;border-top:1px solid #d5ddd8;padding-top:1rem;margin:1rem 0;font-size:1.2rem;font-weight:650}.product-total strong{font-size:1.7rem;font-variant-numeric:tabular-nums}.product-actions{display:flex;flex-wrap:wrap;gap:.5rem}.product-actions button{min-height:44px;flex:1}.product-error{padding:.65rem;background:#fff4df;color:#803b15;border-radius:.4rem}.product-summary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem;margin:1rem 0}
@media(max-width:700px){main.ipm-product{min-height:100vh;margin:0;border:0;border-radius:0}.product-layout{grid-template-columns:minmax(0,1fr);gap:.85rem;margin:1rem 0}.product-photo{aspect-ratio:1/1}.product-price{font-size:1.6rem}.product-layout section{margin:.7rem 0}.product-summary{grid-template-columns:minmax(0,1fr)}}
`;
const script = `
(() => {
  const root = document.querySelector('[data-ipm-product]');
  if (!root) return;
  const data = JSON.parse(root.dataset.ipmProduct);
  const form = root.closest('form');
  const qty = form.elements.namedItem('field.' + data.quantity_ref);
  const photo = root.querySelector('[data-product-photo]');
  const placeholder = root.querySelector('[data-product-placeholder]');
  const tabs = [...root.querySelectorAll('[data-product-tab]')];
  const price = root.querySelector('[data-product-price]');
  const total = root.querySelector('[data-product-total]');
  const error = root.querySelector('[data-product-invalid]');
  const preview = root.querySelector('[data-product-preview]');
  let tab = 0;
  const money = n => '¥' + String(BigInt(n) / 100n) + (n % 100 ? '.' + String(n % 100).padStart(2,'0') : '');
  const value = ref => form.elements.namedItem('field.' + ref).value;
  const current = () => data.variants.find(v => data.option_refs.every(ref => v.match[ref] === value(ref)));
  function update() {
    const variant = current();
    const count = qty.valueAsNumber;
    const usable = variant?.available && Number.isSafeInteger(count) && count >= data.min_qty && count <= data.max_qty;
    const cost = usable ? count * variant.unit_price_minor : undefined;
    price.textContent = variant?.available ? money(variant.unit_price_minor) : '—';
    total.textContent = Number.isSafeInteger(cost) ? money(cost) : '—';
    error.hidden = Boolean(usable);
    preview.disabled = !usable;
    const images = variant?.images ?? [];
    if (tab >= images.length) tab = 0;
    const item = data.media[images[tab]];
    if (item?.url) {
      photo.alt = item.alt;
      if (photo.getAttribute('src') !== item.url) photo.src = item.url;
      photo.hidden = false;
      placeholder.hidden = true;
    } else {
      photo.removeAttribute('src');
      photo.hidden = true;
      placeholder.hidden = false;
    }
    tabs.forEach((button,index) => {
      const entry = data.media[images[index]];
      button.hidden = !entry;
      button.setAttribute('aria-pressed', String(index === tab));
      if (entry?.label) button.textContent = entry.label;
    });
  }
  photo.addEventListener('error', () => { photo.hidden = true; placeholder.hidden = false; });
  tabs.forEach((button,index) => {
    button.addEventListener('click', () => { tab = index; update(); });
  });
  form.addEventListener('change', event => {
    const ref = event.target.name?.slice(6);
    if (data.option_refs.includes(ref)) tab = data.option_refs.indexOf(ref) > 0 ? 1 : 0;
    update();
  });
  qty.addEventListener('input', update);
  for (const button of root.querySelectorAll('[data-product-step]')) {
    button.hidden = false;
    button.addEventListener('click', () => {
      const count = Number.isSafeInteger(qty.valueAsNumber) ? qty.valueAsNumber : data.min_qty;
      qty.value = String(Math.min(data.max_qty,Math.max(data.min_qty,count + Number(button.dataset.productStep))));
      update();
    });
  }
  update();
})();
`;
export const productScriptHash = 'sha256-' + createHash('sha256').update(script).digest('base64');
const money = n => '¥' + String(BigInt(n) / 100n) + (n % 100 ? '.' + String(n % 100).padStart(2,'0') : '');
const input = (name,value) => '<input type="hidden" name="' + escape(name) + '" value="' + escape(value) + '">';
function gallery(product,variant,options,p) {
  const media = Object.fromEntries(Object.entries(product.media).map(([key,m]) => [key,{
    alt:m.alt,label:m.label,
    ...(m.id ? {url:'/p/'+options.pageId+'/attachments/'+m.id+(options.accessKey ? '?k='+encodeURIComponent(options.accessKey) : '')} : {})
  }]));
  const entry = media[variant?.images?.[0]];
  const image = '<img data-product-photo'+(entry?.url ? ' src="'+escape(entry.url)+'"' : ' hidden')+' alt="'+escape(entry?.alt ?? '')+'">';
  const placeholder = '<span data-product-placeholder'+(entry?.url?' hidden':'')+'>'+p.markup('暂无图片','Image unavailable')+'</span>';
  const tabs = [0,1].map(index => {
    const m=media[variant?.images?.[index]];
    return '<button type="button" data-product-tab aria-pressed="'+(index===0)+'"'+(!m?' hidden':'')+'>'+
      (m?.label?escape(m.label):p.markup('图片 '+(index+1),'Image '+(index+1)))+'</button>';
  }).join('');
  return {media,html:'<div class="product-gallery"><div class="product-photo">'+image+placeholder+
    '</div>'+(!options.preview && options.state!=='submitted'?'<div class="product-tabs">'+tabs+'</div>':'')+'</div>'};
}
export function renderProductPage(spec, fields, actions, product, options, p, styles, footer) {
  const submitted = options.state === 'submitted';
  const preview = options.preview !== undefined;
  const values = submitted ? options.submission.values : options.values ?? spec.initial_values;
  let selection;
  try { selection = options.submission?.product_selection ?? options.preview ?? productSelection(product,values); } catch { /* Show unavailable selections without silently changing them. */ }
  const variant = matchProduct(product,values);
  const {media,html:galleryHtml} = gallery(product,variant,options,p);
  const {markup,fieldLabel} = p;
  const attrs = product.attributes.map(a=>'<div><dt>'+escape(a.label)+'</dt><dd>'+escape(a.value)+'</dd></div>').join('');
  const price = '<p class="product-price"><span data-product-price>'+ (variant?.available ? money(variant.unit_price_minor) : '—') +
    '</span> <small>/ '+escape(product.unit)+'</small></p>';
  const details = '<h1>'+p.title(spec.title)+'</h1>'+(product.label!==spec.title?'<h2>'+escape(product.label)+'</h2>':'')+price+'<p class="product-description">'+escape(product.description)+'</p><p class="product-purpose">'+p.purpose(spec.purpose)+'</p><dl class="product-attributes">'+attrs+'</dl>';
  const sum = '<div class="product-total"><span>'+markup('合计','Total')+'</span><strong data-product-total aria-live="polite">'+
    (selection?money(selection.total_minor):'—')+'</strong></div>';
  const ref = product.quantity_ref;
  const selectedAction = [...actions.keys()][0];
  const formStart = '<form method="post" action="/p/'+escape(options.pageId)+'/submit">'+input('form_token',options.formToken)+input('action',selectedAction);
  const problem = ({product_changed:'The product price, revision or availability has changed. Request a fresh page.',
    product_unavailable:'This variant is unavailable. Choose another option.',product_quantity:'The quantity is outside the allowed range.'})[options.errorCode];
  const alert = options.error ? '<p class="product-error" role="alert">'+markup(options.error,problem ?? 'Check your selection.')+'</p>' : '';
  let body;
  if (submitted || preview) {
    const summary = '<dl class="product-summary">'+[...fields].map(([ref,field])=>
      '<div><dt>'+fieldLabel(ref,field.label)+'</dt><dd>'+escape(values[ref])+'</dd></div>').join('')+
      '<div><dt>'+markup('单价','Unit price')+'</dt><dd>'+money(selection.unit_price_minor)+'</dd></div>'+
      '<div><dt>'+markup('货号','SKU')+'</dt><dd>'+escape(selection.sku_id)+'</dd></div></dl>';
    const heading = submitted ? '<section class="receipt" role="status"><h2>'+markup('购买意向已登记','Purchase interest recorded')+'</h2><p>'+
      markup('未创建订单，未收款。','No order has been created and no payment has been collected.')+'</p></section>' :
      '<h2>'+markup('核对购买意向','Review purchase interest')+'</h2>';
    const buttons = submitted ? '' : formStart+Object.entries(values).map(([ref,value])=>input('field.'+ref,value)).join('')+
      input('product_confirmation',options.confirmation)+'<div class="product-actions"><button class="product-back" type="submit" name="product_stage" value="edit">'+
      markup('返回修改','Back to edit')+'</button><button type="submit" name="product_stage" value="confirm">'+markup('确认登记','Confirm interest')+'</button></div></form>';
    body=heading+'<div class="product-layout">'+galleryHtml+'<div class="product-details">'+details+summary+sum+buttons+'</div></div>';
  } else {
    const choices = product.option_refs.map(ref=>{
      const field=fields.get(ref);
      return '<fieldset class="product-choices"><legend>'+fieldLabel(ref,field.label)+'</legend><div class="product-options">'+field.options.map(value=>{
        const color=Object.hasOwn(product.swatches,value)?product.swatches[value]:undefined;
        return '<label class="product-option"><input type="radio" required name="field.'+escape(ref)+'" value="'+escape(value)+'"'+
          (values?.[ref]===value?' checked':'')+'>'+(color?'<span class="product-swatch" aria-hidden="true" style="background:'+escape(color)+'"></span>':'')+'<span>'+escape(value)+'</span></label>';
      }).join('')+'</div></fieldset>';
    }).join('');
    const quantity='<label for="product-qty">'+fieldLabel(ref,fields.get(ref).label)+'</label><div class="product-step">'+
      '<button type="button" data-product-step="-1" hidden aria-label="'+escape(p.text('减少数量','Decrease quantity'))+'">−</button>'+
      '<input id="product-qty" name="field.'+escape(ref)+'" type="number" min="'+product.min_qty+'" max="'+product.max_qty+'" step="1" required value="'+escape(values?.[ref]??'')+'">'+
      '<button type="button" data-product-step="1" hidden aria-label="'+escape(p.text('增加数量','Increase quantity'))+'">+</button></div>';
    const data = { option_refs:product.option_refs,quantity_ref:ref,min_qty:product.min_qty,max_qty:product.max_qty,variants:product.variants,media };
    body=formStart+'<div class="product-layout" data-ipm-product="'+escape(JSON.stringify(data))+'">'+galleryHtml+
      '<div class="product-details">'+details+choices+quantity+sum+alert+
      '<p class="product-error" role="status" data-product-invalid hidden>'+markup('请选择可用规格和有效数量。','Choose an available variant and valid quantity.')+'</p>'+
      '<div class="product-actions"><button data-product-preview type="submit" name="product_stage" value="preview">'+markup('预览购买意向','Preview purchase interest')+'</button></div></div></div></form>';
  }
  return '<!doctype html><html lang="'+p.lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin"><title>'+
    escape(p.titleText(spec.title))+'</title><style>'+styles+p.css+css+'</style>'+p.skins+'</head><body><main class="ipm-product">'+(p.brandHeader?'<header>'+p.brandHeader+'</header>':'')+body+footer+'</main>'+
    (!submitted&&!preview?'<script>'+script+'</script>':'')+'</body></html>';
}


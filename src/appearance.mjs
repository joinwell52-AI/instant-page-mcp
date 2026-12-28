import {themeSheets,themeControls,pickerScript} from './theme-picker.mjs';
import { createHash } from 'node:crypto';

const palettes = new Map([
  ['blue', {ink:'#182d44', canvas:'#eef5fd', border:'#cbdced', accent:'#315f90', subtle:'#425b76',
    note:'#eef5fc', card:'#f0f5fb', column:'#eaf2fb', control:'#8ca5bf', button:'#244f81', focus:'#845b12'}],
  ['mono', {ink:'#20242a', canvas:'#f1f2f4', border:'#d4d7dd', accent:'#505760', subtle:'#535a64',
    note:'#f0f1f3', card:'#f5f5f7', column:'#ededf0', control:'#959ba4', button:'#333840', focus:'#484e58'}]
]);
const layouts = new Map([
  ['grid', 'main.layout-grid{max-width:64rem}@media(min-width:680px){' +
    '.layout-grid form,.layout-grid .page-content{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:1.2rem}' +
    '.layout-grid form>:not(.field),.layout-grid .page-content>:not(.field){grid-column:1/-1}' +
    '.layout-grid form>button{justify-self:start}}'],
  ['wide', 'main.layout-wide{max-width:80rem}']
]);

export const escape = value => String(value).replace(/[&<>"']/g, character =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[character]);

const languageScript = [
  "const select=document.getElementById('ipm-language');",
  "function showTimes(){const times=document.querySelectorAll('time[data-ipm-local-time]');if(!times.length)return;",
  "const format=new Intl.DateTimeFormat(document.documentElement.lang,{dateStyle:'medium',timeStyle:'short'});",
  "for(const node of times){const date=new Date(node.dateTime);if(Number.isFinite(date.getTime()))node.textContent=format.format(date);}}",
  "function showLanguage(){const en=select.value==='en';document.documentElement.lang=en?'en':'zh-CN';",
  "for(const node of document.querySelectorAll('[data-ipm-en]'))node.textContent=en?node.dataset.ipmEn:node.dataset.ipmZh;",
  "for(const node of document.querySelectorAll('[data-ipm-placeholder-en]'))node.placeholder=en?node.dataset.ipmPlaceholderEn:node.dataset.ipmPlaceholderZh;",
  "document.title=document.querySelector('h1').textContent;showTimes();}",
  "select.addEventListener('change',()=>{showLanguage();try{sessionStorage.setItem('ipm-language',select.value);}catch{}});",
  "try{const saved=sessionStorage.getItem('ipm-language');if(saved==='en'||saved==='zh-CN'){select.value=saved;showLanguage();}}catch{}showTimes();",
  "for(const box of document.querySelectorAll('.ipm-table-input')){",
  "const tbody=box.querySelector('tbody'),tpl=box.querySelector('template[data-ipm-table-row]'),addBtn=box.querySelector('[data-ipm-table-add]');",
  "const ref=box.dataset.tableRef,minRows=Number(box.dataset.minRows||0),maxRows=Number(box.dataset.maxRows||50);",
  "function reindex(){const rows=[...tbody.rows];rows.forEach((tr,idx)=>{",
  "const num=tr.querySelector('.ipm-row-num');if(num)num.textContent=String(idx+1);",
  "const sel=tr.querySelector('[data-ipm-row-select]');if(sel)sel.value=String(idx);",
  "for(const el of tr.querySelectorAll('[data-col]')){const col=el.dataset.col;el.name='field.'+ref+'['+idx+'].'+col;el.id=ref+'_'+idx+'_'+col;}",
  "const rid=tr.querySelector('input[name$=\".__row_id\"]');if(rid)rid.name='field.'+ref+'['+idx+'].__row_id';",
  "const del=tr.querySelector('[data-ipm-table-del]');if(del)del.disabled=rows.length<=minRows;});",
  "if(addBtn)addBtn.disabled=rows.length>=maxRows;recalc();}",
  "function toScaled(s){const t=String(s??'').trim();if(!/^-?(?:\\d+(?:\\.\\d+)?|\\.\\d+)$/.test(t))return null;const d=t.indexOf('.');const f=d>=0?t.length-d-1:0;return{n:BigInt(t.replace('.','')),s:f};}",
  "function calcOp(op,vals,prec){const sc=vals.map(toScaled);if(sc.some(x=>!x))return '';if(op==='mul'){let p=1n,ts=0;for(const x of sc){p*=x.n;ts+=x.s;}return (Number(p)/(10**ts)).toFixed(prec).replace(/\\.0+$/,'').replace(/(\\.\\d*?)0+$/,'$1');}",
  "const ms=Math.max(...sc.map(x=>x.s));let sm=0n;for(const x of sc)sm+=x.n*(10n**BigInt(ms-x.s));return (Number(sm)/(10**ms)).toFixed(prec).replace(/\\.0+$/,'').replace(/(\\.\\d*?)0+$/,'$1');}",
  "function recalc(){for(const tr of tbody.rows){for(const target of tr.querySelectorAll('[data-compute-op]')){",
  "const op=target.dataset.computeOp,refs=target.dataset.computeRefs.split(','),prec=Number(target.dataset.computePrec||2);",
  "const vals=refs.map(r=>tr.querySelector('[data-col=\"'+r+'\"]')?.value??'');",
  "target.value=calcOp(op,vals,prec);}}",
  "for(const td of box.querySelectorAll('[data-summary-col]')){const col=td.dataset.summaryCol,mode=td.dataset.summaryMode,prec=Number(td.dataset.summaryPrec||2);",
  "const cells=[...tbody.querySelectorAll('[data-col=\"'+col+'\"]')].map(el=>el.value).filter(v=>v!==undefined&&String(v).trim()!=='');",
  "if(mode==='count'){td.textContent=String(cells.length);}",
  "else{td.textContent=cells.length?calcOp('add',cells,prec):'0';}}}",
  "const selAll=box.querySelector('[data-ipm-select-all]');if(selAll)selAll.addEventListener('change',()=>{for(const cb of tbody.querySelectorAll('[data-ipm-row-select]'))cb.checked=selAll.checked;});",
  "tbody.addEventListener('input',()=>recalc());",
  "function addRow(){if(!tpl||tbody.rows.length>=maxRows)return null;",
  "const idx=tbody.rows.length,frag=tpl.content.cloneNode(true),tr=frag.querySelector('tr');",
  "for(const el of tr.querySelectorAll('[name]')){el.name=el.name.replace('__ROW__',String(idx));el.id=el.id.replace('__ROW__',String(idx));}",
  "tbody.appendChild(tr);reindex();return tr;}",
  "if(addBtn)addBtn.addEventListener('click',()=>{const tr=addRow();if(tr){const first=tr.querySelector('input,select,textarea');if(first)first.focus();}});",
  "tbody.addEventListener('click',e=>{const del=e.target.closest('[data-ipm-table-del]');if(!del||tbody.rows.length<=minRows)return;del.closest('tr').remove();reindex();});",
  "tbody.addEventListener('paste',e=>{const cell=e.target.closest('input,textarea,select');if(!cell||cell.type==='file')return;",
  "const raw=(e.clipboardData||window.clipboardData)?.getData('text/plain');if(!raw||(!raw.includes('\\t')&&!raw.includes('\\n')))return;",
  "e.preventDefault();const lines=raw.replace(/\\r\\n/g,'\\n').replace(/\\r/g,'\\n').replace(/\\n$/,'').split('\\n');",
  "const tr0=cell.closest('tr'),r0=[...tbody.rows].indexOf(tr0),inputs0=[...tr0.querySelectorAll('[data-col]')],c0=inputs0.indexOf(cell);",
  "if(r0<0||c0<0)return;",
  "lines.forEach((line,dr)=>{const r=r0+dr;if(r>=maxRows)return;while(tbody.rows.length<=r)addRow();",
  "const row=tbody.rows[r],cells=[...row.querySelectorAll('[data-col]')];",
  "line.split('\\t').forEach((val,dc)=>{const target=cells[c0+dc];if(!target||target.type==='file')return;",
  "if(target.tagName==='SELECT'){const v=val.trim();const opt=[...target.options].find(o=>o.value===v||o.textContent===v);if(opt)target.value=opt.value;}",
  "else target.value=val.trim();});});});",
  "tbody.addEventListener('change',e=>{const input=e.target.closest('input[type=\"file\"]');if(!input)return;",
  "let preview=input.nextElementSibling;if(!preview||!preview.classList.contains('ipm-thumb-preview')){preview=document.createElement('img');preview.className='ipm-thumb ipm-thumb-preview';input.after(preview);}",
  "if(preview.dataset.blobUrl){URL.revokeObjectURL(preview.dataset.blobUrl);delete preview.dataset.blobUrl;}",
  "const file=input.files?.[0];if(!file){preview.remove();return;}",
  "const url=URL.createObjectURL(file);preview.dataset.blobUrl=url;preview.src=url;preview.alt=file.name;});",
  "tbody.addEventListener('keydown',e=>{if(e.key!=='Enter'||!e.target.matches('input'))return;e.preventDefault();",
  "const tr0=e.target.closest('tr'),r0=[...tbody.rows].indexOf(tr0),c0=[...tr0.querySelectorAll('[data-col]')].indexOf(e.target);",
  "const nextRow=tbody.rows[r0+1];if(nextRow){const nextCell=nextRow.querySelectorAll('[data-col]')[c0];if(nextCell)nextCell.focus();}});",
  "reindex();}",
  "for(const img of document.querySelectorAll('img[data-ipm-att-src]')){const src=img.dataset.ipmAttSrc+(location.search||'');img.src=src;const a=img.closest('a');if(a)a.href=src;}",
  "for(const a of document.querySelectorAll('a[data-ipm-att-href]')){a.href=a.dataset.ipmAttHref+(location.search||'');}",
  "for(const a of document.querySelectorAll('a[data-ipm-next]')){if(location.search)a.href+=location.search;}",
  "function syncCascade(child,parent){if(!child||!parent)return;const map=JSON.parse(child.dataset.dependsMap||'{}');",
  "const allowed=parent.value?map[parent.value]:null;const prev=child.value;",
  "for(const opt of child.options){if(!opt.value){opt.hidden=false;continue;}opt.hidden=Boolean(allowed)&&!allowed.includes(opt.value);}",
  "if(allowed&&prev&&!allowed.includes(prev))child.value='';}",
  "for(const child of document.querySelectorAll('select[data-depends-field]')){const dep=child.dataset.dependsField;",
  "const tr=child.closest('tr');const parent=tr?tr.querySelector('[data-col=\"'+dep+'\"]'):[...document.querySelectorAll('select,input,textarea')].find(el=>el.name==='field.'+dep);",
  "if(parent){parent.addEventListener('change',()=>syncCascade(child,parent));syncCascade(child,parent);}}"
].join('')+pickerScript;
export const languageScriptHash = 'sha256-'+createHash('sha256').update(languageScript).digest('base64');

function mixHex(hexA, hexB, ratio) {
  const parse = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
  const [r1,g1,b1] = parse(hexA), [r2,g2,b2] = parse(hexB);
  const c = (a, b) => Math.round(a + (b - a) * ratio).toString(16).padStart(2, '0');
  return '#' + c(r1,r2) + c(g1,g2) + c(b1,b2);
}

function deriveCustomPalette(accentHex, canvasHex) {
  const base = accentHex ?? '#245e46';
  return {
    ink: mixHex(base, '#111827', 0.72),
    canvas: canvasHex ?? mixHex(base, '#ffffff', 0.93),
    border: mixHex(base, '#ffffff', 0.76),
    accent: base,
    subtle: mixHex(base, '#4b5563', 0.55),
    note: mixHex(base, '#ffffff', 0.91),
    card: mixHex(base, '#ffffff', 0.94),
    column: mixHex(base, '#ffffff', 0.89),
    control: mixHex(base, '#ffffff', 0.58),
    button: mixHex(base, '#000000', 0.14),
    focus: mixHex(base, '#b47e1b', 0.35)
  };
}

export function pageAppearance(appearance = {}, branding = undefined) {
  const merged = { ...(branding ?? {}), ...(appearance ?? {}) };
  const { theme, layout, locale, translations, accent_color, canvas_color, radius, density, brand_name, logo_url } = merged;
  const lang = locale === 'en' ? 'en' : 'zh-CN';
  const text = (zh,en) => lang === 'en' ? en : zh;
  const label = (zh,en) => ' data-ipm-zh="'+escape(zh)+'" data-ipm-en="'+escape(en)+'"';
  const markup = (zh,en) => '<span'+label(zh,en)+'>'+escape(text(zh,en))+'</span>';
  const placeholder = (zh,en) => ' placeholder="'+escape(text(zh,en))+'"'+
    ' data-ipm-placeholder-zh="'+escape(zh)+'" data-ipm-placeholder-en="'+escape(en)+'"';
  const translated = (pair,value) => pair ? markup(pair['zh-CN'],pair.en) : escape(value);
  const fieldLabel = (ref,value) => translated(Object.hasOwn(translations?.fields ?? {},ref) ? translations.fields[ref] : undefined,value);
  const menu = '<label class="ipm-language">'+markup('语言','Language')+' '+
    '<select id="ipm-language"><option value="zh-CN"'+(lang === 'zh-CN'?' selected':'')+'>简体中文</option>'+
    '<option value="en"'+(lang === 'en'?' selected':'')+'>English</option></select></label>';
  const palette = (accent_color || canvas_color)
    ? deriveCustomPalette(accent_color ?? palettes.get(theme)?.accent, canvas_color)
    : palettes.get(theme);
  const layoutStyles = layouts.get(layout);
  const radiusCss = radius === 'sharp'
    ? 'main,.ipm-excel,input,textarea,select,output,button,.ipm-next-link,.ipm-btn-secondary{border-radius:.15rem}'
    : radius === 'pill'
      ? 'button,.ipm-next-link,.ipm-btn-secondary{border-radius:999px}input,textarea,select,output,.ipm-excel{border-radius:.75rem}'
      : '';
  const densityCss = density === 'compact'
    ? 'main{padding:clamp(.9rem,3vw,1.8rem)}section{margin:.85rem 0}input,textarea,select,output{padding:.38rem .55rem}.ipm-excel th,.ipm-excel td{padding:.24rem .38rem}'
    : '';
  const brandCss = '.ipm-host-brand{display:flex;align-items:center;gap:.6rem;margin-bottom:.6rem;font-weight:700;font-size:.98rem}.ipm-host-logo{height:1.85rem;width:auto;max-width:8rem;object-fit:contain;border-radius:.25rem}';
  const colors = palette => palette ?
    ':root{color:'+palette.ink+';background:'+palette.canvas+'}main{border-color:'+palette.border+'}' +
    'header{border-color:'+palette.accent+'}header p,dt,small{color:'+palette.subtle+'}' +
    '.note,.receipt{background:'+palette.note+';border-color:'+palette.accent+'}dl div{background:'+palette.card+'}' +
    'th,td{border-color:'+palette.border+'}th{background:'+palette.column+'}' +
    '.ipm-excel{border-color:'+palette.border+'}.ipm-excel th,.ipm-excel td{border-color:'+palette.border+'}' +
    '.ipm-excel thead th,.ipm-excel thead .ipm-row-num{background:'+palette.button+';color:#fff;border-color:'+palette.accent+'}' +
    '.ipm-excel tbody tr:nth-child(even){background:'+palette.card+'}.ipm-excel tbody tr:hover{background:'+palette.note+'}' +
    '.ipm-excel .ipm-row-num{background:'+palette.column+';color:'+palette.subtle+'}' +
    '.ipm-excel input:focus,.ipm-excel select:focus,.ipm-excel textarea:focus{border-color:'+palette.accent+';box-shadow:0 0 0 2px '+palette.border+'}' +
    '.ipm-excel input[type="file"]::file-selector-button,.ipm-btn-secondary{background:'+palette.column+';color:'+palette.ink+';border-color:'+palette.control+'}' +
    '.ipm-next-link{background:'+palette.button+'}' +
    'input,textarea,select,output{border-color:'+palette.control+'}a{color:'+palette.accent+'}' +
    'button{background:'+palette.button+'}:focus-visible{outline-color:'+palette.focus+'}' : '';
  const brandHeader = (logo_url || brand_name)
    ? '<div class="ipm-host-brand">' +
      (logo_url ? '<img class="ipm-host-logo" src="' + escape(logo_url) + '" alt="' + escape(brand_name ?? '') + '">' : '') +
      (brand_name ? '<span>' + escape(brand_name) + '</span>' : '') + '</div>'
    : '';
  const brandFooter = brand_name ? escape(brand_name) + ' · ' : '';
  const skins=themeSheets(theme,k=>{
    const pal=k===(theme??'default') ? palette : palettes.get(k);
    return colors(pal)+(pal?'main{--db:'+pal.button+';--db-soft:'+pal.card+';--db-rule:'+pal.border+'}':'');
  });
  return {lang, text, label, markup, placeholder, fieldLabel, skins, menu:menu+themeControls(markup,theme), script:'<script>'+languageScript+'</script>',
    brandHeader, brandFooter, palette, theme,
    titleText:value=>translations?.title?.[lang] ?? value,
    title:value=>translated(translations?.title,value), purpose:value=>translated(translations?.purpose,value),
    css: brandCss + (layoutStyles ?? '') + radiusCss + densityCss,
    mainAttributes: layoutStyles ? ' class="layout-'+layout+'"' : '',
    grid: layout === 'grid'};
}

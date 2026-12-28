import {glassCss} from './glass.mjs';
import {dashboardTheme} from './dashboard-themes.mjs';

const choices=[
  ['default','清新绿','Green','#27624c','#e8f2ed','#fff','#183632'],
  ['blue','商务蓝','Blue','#245699','#e5f0ff','#fff','#172e4b'],
  ['mono','极简灰','Mono','#44464e','#ededf0','#fff','#222328'],
  ['glass','玻璃拟态','Glass','#375fd3','linear-gradient(125deg,#ffe4ce,#d6dfff,#a5ebe8)','#ffffff70','#19253b'],
  ['dark','暗色科技','Dark','#64e6ff','#091526','#172d46','#e9f6ff'],
  ['neo','柔和新拟态','Neo','#674ed7','#e7eaf4','#e7eaf4','#302950'],
  ['editorial','杂志排版','Editorial','#b52d1c','#f6f1e8','#faf6ef','#231f1a']
];

export function themeControls(m,theme='default'){
  if(!choices.some(([key])=>key===theme))theme="default";
  const buttons=choices.map(([key,zh,en,accent,base,surface,ink])=>
    `<button type="button" data-choice="${key}" aria-pressed="${key===theme}" style="--ac:${accent};--base:${base};--tile:${surface};--ink:${ink}">
      <i aria-hidden="true"><b></b><b></b><b></b></i>${m(zh,en)}</button>`).join('');
  return `<aside id="ipm-themes" hidden data-original="${theme}">
    <button type="button" id="ipm-toggle" aria-expanded="false" aria-controls="ipm-options">
      <i aria-hidden="true"></i>${m('主题','Theme')}</button>
    <section id="ipm-options" hidden aria-labelledby="ipm-picker-title">
      <div class="picker-top"><strong id="ipm-picker-title">${m('主题预览','Preview themes')}</strong>
      <button type="button" id="ipm-cancel">${m('取消','Cancel')}</button></div>
      <div class="picker-grid">${buttons}
      <div class="picker-state" role="status"></div></div>
      <div class="picker-actions"><button type="button" id="ipm-apply">${m('仅此页使用','This page')}</button>
      <button type="button" id="ipm-save">${m('设为默认','Set default')}</button></div>
      <button type="button" id="ipm-reset">${m('清除默认，跟随页面设置','Reset to page settings')}</button>
    </section>
  </aside>`;
}

// Serialized into the CSP-hashed static language script. No page data is interpolated.
function installThemes(){
  const dock=document.getElementById('ipm-themes');
  if(!dock)return;
  document.body.append(dock);
  const get=id=>document.getElementById('ipm-'+id);
  const toggle=get('toggle'),panel=get('options'),status=panel.querySelector('[role=status]');
  const buttons=[...panel.querySelectorAll('[data-choice]')];
  const sheets=new Map([...document.querySelectorAll('style[data-ipm-skin]')].map(s=>[s.dataset.ipmSkin,s]));
  const pref='ipm.theme.v1',pageKey=pref+':'+location.pathname.replace(/^(\/[wp]\/[^/]+).*/,'$1');
  const read=key=>{try{return (key===pref?localStorage:sessionStorage).getItem(key)}catch{return null}};
  const saved=()=>[read(pageKey),read(pref),dock.dataset.original,'default'].find(k=>sheets.has(k));
  const label=(zh,en)=>document.documentElement.lang==='en'?en:zh;
  let current=saved(),draft=current;
  function preview(key){
    if(!sheets.has(key))return;
    draft=key;
    for(const [id,s] of sheets)s.media=id===key?'all':'not all';
    document.documentElement.dataset.ipmTheme=key;
    const def=read(pref);
    for(const button of buttons){
      button.setAttribute('aria-pressed',String(button.dataset.choice===key));
    }
    const name=buttons.find(b=>b.dataset.choice===def)?.textContent.trim();
    status.textContent=name?label('本站默认 · ','Site default · ')+name:label('默认跟随页面 · 选择即可预览','Page default · Select to preview');
  }
  function close(restore=true){
    if(restore)preview(current);
    panel.hidden=true;
    toggle.setAttribute('aria-expanded','false');
    toggle.focus({preventScroll:true});
  }
  toggle.onclick=()=>{
    if(!panel.hidden)return close();
    panel.hidden=false;
    toggle.setAttribute('aria-expanded','true');
    preview(current);
    panel.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  };
  for(const button of buttons)button.onclick=()=>preview(button.dataset.choice);
  get('cancel').onclick=()=>close();
  get('apply').onclick=()=>{
    current=draft;
    try{sessionStorage.setItem(pageKey,current)}catch{}
    close(false);
  };
  function persist(reset){
    try{
      if(reset)localStorage.removeItem(pref);
      else localStorage.setItem(pref,draft);
      sessionStorage.removeItem(pageKey);
    }catch{
      status.textContent=label('浏览器禁止保存，请使用「仅此页使用」','Storage unavailable. Use This page.');
      return;
    }
    current=saved();preview(current);close(false);
  }
  get('save').onclick=()=>persist(false);
  get('reset').onclick=()=>persist(true);
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!panel.hidden)close()});
  document.addEventListener('pointerdown',ev=>{
    if(!panel.hidden&&!dock.contains(ev.target))close();
  });
  get('language')?.addEventListener('change',()=>preview(draft));
  window.addEventListener('storage',ev=>{
    if(ev.key===pref||ev.key===null){current=saved();if(panel.hidden)preview(current)}
  });
  window.addEventListener('pageshow',ev=>{if(ev.persisted){current=saved();preview(current);close(false)}});
  preview(current);
  dock.hidden=false;
}
export const pickerScript=';('+installThemes.toString().replaceAll('\r\n','\n')+')();';

const pickerCss=`
html{scroll-padding-bottom:90px}
body:has(#ipm-themes:not([hidden])){padding-bottom:calc(78px + env(safe-area-inset-bottom))}
#ipm-themes{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483600;color:#1e2a37;font:14px/1.45 "Segoe UI","Microsoft YaHei",sans-serif;--key:#204e46}
#ipm-themes [hidden]{display:none!important}
#ipm-themes button{background:transparent;color:inherit;font:inherit;font-weight:600;border:0;padding:0 10px;min-height:42px;border-radius:12px;cursor:pointer;touch-action:manipulation}
#ipm-themes button:focus-visible{outline:3px solid #2486ce;outline-offset:2px}
#ipm-themes #ipm-toggle{display:flex;align-items:center;gap:9px;font-weight:650;min-height:44px;padding:0 16px;background:#fff;border:1px solid #ccd7df;border-radius:24px;box-shadow:0 4px 18px #10213425}
#ipm-toggle i{width:19px;height:19px;border:3px solid white;outline:1px solid #d3dce1;border-radius:50%;background:conic-gradient(#5f6ee4,#38bca2,#ffbe55,#fd857e,#5f6ee4)}
#ipm-options{position:absolute;right:0;bottom:54px;width:min(362px,calc(100vw - 28px));max-height:calc(100vh - 88px);max-height:calc(100dvh - 88px - env(safe-area-inset-bottom));overflow:auto;overscroll-behavior:contain;background:#fff;border:1px solid #d5dee5;box-shadow:0 18px 65px #18283b38;border-radius:22px;padding:12px 16px 6px;margin:0}
.picker-top,.picker-actions{display:flex;align-items:center;gap:10px;justify-content:space-between}
.picker-top{margin-bottom:8px}.picker-top strong{font-size:17px}
.picker-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#ipm-themes [data-choice]{position:relative;padding:4px 4px 6px;border:1px solid #dce3e9;font-size:13px;background:#fff}
#ipm-themes [data-choice]:hover{background:#f2f6f7}
#ipm-themes [aria-pressed=true]{border-color:var(--key);box-shadow:0 0 0 1px var(--key);background:#eef6f4}
#ipm-themes [aria-pressed=true]:after{content:"✓";position:absolute;right:3px;top:3px;width:19px;line-height:19px;color:white;background:var(--key);border-radius:50%}
.picker-grid i{display:block;background:var(--base);height:54px;border-radius:8px;padding:8px 12%;margin-bottom:5px}
.picker-grid b{display:block;height:5px;background:var(--ink);width:60%;border-radius:4px}
.picker-grid b+b{height:15px;margin:4px 0;width:100%;background:var(--tile);border:1px solid #fff7;box-shadow:1px 2px 3px #1020301c}
.picker-grid b:last-child{width:42%;height:8px;background:var(--ac);border:0}
.picker-grid [data-choice=neo] b+b{box-shadow:3px 3px 4px #acb5d0,-3px -3px 5px white}
.picker-grid [data-choice=editorial] b{border-radius:0;margin-inline:auto}
.picker-grid [data-choice=glass] b:last-child{background:linear-gradient(90deg,#f6b057,#0bc1e1,#6549cd)}
.picker-state{grid-column:span 2;align-self:center;text-align:center;padding:5px;color:#516276;font-size:13px}
.picker-actions{margin-top:12px}.picker-actions button{flex:1;background:#edf1f5!important}
#ipm-themes #ipm-save{background:var(--key)!important;color:white}
#ipm-themes #ipm-reset{width:100%;color:#4c6170;font-size:13px}
@media print{#ipm-themes{display:none!important}}
`;

const extras={
  dark:`
    main{background:#101c30;border-color:#2c455f;box-shadow:0 18px 50px #02071144}
    main :is(a,.product-price,.product-total strong){color:var(--accent)}
    main :is(.product-purpose,.product-description,.record-label,.ipm-cell-ro,.ipm-summary td,.ipm-row-num){color:#bfd0e2}
    main :is(.product-option,.product-tabs button,.product-step button,.product-back,.ipm-btn-secondary,.ipm-next-link,.ipm-cell-ro,.ipm-summary td,.ipm-excel,.ipm-row-num,.record-list tbody tr,.ipm-excel tbody tr:nth-child(even)){background:#14273e;color:#e7f5ff;border-color:#395470}
    main .ipm-excel :is(th,td),main .ipm-multiselect{border-color:#354963}
    main .ipm-excel thead th,main .ipm-excel tbody tr:hover,main .product-option:has(:checked){background:#214666;color:#fff}
    main :is(.ipm-cell-hl,.ipm-row-hl td){color:#442500}
    main .ipm-excel :is(input,select,textarea){background:#0f1f34;color:#f4fbff}
    main .product-step button,main .product-tabs button{color:#a8eaff}
    #ipm-themes #ipm-toggle{background:#122c45;border-color:#427a96;color:#aaf6ff}
  `,
  glass:`
    main :is(input,select,textarea,output,.product-option,.ipm-excel,.record-list tbody tr){background:#ffffff90;border-color:#aabed6;border-radius:12px;color:#182c49}
    main :is(input,select,textarea,output){box-shadow:inset 1px 2px 5px #3b577217}
    main :is(button,.ipm-next-link){background:linear-gradient(130deg,#4450c4,#1262ad);color:white;border:1px solid #ffffffb0;border-radius:15px;box-shadow:0 5px 13px #34579a32,inset 0 1px 2px #fff6}
    main :is(.product-step button,.product-tabs button,.product-back,.ipm-btn-secondary){background:#ffffffad;color:#213964}
    main a,main .product-price{color:#244e99}
    main .product-option:has(:checked){background:#e1edff;border-color:#365eca}
    main .ipm-excel thead th{background:#32579a}
    main :is(.receipt,.note){background:#ffffff88;border-color:#506fce}
    #ipm-themes #ipm-toggle{backdrop-filter:blur(16px);background:#ffffffcb;border-color:white}
  `,
  neo:`
    main :is(input,select,textarea,output,.product-option:has(:checked)){background:var(--surface);border-color:transparent;box-shadow:var(--press);border-radius:14px}
    main .product-option,main .ipm-next-link,main .product-step button,main .product-tabs button{background:var(--surface);color:#5035b8;border:none;border-radius:16px;box-shadow:4px 4px 8px #a5afcc80,-4px -4px 8px #fff}
    main :is(.buttons,.product-options,nav){gap:14px;flex-wrap:wrap}
    main :is(.buttons button:first-child,.product-actions button:first-child){background:linear-gradient(135deg,#785ce7,#5843c4);color:white}
    main :is(.record-list tbody tr,.ipm-excel){background:var(--surface)}
    main .ipm-excel thead th{background:#5848a9}
    main a,main .product-price{color:#5035b8}
    #ipm-themes #ipm-toggle{background:#e7eaf4;color:#4839a4;box-shadow:5px 7px 12px #99a5c690,-5px -5px 11px #fff}
  `,
  editorial:`
    main :is(input,select,textarea,output,.product-option,.ipm-next-link,.receipt,.ipm-excel){border-radius:0;background:#fffcf5;border-color:#94856f}
    main :is(.ipm-next-link,.ipm-excel thead th){background:#231f1a;color:white}
    main :is(.product-price,.product-total strong,a){color:#a92d20}
    main :is(h1,h2,.product-price,legend){font-family:var(--serif)}
    main .product-option:has(:checked){background:#f3ddcb;color:#9d2717}
    main .product-tabs button,main .product-step button{color:#fff;background:#231f1a}
    #ipm-themes #ipm-toggle{background:#231f1a;color:white;border-radius:0}
  `
};

export function themeSheets(initial,colors){
  const active=choices.some(([key])=>key===initial)?initial:'default';
  return '<style>'+pickerCss+'</style>'+choices.map(([k])=>{
    const variant=k==='glass'?glassCss:dashboardTheme(k);
    return '<style data-ipm-skin="'+k+'" media="'+(active===k?'all':'not all')+'">'+
      colors(k)+(k==='mono'?'main{'+Array.from({length:12},(_,i)=>'--slice-'+i+':hsl(0 0% '+(20+i*5)+'%);').join('')+'}':'')+variant+(extras[k]??'')+'</style>';
  }).join('');
}

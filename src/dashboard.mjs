import { dashboardTheme } from './dashboard-themes.mjs';
import {glassCss,glassPaint} from './glass.mjs';
import {escape as e} from './appearance.mjs';

const kinds = new Set(['hero','metrics','chart','section','cards','link']);
export const dashboardKind = b => kinds.has(b?.kind);
const link = (c,m) => '<a class="db-link" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" href="'+e(c.url)+'">'+(c.label?e(c.label):m('阅读原文','Read more'))+' ↗</a>';
const num = n => String(Number(n.toPrecision(12)));
const pad = i => String(i+1).padStart(2,'0');

export function dashboardHeader(spec,p) {
  const eye = spec.blocks[0].eyebrow;
  return p.brandHeader+'<header class="db-hero"><div>'+(eye?'<b>'+e(eye)+'</b>':'')+
    '<h1>'+p.title(spec.title)+'</h1><p>'+p.purpose(spec.purpose)+'</p></div>'+
    `<svg viewBox="0 0 480 200" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <circle fill="#ffe4a0" cx="315" cy="82" r="48"/>
    <path fill="#99d9b6" d="M0 200Q95 177 154 105T284 97Q357 163 480 45V200Z"/>
    <path fill="#45ae90" d="M0 200Q175 92 286 142T480 105V200Z"/>
    <path fill="#176c5e" d="M113 200Q230 181 345 117T480 89V200Z"/>
    <path fill="#0c4b43" d="M225 200Q365 118 480 155V200Z"/>
    <g stroke="#e2f8e9" fill="none" stroke-width="2.4" stroke-linecap="round">
    <path d="M110 65q10 -2 16 6q3 -11 14 -13M165 40q8 -2 13 5q3 -9 11 -10"/>
    <path d="M387 160v-52m-14 26 14 -26 14 26m-34 12 20 -31 20 31M428 160V90m-17 31 17 -31 17 31m-20 -17 -20 32m25 -32 22 32"/>
    </g></svg></header>`;
}

function axes(items,type,theme,i) {
  const glass=theme==='glass';
  const paint=glass?'url(#ipm-spectrum-'+i+')':'var(--db)';
  const column=glass?'url(#ipm-column-'+i+')':'var(--db)';
  const values=items.map(v=>v.value);
  const lo=Math.min(0,...values), hi=Math.max(0,...values);
  const y=v=>132-104*((v-lo)/(hi-lo || 1));
  const step=324/(type==='bar'?items.length:Math.max(1,items.length-1));
  const x=i=>items.length===1?180:18+step*(type==='bar'?i+.5:i);
  const line=type==='line';
  const marks=items.map(({value,label,simulated},i)=>{
    const cy=y(value), cx=x(i), base=y(0);
    const title='<title>'+e(label)+' · '+value+'</title>';
    const mark=line?
      '<circle cx="'+cx+'" cy="'+cy+'" r="'+(items.length>25?2:4)+'" stroke="var(--db)" stroke-width="2" fill="'+(simulated?'white':'var(--db)')+'">'+title+'</circle>':
      '<rect fill="'+column+'" x="'+(cx-step*.32)+'" width="'+(step*.64)+'" y="'+Math.min(cy,base)+'" height="'+Math.abs(cy-base)+'" rx="2" opacity="'+(simulated ? .45 : 1)+'">'+title+'</rect>';
    const valueLabel=items.length<=8 && String(value).length<=5 ? '<text y="'+(cy-11)+'" x="'+cx+'">'+value+'</text>':'';
    const compact=items.length<=8 && [...label].length<=5 && !(/[^ -~]/.test(label) && [...label].length>(items.length<=5?5:3));
    const tick=compact ? '<text class="db-tick" x="'+cx+'" y="154">'+e(label)+'</text>':(i===0||i===items.length-1?'<text class="db-tick" x="'+cx+'" y="154">#'+(i+1)+'</text>':'');
    return mark+valueLabel+tick;
  });
  const coords=values.map((v,i)=>x(i)+','+y(v)).join(' ');
  return '<svg aria-hidden="true" class="db-axis" viewBox="-10 0 380 165">'+
    (glass?glassPaint(i):'')+
    [28,54,80,106,132].map(v=>'<path stroke="#e3ebe7" d="M10 '+v+'H350"/>').join('')+
    '<path stroke="#aec1ba" d="M10 '+y(0)+'H350"/>'+
    (line?'<polygon fill="'+paint+'" opacity=".07" points="'+x(0)+','+y(0)+' '+coords+' '+x(items.length-1)+','+y(0)+'"/><polyline fill="none" stroke="'+paint+'" stroke-linejoin="round" stroke-width="2.5" points="'+coords+'"/>':'')+
    marks.join('')+'</svg>';
}

function distribution(b,m,theme) {
  const total=b.items.reduce((sum,p)=>sum+p.value,0);
  const ring=b.type==='donut';
  const colors=['var(--db)','#e9ae50','#598dd0','#cf7260','#8076bf','#5bb2ae','#bd708f','#709348','#9c683b','#405986','#bea94a','#74bd8d'];
  let offset=0;
  const slices=b.items.map(({value,label,simulated},i)=>{
    const pct=value/total*100;
    const color=theme==='mono'?'hsl(0 0% '+(20+i*60/b.items.length)+'%)':colors[i];
    const seg='<circle cx="80" cy="80" r="'+(ring?60:36)+'" fill="none" stroke="'+color+'" stroke-width="'+(ring?24:72)+'" pathLength="100" stroke-dasharray="'+pct+' '+(100-pct)+'" stroke-dashoffset="-'+offset+'"/>';
    offset+=pct;
    const legend='<li><i style="background:'+color+'"></i><span>'+e(label)+(simulated?m('（模拟）',' (sample)'):'')+'</span><strong>'+value+' '+e(b.unit??'')+' · '+Number(pct.toFixed(1))+'%</strong></li>';
    return {seg,legend};
  });
  const center=ring && num(total).length<=8?'<div class="db-total"><strong>'+num(total)+'</strong><small>'+m('合计','Total')+'</small></div>':'';
  return '<div class="db-dist"><div class="db-wheel"><svg viewBox="0 0 160 160" aria-hidden="true"><g transform="rotate(-90 80 80)">'+slices.map(s=>s.seg).join('')+'</g></svg>'+center+'</div><ul>'+slices.map(s=>s.legend).join('')+'</ul></div>';
}

function chart(b,{markup:m,theme},i) {
  const radial=['pie','donut'].includes(b.type);
  const summary=radial?distribution(b,m,theme):axes(b.items,b.type,theme,i);
  const data=radial?'':'<details><summary>'+m('查看数据','View data')+'</summary><ul>'+b.items.map(p=>
    '<li><span>'+e(p.label)+(p.simulated?m('（模拟）',' (sample)'):'')+'</span><strong>'+p.value+'</strong></li>').join('')+'</ul></details>';
  const simulated=b.items.some(p=>p.simulated);
  const hint=simulated&&!radial?(b.type==='line'?m('空心点为模拟数据','Hollow points are simulated'):m('浅色柱为模拟数据','Light bars are simulated')):'';
  return '<article class="db-panel"><h2>'+e(b.title)+(b.unit?'<small>'+e(b.unit)+'</small>':'')+'</h2>'+summary+
    (hint||b.note?'<p>'+[hint,e(b.note??'')].filter(Boolean).join(' · ')+'</p>':'')+
    (b.source?'<small>'+m('来源 · ','Source · ')+e(b.source)+'</small>':'')+data+'</article>';
}

export function dashboardBlock(blocks,i,p) {
  const b=blocks[i];
  switch(b.kind){
    case 'hero':return '';
    case 'section':return '<h2 class="db-heading">'+e(b.title)+(b.subtitle?'<small>'+e(b.subtitle)+'</small>':'')+'</h2>';
    case 'link':return '<div>'+link(b,p.markup)+'</div>';
    case 'metrics':return '<dl class="db-metrics">'+b.items.map(c=>'<div><dt>'+e(c.label)+'</dt><dd>'+e(c.value)+' <small>'+e(c.unit??'')+'</small></dd></div>').join('')+'</dl>';
    case 'chart':return (blocks[i-1]?.kind==='chart'?'':'<div class="db-charts">')+chart(b,p,i)+(blocks[i+1]?.kind==='chart'?'':'</div>');
    case 'cards':{
      const start=blocks.slice(0,i).reduce((n,c)=>n+(c.kind==='cards'?c.items.length:0),0);
      return '<div class="db-cards">'+b.items.map((c,j)=>'<article class="db-panel"><small><b>'+pad(start+j)+'</b>'+e(c.source??'')+'</small><h3>'+e(c.title)+'</h3><p>'+e(c.summary)+'</p>'+(c.url?link(c,p.markup):'')+'</article>').join('')+'</div>';
    }
  }
}

export function dashboardStyles({palette,theme}) {
  return `
main{--db:${palette?.button??'#116554'};--db-soft:${palette?.card??'#eff7f3'};--db-rule:${palette?.border??'#dbe7e1'}}
main:has(.db-hero){padding:clamp(.8rem,3vw,2rem);max-width:68rem;margin:1rem auto}
.db-hero{position:relative;overflow:hidden;isolation:isolate;background:linear-gradient(115deg,#112f31,var(--db));color:white;border:0;border-radius:16px;padding:clamp(22px,4vw,40px)}
.db-hero svg{position:absolute;right:0;bottom:0;width:66%;height:100%;z-index:-1}
.db-hero b{font-size:.82rem;letter-spacing:.13em;color:#cff3e3;white-space:pre-wrap}
.db-hero h1{font-size:clamp(2rem,5vw,3rem);letter-spacing:.05em;margin:10px 0}
.db-hero p{font-size:.94rem;color:white;margin:0}
.db-hero div{max-width:65%;overflow-wrap:anywhere;text-shadow:0 1px 4px #163b39}
.db-metrics,.db-charts,.db-cards{display:grid;gap:16px;margin:16px 0;overflow-wrap:anywhere}
.db-metrics{grid-template-columns:repeat(auto-fit,minmax(min(100%,10rem),1fr))}
.db-metrics div{display:flex;align-items:baseline;justify-content:space-between;gap:.3rem;background:var(--db-soft);border-radius:12px;padding:14px 22px}
.db-metrics dd{font-size:1.9rem;line-height:1.25;color:var(--db);font-variant-numeric:tabular-nums}
.db-cards,.db-charts{grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr))}
.db-panel{border:1px solid var(--db-rule);border-radius:15px;padding:clamp(15px,2.2vw,24px);min-width:0;display:flex;flex-direction:column;align-items:stretch}
.db-panel h2,.db-heading{display:flex;align-items:center;gap:.5rem;justify-content:space-between}
.db-panel h2 small,.db-heading small{font-weight:400;font-size:.8rem}
.db-heading{margin:1.9rem 0 .85rem;border-left:4px solid var(--db);padding-left:.7rem;font-size:1.25rem}
.db-panel h3{font-size:1.13rem;line-height:1.45;margin:.75rem 0 .4rem}
.db-panel p{margin:.2rem 0 .9rem;color:#50635e;line-height:1.75;font-size:.95rem}
.db-panel small b{display:inline-block;background:var(--db-soft);color:var(--db);padding:3px 9px;margin-right:10px;border-radius:6px}
.db-link{color:var(--db);text-underline-offset:.28rem;font-weight:650;font-size:.92rem;margin-top:auto;padding:.6rem 0;align-self:flex-start;overflow-wrap:anywhere}
.db-axis{fill:var(--db);width:100%;max-height:255px;align-self:center}
.db-panel svg text{text-anchor:middle;fill:currentColor}
.db-axis text{font-size:12px;font-weight:650}
.db-axis .db-tick{font-weight:400;font-size:11px}
.db-charts p,.db-panel details{font-size:.79rem}
.db-panel summary{cursor:pointer;color:var(--db)}
.db-dist{display:flex;align-items:center;flex-wrap:wrap;gap:1rem;margin:auto 0}
.db-wheel{width:43%;max-width:210px;min-width:120px;margin:auto}
.db-wheel{position:relative}.db-wheel svg{display:block;width:100%}
.db-total{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.2}
.db-total strong{font-size:1.15rem}.db-total small{font-size:.78rem}
.db-panel ul{list-style:none;padding:0;margin:0;flex:1 1 145px;font-size:.9rem}
.db-panel li{display:flex;align-items:center;gap:.45rem;flex-wrap:wrap;border-bottom:1px solid var(--db-rule);padding:.6rem 0}
.db-panel li i{height:.75rem;width:.75rem;border-radius:50%}
.db-panel li strong{margin-left:auto;font-variant-numeric:tabular-nums}
@media(max-width:620px){
main:has(.db-hero){margin:0}
.db-metrics,.db-cards,.db-charts{gap:10px;margin:12px 0}
.db-metrics{grid-template-columns:repeat(auto-fit,minmax(min(100%,5.3rem),1fr))}
.db-metrics div{flex-direction:column;align-items:center;padding:12px 4px;text-align:center}
.db-metrics dt{font-size:.8rem}.db-metrics dd{font-size:1.55rem}
.db-hero svg{width:65%;right:-12%}.db-hero div{max-width:80%}
.db-hero p{font-size:.8rem}.db-wheel{width:39%}.db-panel h2{font-size:1rem}
.db-panel li{font-size:.81rem}.db-axis text{font-size:14px}.db-axis .db-tick{font-size:12px}
 }`+(theme==='glass'?glassCss:dashboardTheme(theme));
}

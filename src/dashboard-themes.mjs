// Shared page themes with additional dashboard rules. All controls remain native.
const base = `
*{box-sizing:border-box}
main{--db:var(--accent);--db-rule:var(--rule);color:var(--ink);font-variant-numeric:tabular-nums}
main.layout-wide{max-width:72rem}
body{padding:clamp(12px,3vw,42px) 0}
main,main:has(.db-hero){margin:auto;width:95%;padding:clamp(16px,3vw,38px)}
header:not(.db-hero){display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px}
header:not(.db-hero) p{font-size:13px;margin:0}
main :is(dt,small,.db-panel p,header:not(.db-hero) p,.ipm-brand){color:var(--muted)}
.db-metrics{margin:24px 0;gap:16px}
.db-metrics div{display:block;padding:18px;min-width:0}
.db-metrics dd{color:var(--ink);font-size:clamp(26px,3vw,40px);letter-spacing:-.035em;margin:6px 0 0}
.db-metrics dd small{font-weight:500;letter-spacing:0}
.db-panel{padding:clamp(14px,2vw,24px)}
.db-panel h2,section h2{font-size:1.04rem}
.db-panel p{margin:12px 0;font-size:.88rem}
.db-axis path{stroke:var(--rule)}
.db-axis circle:not([fill="white"]){fill:var(--surface);stroke-width:2.6}
.db-axis text{fill:var(--ink)}
.db-panel details{margin-top:auto}
main .db-panel summary,main .db-link,main button,main .ipm-language select{
 display:inline-flex;align-items:center;gap:12px;list-style:none;cursor:pointer;width:fit-content;max-width:100%;
 padding:9px 17px;min-height:44px;line-height:1.45;font-family:inherit;font-size:14px;font-weight:600;
 text-decoration:none;transition:transform .16s,box-shadow .16s,background-color .16s}
.db-panel summary::-webkit-details-marker{display:none}
.db-panel summary:after{content:"";width:7px;height:7px;border-right:2px solid;border-bottom:2px solid;transform:translateY(-2px) rotate(45deg)}
.db-panel details[open] summary:after{transform:translateY(2px) rotate(225deg)}
.db-panel details[open] ul{margin-top:12px}
main :is(summary,.db-link,button,select):active{transform:translateY(2px)}
main :focus-visible{outline:3px solid var(--accent);outline-offset:3px}
main section:has(>.scroll),main section:has(>dl){padding:clamp(14px,2vw,24px)}
main section>.scroll :is(th,td){padding:11px 14px;white-space:nowrap;border-color:var(--rule);color:var(--ink)}
main section>.scroll th{background:var(--soft)}
main dl:not(.db-metrics) div,main .db-panel small b,main .note{background:var(--soft);color:var(--ink)}
main .note{border-color:var(--accent)}
@media(max-width:680px){
 .db-metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
 .db-metrics div:first-child:nth-last-child(odd){grid-column:1/-1}
 .db-metrics div{padding:14px}.db-metrics dd{font-size:26px}
 .db-metrics div:first-child dd{font-size:36px}
 main .db-axis text{font-size:13px}
}
@media(prefers-reduced-motion:reduce){main :is(summary,.db-link,button,select){transition:none}}
`;

const dark = `
:root{background:#080e1b;color-scheme:dark}
body{background:radial-gradient(ellipse at 12% 0,#12355288,transparent 48%),linear-gradient(#4e93bd0b 1px,transparent 1px),linear-gradient(90deg,#4e93bd0b 1px,transparent 1px);background-size:auto,34px 34px,34px 34px}
main{--accent:#54e4fc;--ink:#eaf6ff;--muted:#abc0d8;--surface:#111e32;--soft:#172942;--rule:#2b415e;background:transparent;border:0}
header:not(.db-hero){border-color:#3c6583;padding-bottom:22px}
header:not(.db-hero) h1{display:flex;align-items:center;letter-spacing:.06em;font-size:clamp(21px,3vw,32px)}
header:not(.db-hero) h1:before{content:"";height:25px;width:7px;transform:skew(-18deg);background:#49edff;box-shadow:10px 0 #35a6fc,20px 0 #685cfe,0 0 14px #46f5ff66;margin:0 34px 0 4px;flex:none}
.db-panel,.db-metrics div,main section:has(>.scroll),main section:has(>dl){background:linear-gradient(130deg,#172942ee,#0e182bef);border:1px solid #2a4560;border-radius:13px;box-shadow:inset 0 1px #ffffff10,0 10px 30px #02071038}
.db-metrics div{border-top:2px solid #537393}
.db-metrics div:first-child{background:linear-gradient(120deg,#10394b,#122239);border-color:#2d9db5}
.db-metrics dd{font-family:Consolas,monospace;color:#f4faff;line-height:1.28}
.db-metrics div:first-child dd{color:#68f4ff;text-shadow:0 0 18px #05ddff70}
.db-axis rect{fill:#48dfef;rx:3px;filter:drop-shadow(0 2px 6px #00caff42)}
.db-axis rect:nth-of-type(even){fill:#499fff}
.db-axis polyline{stroke:#80fac8;filter:drop-shadow(0 2px 4px #35ffd588)}
.db-axis circle{stroke:#80fac8}.db-axis polygon{fill:#42edc1;opacity:.14}
main .db-panel summary,main .db-link,main button,main .ipm-language select{background:linear-gradient(#14415b,#102941);border:1px solid #367d9c;border-radius:8px;box-shadow:inset 0 1px #60f9ff33,0 2px 10px #0002;color:#91f6ff}
main .db-panel :is(summary:hover,details[open] summary),main :is(.db-link,button,select):hover{background:#165875;color:white;box-shadow:0 0 16px #00deff30}
main :is(input,select,textarea,output,option){color:#effaff;background:#102039;border-color:#3a6281}
main .receipt{background:#10394b;color:white}
`;

const neo = `
:root{background:#e7eaf4}
main{--surface:#e7eaf4;--soft:#dce2f0;--accent:#5c4adc;--ink:#272d50;--muted:#525e7b;--rule:#cbd2e4;
 --lift:8px 9px 17px #acb5d08a,-7px -7px 16px #ffffffed,inset 1px 1px 1px #fff9;
 --press:inset 3px 4px 8px #aab4d280,inset -4px -4px 8px #ffffffee;
 background:var(--surface);border:none}
header:not(.db-hero){border:0;padding-bottom:10px}
header:not(.db-hero) h1{font-size:clamp(21px,3vw,30px);display:flex;gap:18px;align-items:center}
header:not(.db-hero) h1:before{content:"";width:33px;height:33px;border-radius:50%;border:6px solid var(--surface);background:radial-gradient(circle at 35% 25%,#f3eeff,#a495ff 26%,#5b42ea 68%,#352287);box-shadow:var(--lift);flex:none}
.db-panel,.db-metrics div,main section:has(>.scroll),main section:has(>dl){background:var(--surface);border:none;box-shadow:var(--lift);border-radius:24px}
.db-metrics,.db-charts,.db-cards{gap:24px;margin:26px 0}
.db-metrics div{text-align:center;padding:20px 10px}
.db-metrics dd{font-family:"Segoe UI",sans-serif;font-size:clamp(26px,3vw,37px);font-weight:700}
.db-metrics div:first-child{background:linear-gradient(140deg,#9684fb,#644ddd 70%,#5440c5);box-shadow:inset 2px 2px 4px #fff6,7px 9px 17px #7970c96b,-7px -7px 16px #fff}
main .db-metrics div:first-child :is(dt,dd,small){color:white}
.db-axis{box-shadow:var(--press);border-radius:16px;padding:10px;margin:7px 0}
.db-axis rect{rx:10px;fill:#8370f3;filter:drop-shadow(3px 4px 3px #62669c55)}
.db-axis rect:nth-of-type(even){fill:#4bbfba}
.db-axis polygon{opacity:.13}.db-axis polyline{stroke-width:3.2;filter:drop-shadow(1px 4px 3px #6751cc55)}
main .db-panel summary,main .db-link,main button,main .ipm-language select{border:none;box-shadow:5px 6px 10px #a5afcc99,-4px -4px 10px white,inset 1px 1px 2px #fff;color:#5140bf;background:var(--surface);border-radius:28px;padding:11px 20px}
main .db-panel :is(summary:hover,details[open] summary),main :is(.db-link,button,select):hover{box-shadow:var(--press);color:#3e29aa}
main section>.scroll,main dl:not(.db-metrics) div,main .note{border-radius:16px;box-shadow:var(--press);padding:14px;background:var(--surface)}
@media(max-width:680px){.db-metrics,.db-charts,.db-cards{gap:16px}.db-axis{padding:4px}}
`;

const editorial = `
:root{background:#f6f1e8}
main{--surface:#fffaf1;--ink:#231f1a;--accent:#b52d1c;--muted:#61594c;--rule:#c9bfae;--soft:#ece5d8;--serif:Georgia,"Songti SC","SimSun",serif;background:none;border:0;border-radius:0}
header:not(.db-hero){border-top:7px solid var(--ink);border-bottom:1px solid var(--ink);text-align:center;display:block;padding:22px 0 15px}
header:not(.db-hero) h1{font:900 clamp(23px,5vw,56px)/1.25 var(--serif);letter-spacing:.08em}
header:not(.db-hero) p{margin:14px 0 0;color:var(--accent);font-weight:600;letter-spacing:.08em}
.db-metrics{gap:0;border-bottom:3px double var(--ink);padding:20px 0;margin:0 0 24px}
.db-metrics div{background:none;border-radius:0;border-left:1px solid var(--rule);padding:0 6px;text-align:center}
.db-metrics div:first-child{border:none}
.db-metrics dd{font:700 clamp(25px,3.4vw,42px)/1.22 var(--serif)}
.db-metrics div:first-child dd{color:var(--accent)}
.db-panel{border:0;border-top:2px solid var(--ink);background:none;border-radius:0;padding:16px 0 8px}
.db-charts,.db-cards{gap:28px;counter-reset:figure}
.db-panel h2,.db-panel h3,section h2,.db-heading{font:700 22px/1.35 var(--serif)}
.db-panel h2{justify-content:start}
.db-panel h2:before{counter-increment:figure;content:counter(figure,decimal-leading-zero);color:var(--accent);font:italic 700 26px Georgia}
.db-panel h2 small{margin-left:auto}
.db-axis rect{rx:0;fill:#36322c}.db-axis rect:first-of-type{fill:var(--accent)}
.db-axis polygon{opacity:.12}.db-axis polyline{stroke-width:2}
main .db-panel summary,main .db-link,main button,main .ipm-language select{color:var(--surface);background:var(--ink);border:0;border-radius:0}
main .db-panel :is(summary:hover,details[open] summary),main :is(.db-link,button,select):hover{background:var(--accent)}
main section:has(>.scroll),main section:has(>dl){border-top:3px double var(--ink);padding:22px 0 0}
main section>.scroll th{background:var(--ink);color:var(--surface)}
main .note,main dl div{border-radius:0}
@media(max-width:680px){.db-metrics div{padding:9px 0}.db-metrics div:nth-child(even){border-left:none}.db-metrics dd{font-size:28px}.db-metrics div:first-child dd{font-size:44px}}
`;

const styles = new Map([['dark',dark],['neo',neo],['editorial',editorial]]);
export const dashboardTheme = theme => styles.has(theme) ? base + styles.get(theme) : '';

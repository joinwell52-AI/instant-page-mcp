// Optional dashboard skin. Only fixed markup and numeric chart indices enter SVG definitions.
export function glassPaint(i) {
  return `<defs>
    <linearGradient id="ipm-spectrum-${i}">
      <stop stop-color="#ff7059"/><stop offset=".23" stop-color="#ffb421"/>
      <stop offset=".47" stop-color="#16d6a5"/><stop offset=".74" stop-color="#00bdeb"/><stop offset="1" stop-color="#5550e9"/>
    </linearGradient>
    <linearGradient id="ipm-column-${i}" x2="0" y2="1">
      <stop stop-color="#64e9fb"/><stop offset=".48" stop-color="#00b7ec"/><stop offset="1" stop-color="#3564e9"/>
    </linearGradient>
  </defs>`;
}

export const glassCss = `
:root{background:#dce3ed;color:#19253b;font-family:"Segoe UI","Microsoft YaHei",system-ui,sans-serif}
body{isolation:isolate;padding:clamp(16px,4vw,64px) 0;min-height:100vh;background:radial-gradient(ellipse at 15% 0%,#fff6e8,transparent 46%),linear-gradient(125deg,#e2e5ee,#d4dce9 52%,#e9edf4);background-attachment:fixed}
body:before,body:after{content:"";position:fixed;pointer-events:none;z-index:-1;transform:rotate(-33deg);box-shadow:inset 6px 10px 14px #ffffffeb,inset -15px -18px 35px #868fa838,10px 35px 40px #40486b30,0 0 0 2px #ffffff80}
body:before{width:70vw;height:53vw;left:-24vw;top:-20vw;border-radius:42% 58% 65% 35%;background:radial-gradient(ellipse at 56% 90%,#ffcfa7 0%,#f5dfd5 24%,#f7f0ef 50%,#fffcf5)}
body:after{width:59vw;height:71vw;right:-29vw;top:10vh;border-radius:48% 52% 30% 70%;background:radial-gradient(ellipse at 13% 15%,#b9a9fc,#b6ddfa 24%,#99dfda 49%,#deecec 76%)}
main,main.layout-wide,main:has(.db-hero){width:min(94%,1030px);margin:0 auto;padding:clamp(15px,2.3vw,32px);background:linear-gradient(125deg,#ffffff67,#eef0ff35 55%,#ffffff80);backdrop-filter:blur(24px) saturate(115%);border:1px solid #ffffffed;border-radius:34px;box-shadow:inset 1px 1px 2px #fff,inset -2px -3px 6px #67718d3b,0 1px 2px #7c89a477,12px 30px 42px #45546f38,-10px -10px 30px #ffffff85;--db:#2458c0;--db-rule:#ffffffab}
header:not(.db-hero){border:none;padding:6px 6px 10px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
header:not(.db-hero) h1{font-size:clamp(20px,2vw,26px);letter-spacing:.04em;display:flex;align-items:center;gap:12px}
header:not(.db-hero) h1:before{content:"";display:block;flex:none;width:30px;height:30px;border-radius:12px;background:radial-gradient(ellipse at 29% 13%,white,transparent 29%),linear-gradient(150deg,#5646ed,#16c3f8 55%,#b6f5e3);box-shadow:inset 1px 2px 4px white,1px 4px 8px #676da277}
header:not(.db-hero) p{font-size:13px;color:#475268;margin:0}
.db-metrics,.db-charts,.db-cards{gap:16px;margin:16px 0}
.db-metrics:has(>div:nth-child(5):last-child){grid-template-columns:1.5fr 1fr 1fr}
.db-metrics div,.db-panel,section:has(>.scroll),section:has(>dl),section .note{
 background:linear-gradient(142deg,#ffffff85,#f7faff2b 48%,#ffffff66);
 border:1px solid #ffffffb8;border-radius:21px;
 box-shadow:inset 1px 2px 3px #ffffffed,inset -2px -3px 6px #929eb42b,5px 10px 15px #56637e2b,-4px -4px 10px #fff7;
}
.db-metrics div{display:flex;flex-direction:column;align-items:flex-start;gap:2px;justify-content:center;position:relative;padding:17px 22px;overflow:hidden}
.db-metrics dt,.db-panel small,.db-panel p,dt,small{color:#455469}
.db-metrics dd{color:#182438;font-size:clamp(1.55rem,2.7vw,2.1rem);font-weight:700;letter-spacing:-.035em;margin:0}
.db-metrics dd small{letter-spacing:0;font-weight:500}
.db-metrics div:nth-child(n+2):after{content:"";position:absolute;right:16px;top:16px;width:15px;height:15px;border-radius:50%;background:radial-gradient(circle at 30% 20%,#fff,#3ae5d4 38%,#159787);box-shadow:inset 0 -2px 3px #fff8,0 3px 6px #44546d38}
.db-metrics div:nth-child(3):after{filter:hue-rotate(60deg)}
.db-metrics div:nth-child(4):after{filter:hue-rotate(105deg)}
.db-metrics div:nth-child(5):after{filter:hue-rotate(200deg)}
.db-metrics div:first-child{grid-row:span 2;align-items:center;text-align:center;padding:28px 42px;background:radial-gradient(ellipse at 62% 0%,#fff9,transparent 65%),linear-gradient(140deg,#ffffff70,#ffffff27)}
.db-metrics div:first-child dd{font-size:clamp(2rem,5vw,4.1rem);line-height:1.1}
.db-metrics div:first-child dd small{display:block;font-size:15px;margin-top:8px}
.db-metrics div:first-child:before,.db-metrics div:first-child:after{content:"";position:absolute;width:46px;height:68%;top:16%;background:linear-gradient(#ff5472,#ff9347 50%,#ffde36);border-radius:50%;mask:radial-gradient(ellipse closest-side,transparent 74%,black 78%);clip-path:inset(7% 60% 7% 0)}
.db-metrics div:first-child:before{left:6%}.db-metrics div:first-child:after{right:6%;transform:scaleX(-1)}
.db-panel h2,section h2{font-size:1rem;color:#26374c}
.db-axis{--line-paint:var(--gradient-line);--bar-paint:var(--gradient-bar)}.db-axis path{stroke:#9eaec44f}.db-axis circle{stroke:#3288ce;filter:drop-shadow(0 2px 2px #19507f55)}
.db-axis circle:not([fill="white"]){fill:#e2f5ff}.db-axis rect{rx:6px;filter:drop-shadow(0 4px 4px #1f89ce40)}
.db-axis polygon{opacity:.46}.db-axis polyline{stroke-width:3.6}
.db-panel p,.db-panel details{font-size:.84rem}
section:has(>.scroll),section:has(>dl){padding:20px;margin:16px 0}
main table,main th,main td{background:transparent;border:0;border-bottom:1px solid #7387a333;padding:11px 12px;font-variant-numeric:tabular-nums}
main th,main dl:not(.db-metrics) div{background:#ffffff66;color:#344560}main tr:last-child td{border:0}
main .note{color:#35465c;padding:18px}
@media(max-width:750px){
.db-metrics:has(>div:nth-child(5):last-child){grid-template-columns:repeat(2,minmax(0,1fr))}
.db-metrics div:first-child{grid-column:1/-1;grid-row:auto;padding:22px 45px}
.db-metrics div:first-child dd{font-size:44px}
.db-metrics div{padding:13px}.db-metrics div:nth-child(n+2):after{width:11px;height:11px;right:12px}
.db-charts,.db-cards,.db-metrics{gap:12px}
section:has(>.scroll){padding:14px}main th,main td{white-space:nowrap}
body:before{width:105vw;height:98vw}body:after{width:95vw;height:170vw;right:-43vw}
header:not(.db-hero) p{font-size:12px}
}
`;

import os
S=os.path.dirname(os.path.abspath(__file__))
s=open(f'{S}/app.tpl.html').read()
g=open(f'{S}/gps.js').read()
sync=open(f'{S}/sync.js').read() if os.path.exists(f'{S}/sync.js') else ''
R=[
('<title>Highlands en coche</title>','<title>Highlands en coche v2</title>'),
('function nowInfo(){const n=new Date();','const SIMQ=new URLSearchParams(location.search).get("hora"),SIM0=Date.now(),SIMT=SIMQ?Date.parse(SIMQ+"Z"):NaN;\nfunction nowInfo(){const n=isNaN(SIMT)?new Date():new Date(SIMT+(Date.now()-SIM0));'),
('/* render */',"let syncPush=null;\n"+g+'\n'+sync+'\n/* render */'),
('''function nextBox(day){
  const nx=day.stops.find(s=>!done[s.k]);''','''function nextBox(day){return `<div id="nb">${nextBox0(day)}${gpsToggleHTML()}${planHTML(day)}</div>`}
function nextBox0(day){
  const nx=day.stops.find(s=>!done[s.k]);'''),
('if(nb)nb.outerHTML=nextBox(day)}','if(nb)$("nb").outerHTML=nextBox(day)}'),
('  const d=done[s.k];const navs=','  const d=isDone(s.k),sk=isSkip(s.k);const navs='),
('<li class="stop${d?" done":""}','<li class="stop${d||sk?" done":""}${sk?" skipped":""}'),
('<span class="tag l">${lname[s.l]}</span>','${sk?`<span class="tag">Saltada</span>`:""}<span class="tag l">${lname[s.l]}</span>'),
('<label class="chk"><input type="checkbox" data-k="${s.k}" ${d?"checked":""}> Visitado</label>','<div class="acts" style="margin-top:4px;align-items:center"><label class="chk" style="flex:1"><input type="checkbox" data-k="${s.k}" ${d?"checked":""}> Visitado</label>${sk?`<button class="btn" data-unskip="${s.k}">Recuperar</button>`:`<button class="btn ghost" data-skip="${s.k}">Saltar</button>`}</div>'),
('  const b=e.target.closest("[data-show]");if(b){pick(b.dataset.show,false,true);return}',
 '''  const b=e.target.closest("[data-show]");if(b){pick(b.dataset.show,false,true);return}
  const sk=e.target.closest("[data-skip]");if(sk){done[sk.dataset.skip]="skip";save();syncPush&&syncPush(sk.dataset.skip);refreshLive();return}
  const us=e.target.closest("[data-unskip]");if(us){delete done[us.dataset.unskip];save();syncPush&&syncPush(us.dataset.unskip);refreshLive();return}
  if(e.target.id=="gpson"){gpsStart();return}if(e.target.id=="gpsoff"){gpsStop();return}'''),
('<div class="mapctl"><button id="zin"','<div class="mapctl"><button id="zme" aria-label="Centrar en mi posición" hidden style="font-size:15px">◎</button><button id="zin"'),
('$("g-mk").innerHTML=(cut<0?pm:pm.slice(0,cut))+mk+(cut<0?"":pm.slice(cut))}',
 '''let me="";if(GPS.on&&GPS.pos){const q=proj(...GPS.pos);me=`<circle cx="${q[0]}" cy="${q[1]}" r="${Math.max(GPS.acc/1000,0.001)}" class="acc"/><circle cx="${q[0]}" cy="${q[1]}" r="${8*u}" class="me" stroke-width="${3*u}"/>`}
  $("zme").hidden=!(GPS.on&&GPS.pos);
  $("g-mk").innerHTML=(cut<0?pm:pm.slice(0,cut))+mk+(cut<0?"":pm.slice(cut))+me}'''),
('$("zin").onclick=','$("zme").onclick=()=>{if(!GPS.pos)return;GPS.follow=true;const q=proj(...GPS.pos);const w=Math.min(view.w,40);const h=w*svg.clientHeight/svg.clientWidth;view={x:q[0]-w/2,y:q[1]-h/2,w,h};setVB()};\n$("zin").onclick='),
('svg.addEventListener("pointerdown",e=>{downT=e.target;','svg.addEventListener("pointerdown",e=>{downT=e.target;GPS.follow=false;'),
('<div class="app">','<div class="app"><div class="gpsbar" id="gpsbar" hidden></div>'),
('.mute{color:var(--mute)}','''.mute{color:var(--mute)}
.gpsbar{position:fixed;left:max(10px,env(safe-area-inset-left,0px));right:max(10px,env(safe-area-inset-right,0px));bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:20;display:flex;gap:10px;align-items:center;justify-content:space-between;background:var(--band);color:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 4px 16px #0005;max-width:560px;margin:0 auto}
.gpsbar .mute{color:#c9d3f0;font-size:14px}.gpsbar .btn{background:#fff;color:var(--band);border-color:#fff;flex:0 0 auto}
.gpson{width:100%;margin-top:10px}
.gpsst{display:flex;gap:10px;align-items:center;margin-top:10px;font-size:14px;font-weight:600}
.gpsst .btn{min-height:36px;padding:4px 12px;font-size:14px}
.dot{width:12px;height:12px;border-radius:50%;background:#2f80ff;box-shadow:0 0 0 4px color-mix(in srgb,#2f80ff 30%,transparent);flex:0 0 auto}
.me{fill:#2f80ff;stroke:#fff}.acc{fill:#2f80ff;opacity:.15}
.plan{margin-top:10px}
.btn.ghost{min-height:36px;padding:4px 12px;font-size:14px;color:var(--mute)}
.stop.skipped .body{opacity:.5}
.v2tag{font:600 12px/1 Barlow,sans-serif;background:#f3b52a;color:#1b2a5c;border-radius:6px;padding:3px 6px;vertical-align:middle;margin-left:6px}'''),
('<h1>Highlands en coche</h1>','<h1>Highlands en coche <span class="v2tag">v2 en pruebas</span></h1>'),
('const KEY="highlands-2026-v1";','const KEY="highlands-2026-v2";'),
('layersUI();go(start);','layersUI();go(start);try{if(localStorage.getItem(KEY+"-gps"))gpsStart()}catch(e){}\n$("gpsbar").addEventListener("click",e=>{const b=e.target.closest("[data-gk]");if(!b)return;const k=b.dataset.gk;if(b.dataset.ga=="undo"){delete done[k];GPS.arr={k,since:Date.now()+36e5}}else done[k]=Date.now();save();syncPush&&syncPush(k);GPS.banner=null;gpsBar();refreshLive()});'),
('const n=day.stops.filter(s=>done[s.k]).length;','const n=day.stops.filter(s=>isDone(s.k)).length;'),
]
extra=open(f'{S}/v2_extra.py').read() if os.path.exists(f'{S}/v2_extra.py') else ''
if extra: exec(extra)
for a,b in R:
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
open(f'{S}/app2.tpl.html','w').write(s)
print('ok')

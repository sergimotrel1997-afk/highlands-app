R.append(('''function nextBox0(day){
  const nx=day.stops.find(s=>!done[s.k]);''','''function nextBox0(day){
  const nx=day.stops[nextIdx(day)];'''))
R.append(('.mute{color:var(--mute)}','.mute{color:var(--mute)} .inner{padding-bottom:calc(110px + env(safe-area-inset-bottom,0px))!important}'))
R+=[
('{id:"consejos",a:"Consejos",b:"Conductores · lista"}];','{id:"grupo",a:"Grupo",b:"Quién conduce · paradas"},{id:"consejos",a:"Consejos",b:"Conductores · lista"}];'),
('tab:"Plan B nieve"','tab:"Plan B"'),
('  $("content").innerHTML=day?renderDay(day):renderTips();','  $("content").innerHTML=day?renderDay(day):cur=="grupo"?renderGroup():renderTips();'),
('$("content").addEventListener("change",e=>{const k=e.target.dataset.k;if(!k)return;if(e.target.checked)done[k]=Date.now();else delete done[k];save();','$("content").addEventListener("change",e=>{const k=e.target.dataset.k;if(!k)return;if(e.target.checked)done[k]=Date.now();else delete done[k];save();syncPush&&syncPush(k);'),
('$("content").addEventListener("click",e=>{','$("content").addEventListener("submit",e=>groupSubmit(e));\n$("content").addEventListener("click",e=>{if(groupClick(e))return;'),
('else if(e.target.id=="rs-yes"){done={};save();','else if(e.target.id=="rs-yes"){const ks=Object.keys(done);done={};save();ks.forEach(k=>syncPush&&syncPush(k));'),
('<div class="prog" id="prog"></div></div>','<div class="prog" id="prog"></div><div class="prog drv" id="drv" hidden></div></div>'),
('layersUI();go(start);','layersUI();go(start);driverChip();if(GR.id)joinGroup();addEventListener("online",()=>{if(GR.id&&GR.status!="ok")joinGroup();grRender()});addEventListener("offline",grRender);'),
('.mute{color:var(--mute)}','.mute{color:var(--mute)} .fl{display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600;margin-top:8px} .fl input,.fl select{font:16px Barlow,sans-serif;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);min-height:44px} .who{display:flex;gap:8px;flex-wrap:wrap} .drv{background:#f3b52a;color:#1b2a5c;border-radius:20px;padding:2px 10px;font-weight:700;font-size:13px;opacity:1}'),
]
R+=[('const d=done[s.k],isSel=sel==s.k;','const d=isDone(s.k),sk=isSkip(s.k),isSel=sel==s.k;'),
('fill="${d?"var(--ok)":col[s.l]}"','fill="${d?"var(--ok)":sk?"var(--mute)":col[s.l]}"'),
('${d?"✓":i+1}','${d?"✓":sk?"–":i+1}')]
R+=[('const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(done))}catch(e){}};','try{if(!localStorage.getItem(KEY)){const o=localStorage.getItem("highlands-2026-v1");if(o){done=JSON.parse(o)||{};localStorage.setItem(KEY,o)}}}catch(e){}\nconst save=()=>{try{localStorage.setItem(KEY,JSON.stringify(done))}catch(e){}};')]

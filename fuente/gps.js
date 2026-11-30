/* ===== modo en ruta (GPS) ===== */
const RAD={fortwilliam:900,nessbank:900,hootananny:700,braemar:800,ballater:800,pitdam:800,harbour:700,dundeevna:1500,waverley:800,queensferry:1500,dunkeld:700,tulla:700,buachaille:700,sisters:600,urquhart:700,clava:900};
const KEYSTOP={dia1:"dia1-12",dia2:"dia2-10",planb:"planb-7"};
const SKIPC={dia1:[["dia1-3",25],["dia1-8",40],["dia1-10",15]],dia2:[["dia2-2",10],["dia2-4",15],["dia2-7",45]],planb:[["planb-5",35],["planb-4",40],["planb-3",50]]};
const RET={dia2:23*60+30,planb:23*60+30};
const GPS={on:false,pos:null,acc:0,t:0,err:"",arr:null,banner:null,follow:false};let watchId=null,wake=null;
const hav=(a,b)=>{const R=6371e3,r=Math.PI/180,dl=(b[0]-a[0])*r,dn=(b[1]-a[1])*r;const x=Math.sin(dl/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))};
const isSkip=k=>done[k]==="skip";
function nextIdx(day){let last=-1;day.stops.forEach((s,i)=>{if(isDone(s.k))last=i});let i=day.stops.findIndex((s,j)=>j>last&&!done[s.k]);if(i<0)i=day.stops.findIndex(s=>!done[s.k]);return i}const isDone=k=>done[k]&&done[k]!=="skip";
const fmtM=m=>{m=Math.round(m);return Math.floor(m/60)+":"+String(((m%60)+60)%60).padStart(2,"0")};
const kmTxt=d=>d<1000?Math.round(d/10)*10+" m":f1(d/1000)+" km";
function gpsStart(){if(!navigator.geolocation){GPS.err="Este navegador no da la ubicación.";refreshLive();return}
  GPS.on=true;GPS.err="";try{localStorage.setItem(KEY+"-gps","1")}catch(e){}
  watchId=navigator.geolocation.watchPosition(onPos,e=>{GPS.err=e.code==1?"Sin permiso de ubicación: activadlo en los ajustes del navegador para esta web.":"Buscando señal GPS…";refreshLive()},{enableHighAccuracy:true,maximumAge:10000,timeout:30000});
  try{navigator.wakeLock&&navigator.wakeLock.request("screen").then(w=>wake=w).catch(()=>{})}catch(e){}
  refreshLive()}
function gpsStop(){GPS.on=false;GPS.pos=null;GPS.banner=null;if(watchId!=null)navigator.geolocation.clearWatch(watchId);watchId=null;try{wake&&wake.release();localStorage.removeItem(KEY+"-gps")}catch(e){}refreshLive();drawOverlay();gpsBar()}
document.addEventListener("visibilitychange",()=>{if(GPS.on&&document.visibilityState=="visible"&&navigator.wakeLock)navigator.wakeLock.request("screen").then(w=>wake=w).catch(()=>{})});
function onPos(p){const first=!GPS.pos;GPS.pos=[p.coords.latitude,p.coords.longitude];GPS.acc=p.coords.accuracy;GPS.t=Date.now();GPS.err="";checkArrival();drawOverlay();if(first)refreshLive();else{const st=document.querySelector(".gpsst span:nth-child(2)");if(st)st.textContent=`Modo en ruta activo · precisión ${Math.round(GPS.acc)} m`}
  if(GPS.follow){const q=proj(...GPS.pos);view.x=q[0]-view.w/2;view.y=q[1]-view.h/2;setVB()}}
function checkArrival(){const day=DAYS.find(d=>d.id==cur);if(!day||!GPS.pos)return;
  const open=day.stops.filter(s=>!done[s.k]);if(!open.length){GPS.banner=null;gpsBar();return}
  let best=null;open.forEach(s=>{const d=hav(GPS.pos,LL[s.pt]);if(!best||d<best.d)best={s,d}});
  const nx=day.stops[nextIdx(day)];const r=Math.max(RAD[best.s.pt]||500,Math.min(GPS.acc,300));
  if(best.d<=r){const s=best.s;
    if(!GPS.arr||GPS.arr.k!=s.k){GPS.arr={k:s.k,since:Date.now()};try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}}
    if(Date.now()-GPS.arr.since>=60e3&&!done[s.k]){done[s.k]=Date.now();save();syncPush&&syncPush(s.k);GPS.banner={t:"done",s};refreshLive();try{navigator.vibrate&&navigator.vibrate(150)}catch(e){}}
    else if(!done[s.k])GPS.banner={t:"here",s}}
  else{GPS.arr=null;const dn=hav(GPS.pos,LL[nx.pt]);GPS.banner=dn<=4000?{t:"near",s:nx,d:dn}:{t:"far",s:nx,d:dn}}
  gpsBar()}
function gpsBar(){const b=$("gpsbar");const g=GPS.banner;if(!GPS.on||!g){b.hidden=true;return}b.hidden=false;
  const s=g.s;const mk=t=>`<button class="btn" data-gk="${s.k}" data-ga="${t}">${t=="undo"?"Deshacer":"Marcar ya"}</button>`;
  b.innerHTML=g.t=="done"?`<div><b>✓ ${esc(s.n)}</b><div class="mute">Marcada como visitada al llegar</div></div>${mk("undo")}`
   :g.t=="here"?`<div><b>Habéis llegado: ${esc(s.n)}</b><div class="mute">Se marcará sola en un minuto</div></div>${mk("mark")}`
   :g.t=="near"?`<div><b>Llegando a ${esc(s.n)}</b><div class="mute">A ${kmTxt(g.d)} en línea recta</div></div><a class="btn pri" href="${nav(s.q)}" target="_blank" rel="noopener">Navegar</a>`
   :`<div><b>Siguiente: ${esc(s.n)}</b><div class="mute">A ${kmTxt(g.d)} en línea recta</div></div><a class="btn pri" href="${nav(s.q)}" target="_blank" rel="noopener">Navegar</a>`}
function plan(day){/* retraso y sugerencias */
  const now=nowInfo();if(now.date!=DATE[day.id]||now.m<T0)return null;
  const idx=nextIdx(day);if(idx<0)return null;const nx=day.stops[idx];
  const delay=idx==0?Math.max(0,now.m-mins(nx.t)):now.m-mins(nx.t);
  const key=day.stops.find(s=>s.k==KEYSTOP[day.id]);const ki=day.stops.indexOf(key);
  const out={delay,nx};
  if(!done[key.k]&&idx<=ki){const proj=mins(key.t)+Math.max(0,delay),need=proj-SUN[1];
    out.key=key;out.keyEta=proj;
    if(need>0){let got=0;out.cut=[];for(const[k,sv] of SKIPC[day.id]){const i=day.stops.findIndex(s=>s.k==k);if(i<idx||i>=ki||done[k])continue;if(got>=need)break;out.cut.push([day.stops[i],sv]);got+=sv}
      out.short=got<need}}
  if(RET[day.id]){const last=day.stops[day.stops.length-1];out.ret=mins(last.t)+Math.max(0,delay);out.retMax=RET[day.id]}
  return out}
function planHTML(day){const p=plan(day);if(!p)return"";
  const late=p.delay>=10?`Vais <b>${p.delay} min tarde</b> respecto al plan`:p.delay<=-10?`Vais <b>${-p.delay} min adelantados</b>`:"Vais a tiempo";
  let h=`<div class="panel plan"><div class="pn"><b>${late}</b></div>`;
  if(p.key)h+=`<p class="mute" style="margin:4px 0 0">Llegada estimada a ${esc(p.key.n)}: <b>${fmtM(p.keyEta)}</b> (se pone el sol a las 15:35).</p>`;
  if(p.cut&&p.cut.length)h+=`<p style="margin:8px 0 4px">Para llegar con luz, saltad:</p><ul class="plist">${p.cut.map(([s,sv])=>`<li class="pn"><span style="flex:1">${esc(s.n)} <span class="mute">(ganáis unos ${sv} min)</span></span><button class="btn" data-skip="${s.k}">Saltar</button></li>`).join("")}</ul>`;
  if(p.short)h+=`<p class="mute" style="margin:6px 0 0">Ni así llegaréis con sol: id directos a ${esc(p.key.n)} y vedlo en la hora azul.</p>`;
  if(p.ret)h+=`<p class="mute" style="margin:6px 0 0">Devolución estimada del coche: <b>${fmtM(p.ret)}</b> (límite 23:30)${p.ret>p.retMax-30?". Recortad la parada de la noche.":""}</p>`;
  return h+"</div>"}
function gpsToggleHTML(){if(location.hostname.indexOf("github.io")<0&&location.hostname!="localhost")return"";
  return GPS.on?`<div class="gpsst"><span class="dot"></span><span style="flex:1">${GPS.err?esc(GPS.err):GPS.pos?`Modo en ruta activo · precisión ${Math.round(GPS.acc)} m`:"Modo en ruta: buscando ubicación…"}</span><button class="btn" id="gpsoff">Desactivar</button></div>`
  :`<button class="btn pri gpson" id="gpson">Activar modo en ruta (GPS)</button>`}

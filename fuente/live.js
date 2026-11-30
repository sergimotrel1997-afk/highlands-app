/* ===== datos fijos extra ===== */
const LL=__LL__;LL.drumochter=[56.866,-4.235];LL.abbeach=[57.156,-2.077];
const POIS=__POIS__;
const proj=(lat,lon)=>[(lon+4)*Math.cos(56.7*Math.PI/180)*111.32,-(lat-56.7)*111.32];
GEO.pts.drumochter=proj(...LL.drumochter);GEO.pts.abbeach=proj(...LL.abbeach);
const PASSES={dia1:[{n:"Rannoch Moor (A82)",pt:"tulla",t:"11:00"},{n:"Glencoe (A82)",pt:"sisters",t:"11:45"},{n:"Drumochter (A9), a la vuelta",pt:"drumochter",t:"20:30"}],
 dia2:[{n:"Spittal of Glenshee (A93)",pt:"spittal",t:"10:15"},{n:"Paso de Cairnwell (A93)",pt:"glenshee",t:"10:30"},{n:"Braemar (A93)",pt:"braemar",t:"11:00"}],
 planb:[{n:"A9 en Killiecrankie",pt:"killiecrankie",t:"10:55"},{n:"Queen's View (B8019)",pt:"queensview",t:"11:45"},{n:"Stonehaven (A90)",pt:"harbour",t:"16:45"}]};
const DARKD=[{n:"Acantilado de Dunnottar",pt:"dunnottar",t:"17:00",d:"Horizonte norte sobre el mar y sin farolas: el mejor sitio de la ruta si hay actividad."},{n:"Playa de Aberdeen (opción A)",pt:"abbeach",t:"19:00",d:"Al norte del barrio de Footdee hay menos luz; mirad hacia el mar."}];
const DARK={dia1:[{n:"Clava Cairns",pt:"clava",t:"17:00",d:"Círculos de piedra lejos de farolas. Mirad al norte con las linternas apagadas."},{n:"Puerto de Drumochter (A9)",pt:"drumochter",t:"20:30",d:"El tramo más alto y oscuro de la vuelta. Parad solo en un apartadero grande (lay-by) y apagad las luces."}],dia2:DARKD,planb:DARKD};
const WMO=c=>c==0?"Despejado":c==1?"Casi despejado":c==2?"Intervalos nubosos":c==3?"Cubierto":c<=48?"Niebla":c<=55?"Llovizna":c<=57?"Llovizna helada":c<=65?"Lluvia":c<=67?"Lluvia helada":c<=77?"Nieve":c<=82?"Chubascos":c<=86?"Chubascos de nieve":"Tormenta";
const LINKS=`<div class="acts"><a class="btn" href="https://trafficscotland.org/" target="_blank" rel="noopener">Traffic Scotland</a><a class="btn" href="https://weather.metoffice.gov.uk/warnings-and-advice/uk-warnings" target="_blank" rel="noopener">Avisos Met Office</a></div>`;
const WEB="https://sergimotrel1997-afk.github.io/highlands-app/";
/* ===== datos en vivo con caché ===== */
const LKEY="highlands-live-v1";let LIVE={};
try{LIVE=JSON.parse(localStorage.getItem(LKEY)||"{}")||{}}catch(e){LIVE={}}
const saveLive=()=>{try{localStorage.setItem(LKEY,JSON.stringify(LIVE))}catch(e){}};
let liveErr="",loading=false;
function wxPts(){const s=new Set();DAYS.forEach(d=>d.stops.forEach(x=>s.add(x.pt)));Object.values(PASSES).flat().forEach(x=>s.add(x.pt));Object.values(DARK).flat().forEach(x=>s.add(x.pt));return[...s].filter(k=>LL[k])}
async function fetchLive(force){
  if(loading||navigator.onLine===false)return;const age=Date.now()-(LIVE.t||0);if(!force&&age<30*60e3)return;
  loading=true;liveErr="";refreshLive();
  const pts=wxPts();const url="https://api.open-meteo.com/v1/forecast?latitude="+pts.map(k=>LL[k][0]).join(",")+"&longitude="+pts.map(k=>LL[k][1]).join(",")+"&hourly=temperature_2m,precipitation,snowfall,weather_code,wind_gusts_10m,cloud_cover&timezone=Europe%2FLondon&start_date=2026-12-13&end_date=2026-12-14&wind_speed_unit=kmh";
  const jobs=[fetch(url).then(r=>r.ok?r.json():r.json().then(j=>Promise.reject(j.reason||"sin previsión"))).then(j=>{const arr=Array.isArray(j)?j:[j];const wx={};pts.forEach((k,i)=>{const h=arr[i].hourly;wx[k]={T:h.temperature_2m,P:h.precipitation,S:h.snowfall,C:h.weather_code,G:h.wind_gusts_10m,N:h.cloud_cover}});LIVE.wx=wx;LIVE.wxT=Date.now()}),
   fetch("https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json").then(r=>r.json()).then(j=>{LIVE.kp=(Array.isArray(j[0])?j.slice(1).map(r=>[r[0],+r[1]]):j.map(r=>[r.time_tag,+r.kp]));LIVE.kpT=Date.now()}),
   fetch("https://aurorawatch-api.lancs.ac.uk/0.2/status/current-status.xml").then(r=>r.text()).then(x=>{const m=x.match(/status_id="(\w+)"/);if(m){LIVE.aw=m[1];LIVE.awT=Date.now()}})];
  const res=await Promise.allSettled(jobs);
  if(res[0].status=="rejected"){const r=res[0].reason;liveErr=(typeof r=="string"&&r.indexOf("out of allowed range")>=0)?"La previsión del tiempo sale unos 15 días antes del viaje.":"No se ha podido descargar la previsión."}
  if(res.some(r=>r.status=="fulfilled"))LIVE.t=Date.now();
  saveLive();loading=false;refreshLive()}
function wxAt(pt,date,t){const w=LIVE.wx&&LIVE.wx[pt];if(!w)return null;const i=(date=="2026-12-14"?24:0)+Math.min(23,Math.floor(mins(t)/60));
  return{T:w.T[i],P:w.P[i],S:w.S[i],C:w.C[i],G:w.G[i],N:w.N[i]}}
function road(w){if(!w)return null;if(w.S>=0.3||(w.C>=71&&w.C<=77)||w.C==85||w.C==86)return["red","Nieve prevista"];
  if(w.C==56||w.C==57||w.C==66||w.C==67)return["red","Lluvia helada"];
  if(w.T<=1&&(w.P>0||w.C==45||w.C==48))return["amb","Posible hielo"];if(w.T<=0)return["amb","Bajo cero: ojo con placas de hielo"];return["ok","Sin nieve ni hielo previstos"]}
const f0=x=>Math.round(x);const f1=x=>(Math.round(x*10)/10).toString().replace(".",",");
function wxLine(w){if(!w)return"";const bits=[`${f0(w.T)} °C`,WMO(w.C)];if(w.S>0)bits.push(`nieve ${f1(w.S)} cm/h`);else if(w.P>=0.1)bits.push(`${f1(w.P)} mm/h`);if(w.G>=50)bits.push(`rachas ${f0(w.G)} km/h`);return bits.join(" · ")}
function ago(t){if(!t)return"";const m=Math.round((Date.now()-t)/60e3);return m<2?"ahora mismo":m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:`hace ${Math.round(m/1440)} días`}
function moon(date){const jd=Date.parse(date+"T21:00:00Z")/864e5+2440587.5;const ph=(((jd-2451550.1)/29.530588853)%1+1)%1;const il=Math.round((1-Math.cos(2*Math.PI*ph))/2*100);
  return{il,txt:il<8?"Luna nueva: cielo muy oscuro":ph<.5?`Luna creciente (${il} % iluminada)`:`Luna menguante (${il} % iluminada)`}}
function kpFor(date){if(!LIVE.kp)return null;const v=LIVE.kp.filter(([t])=>{const d=t.replace(" ","T");return d.slice(0,10)==date&&+d.slice(11,13)>=15}).map(r=>r[1]);return v.length?Math.max(...v):null}
function statusLine(){if(loading)return"Descargando datos…";if(!LIVE.t)return navigator.onLine===false?"Sin datos guardados todavía: abrid la app con cobertura.":liveErr||"Aún no hay datos.";return`Actualizado ${ago(LIVE.t)}${navigator.onLine===false?" (sin cobertura: últimos datos guardados)":""}${liveErr?". "+liveErr:""}`}
function weatherPanel(day){
  const date=DATE[day.id];const rows=PASSES[day.id].map(p=>{const w=wxAt(p.pt,date,p.t);const r=road(w);
    return `<li><div class="pn"><b>${esc(p.n)}</b><span class="mute"> · ${p.t}</span></div><div class="pv">${w?`<span class="rd ${r[0]}">${r[1]}</span> <span class="mute">${esc(wxLine(w))}</span>`:`<span class="mute">Sin previsión todavía</span>`}</div></li>`}).join("");
  let rec="";if(day.id=="dia2"){const bad=PASSES.dia2.map(p=>road(wxAt(p.pt,date,p.t))).filter(r=>r&&r[0]=="red").length;if(bad)rec=`<div class="note snow"><b>La previsión da nieve en Glenshee.</b> Mirad Traffic Scotland a las 7:00 y, si la A93 está cerrada o con aviso, id por el <a href="#planb">plan B</a>.</div>`}
  const dn=day.stops.find(s=>/Dunnottar/.test(s.n));let wind="";if(dn){const w=wxAt("dunnottar",date,dn.t);if(w&&w.G>=60)wind=`<p class="mute" style="margin:6px 0 0">Rachas de ${f0(w.G)} km/h en Dunnottar: el castillo puede cerrar por viento, pero se ve igual desde el acantilado.</p>`}
  return `<section class="panel"><h3>Tiempo y carreteras</h3><ul class="plist">${rows}</ul>${rec}${wind}${LINKS}</section>`}
function skyPanel(day){
  const date=DATE[day.id];const kp=kpFor(date);const m=moon(date);
  let verdict;if(kp==null)verdict="La previsión de auroras (índice Kp) sale 3 días antes: desde el 10 de diciembre.";else verdict=kp>=6?"Muy buenas opciones de aurora si está despejado.":kp>=5?"Buenas opciones mirando al norte si está despejado.":kp>=4?"Posible en los puntos más oscuros, mirando al norte y con la cámara del móvil.":"Poco probable esa noche.";
  const awc={green:["ok","Verde: sin actividad"],yellow:["amb","Amarillo: actividad menor, posible por cámara"],amber:["red","Ámbar: posible aurora a simple vista"],red:["red","Rojo: aurora probable"]}[LIVE.aw];
  const awNow=DATE[day.id]==nowInfo().date&&awc?`<li><div class="pn"><b>AuroraWatch UK ahora</b></div><div class="pv"><span class="rd ${awc[0]}">${awc[1]}</span></div></li>`:"";
  const spots=DARK[day.id].map(s=>{const w=wxAt(s.pt,date,s.t);return `<li><div class="pn"><b>${esc(s.n)}</b><span class="mute"> · hacia las ${s.t}</span></div><div class="pv">${w?`<span class="rd ${w.N<=30?"ok":w.N<=70?"amb":"red"}">Nubes ${f0(w.N)} %</span> `:""}<span class="mute">${esc(s.d)}</span></div></li>`}).join("");
  return `<section class="panel"><h3>Auroras y cielo nocturno</h3><ul class="plist"><li><div class="pn"><b>Índice Kp previsto</b>${kp!=null?`<span class="kp">${f1(kp)}</span>`:""}</div><div class="pv mute">${verdict}</div></li>${awNow}<li><div class="pn"><b>Luna</b></div><div class="pv mute">${m.txt}</div></li>${spots}</ul>
  <div class="acts"><a class="btn" href="https://aurorawatch.lancs.ac.uk/" target="_blank" rel="noopener">AuroraWatch UK</a><button class="btn" data-dark="1">Ver puntos oscuros en el mapa</button></div></section>`}
function liveBar(){return `<div class="livebar"><span id="livest">${esc(statusLine())}</span><button class="btn" id="liverf" ${navigator.onLine===false||loading?"disabled":""}>Actualizar</button></div>${location.hostname.indexOf("github.io")<0&&!LIVE.t?`<p class="small" style="margin-top:4px">El tiempo y las auroras en vivo funcionan en la versión web: <a href="${WEB}" target="_blank" rel="noopener">abrir la app</a>.</p>`:""}`}
function refreshLive(){const day=DAYS.find(d=>d.id==cur);if(!day)return;const y=$("list").scrollTop;render();$("list").scrollTop=y}
/* ===== capas del mapa ===== */
let LAY={f:true,w:false,s:false};try{Object.assign(LAY,JSON.parse(localStorage.getItem(KEY+"-lay")||"{}"))}catch(e){}
let poiSel=null;
function poiMarks(u){let h="";const vis=[view.x-5,view.y-5,view.x+view.w+5,view.y+view.h+5];
  POIS.forEach((p,i)=>{if(!LAY[p[0]])return;const q=proj(p[1],p[2]);if(q[0]<vis[0]||q[0]>vis[2]||q[1]<vis[1]||q[1]>vis[3])return;const s=(poiSel==i?9:6.5)*u;
    h+=`<g class="poi" data-p="${i}"><rect x="${q[0]-s}" y="${q[1]-s}" width="${2*s}" height="${2*s}" rx="${2*u}" fill="${p[0]=="f"?"var(--fuel)":"var(--wc)"}" stroke="var(--land)" stroke-width="${1.5*u}"/><text x="${q[0]}" y="${q[1]}" font-size="${(p[0]=="f"?8:6.5)*u}">${p[0]=="f"?"G":"WC"}</text></g>`});
  if(LAY.s){const day=DAYS.find(d=>d.id==cur);(day?DARK[day.id]:[...DARK.dia1,...DARKD]).forEach(s=>{const q=GEO.pts[s.pt];const r=9*u;
    h+=`<path class="star" d="${starPath(q[0],q[1],r)}" stroke-width="${1.5*u}"/>`})}
  return h}
function starPath(x,y,r){let d="";for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;d+=(i?"L":"M")+(x+rr*Math.cos(a)).toFixed(2)+","+(y+rr*Math.sin(a)).toFixed(2)}return d+"Z"}
function poiBox(){const b=$("poibox");if(poiSel==null){b.hidden=true;return}const p=POIS[poiSel];
  b.hidden=false;b.innerHTML=`<div><b>${esc(p[3]|| (p[0]=="f"?"Gasolinera":"Baños públicos"))}</b><div class="mute">${p[0]=="f"?"Gasolinera":"Baños públicos"}${p[4]?" · "+esc(p[4]):""}</div></div><div class="acts" style="margin-top:6px"><a class="btn pri" href="https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${p[1]},${p[2]}" target="_blank" rel="noopener">Navegar</a><button class="btn" id="poix">Cerrar</button></div>`}
function layersUI(){$("layers").innerHTML=[["f","Gasolineras"],["w","Baños"],["s","Cielo oscuro"]].map(([k,n])=>`<button class="lay${LAY[k]?" on":""}" data-l="${k}" aria-pressed="${LAY[k]}"><i class="li-${k}"></i>${n}</button>`).join("")}

/* ===== grupo sincronizado (Firebase) ===== */
const FBCONF=__FBCONF__;
const GKEY=KEY+"-grupo";
const GR={id:null,me:"",names:[],driver:null,status:"off",pending:false,err:""};
try{const q=new URLSearchParams(location.search).get("g");const st=JSON.parse(localStorage.getItem(GKEY)||"{}");GR.id=q||st.id||null;GR.me=st.me||"";if(q&&q!=st.id)GR.me=""}catch(e){}
const saveGR=()=>{try{localStorage.setItem(GKEY,JSON.stringify({id:GR.id,me:GR.me}))}catch(e){}};
let fdb=null,gref=null,unsub=[];
const loadJS=src=>new Promise((ok,ko)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=ko;document.head.appendChild(s)});
async function fbInit(){if(fdb||!FBCONF)return fdb;
  await loadJS("vendor/firebase-app-compat.js");await loadJS("vendor/firebase-auth-compat.js");await loadJS("vendor/firebase-firestore-compat.js");
  firebase.initializeApp(FBCONF);fdb=firebase.firestore();
  try{await fdb.enablePersistence({synchronizeTabs:true})}catch(e){}
  return fdb}
async function fbAuth(){const a=firebase.auth();if(a.currentUser)return a.currentUser;
  return new Promise((ok,ko)=>{const off=a.onAuthStateChanged(u=>{if(u){off();ok(u)}});if(navigator.onLine!==false)a.signInAnonymously().catch(e=>{off();ko(e)})})}
async function joinGroup(){if(!GR.id||!FBCONF)return;GR.status="connecting";grRender();
  try{await fbInit();await fbAuth();}catch(e){GR.status="error";GR.err=navigator.onLine===false?"Sin cobertura: el grupo se conectará al volver la red.":"No se ha podido conectar con Firebase.";grRender();return}
  gref=fdb.collection("grupos").doc(GR.id);unsub.forEach(f=>f());unsub=[];
  unsub.push(gref.onSnapshot({includeMetadataChanges:true},d=>{const x=d.data()||{};GR.names=x.names||[];GR.driver=x.driver||null;GR.status="ok";GR.pending=d.metadata.hasPendingWrites;GR.fromCache=d.metadata.fromCache;grRender()},e=>{GR.status="error";GR.err="Sin acceso al grupo.";grRender()}));
  unsub.push(gref.collection("estado").doc("paradas").onSnapshot({includeMetadataChanges:true},d=>{const x=d.data()||{};
    Object.keys(done).forEach(k=>{if(!k.startsWith("tip-")&&!(k in x))delete done[k]});Object.assign(done,x);save();GR.pending=d.metadata.hasPendingWrites;refreshLive()}));
  syncPush=k=>{if(k.startsWith("tip-"))return;const v=done[k];gref.collection("estado").doc("paradas").set({[k]:v==null?firebase.firestore.FieldValue.delete():v},{merge:true})}}
async function createGroup(names){const id=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,"0")).join("");
  GR.id=id;GR.me=names[0];saveGR();history.replaceState(null,"","?g="+id+location.hash);await joinGroup();
  if(gref){await gref.set({names,created:Date.now(),driver:null},{merge:true});const init={};Object.entries(done).forEach(([k,v])=>{if(!k.startsWith("tip-"))init[k]=v});if(Object.keys(init).length)gref.collection("estado").doc("paradas").set(init,{merge:true})}}
const shareURL=()=>location.origin+location.pathname+"?g="+GR.id;
function syncLine(){if(!FBCONF)return"El grupo aún no está conectado.";if(GR.status=="connecting")return"Conectando con el grupo…";if(GR.status=="error")return GR.err;
  if(navigator.onLine===false)return GR.pending?"Sin cobertura: los cambios se subirán al volver la red.":"Sin cobertura: mostrando lo último guardado.";return GR.pending?"Subiendo cambios…":"✓ Sincronizado con el grupo"}
function renderGroup(){
  if(!FBCONF)return `<div class="dayhead"><h2>Grupo</h2><p>Paradas y quién conduce, compartidos entre los 5.</p></div><div class="note">Falta conectar el servicio del grupo (Firebase). Mientras tanto, todo lo demás funciona en cada móvil por separado.</div>`;
  if(!GR.id)return `<div class="dayhead"><h2>Crear el grupo</h2><p>Escribid los nombres de los 5. Luego se comparte el enlace por WhatsApp y cada uno elige quién es.</p></div>
   <form id="gform" class="panel">${[0,1,2,3,4].map(i=>`<label class="fl">Persona ${i+1}<input id="gn${i}" maxlength="20" autocomplete="off" ${i==0?'value="Sergio"':""}></label>`).join("")}<button class="btn pri" style="width:100%;margin-top:8px">Crear grupo</button></form>`;
  const st=`<div class="livebar" style="margin-top:0"><span>${esc(syncLine())}</span></div>`;
  if(!GR.names.length)return `<div class="dayhead"><h2>Grupo</h2></div>${st}`;
  if(!GR.me||!GR.names.includes(GR.me))return `<div class="dayhead"><h2>¿Quién eres?</h2><p>Así sabremos quién conduce y quién marca cada parada.</p></div>${st}<div class="who">${GR.names.map(n=>`<button class="btn" data-me="${esc(n)}">${esc(n)}</button>`).join("")}</div>`;
  const dr=GR.driver;
  const wa="https://wa.me/?text="+encodeURIComponent("Nuestra app del viaje por los Highlands: "+shareURL());
  return `<div class="dayhead"><h2>Grupo</h2><p>Eres <b>${esc(GR.me)}</b> · <a href="#" id="notme">cambiar</a></p></div>${st}
  <section class="panel"><h3>Al volante</h3><p class="mute" style="margin:2px 0 8px">${dr?`Conduce <b style="color:var(--ink)">${esc(dr.name)}</b> desde las ${fmtM(new Date(dr.t).getUTCHours()*60+new Date(dr.t).getUTCMinutes())}`:"Nadie marcado todavía"}</p>
   <div class="who">${GR.names.map(n=>`<button class="btn${dr&&dr.name==n?" pri":""}" data-drv="${esc(n)}">${esc(n)}</button>`).join("")}</div></section>
  <section class="panel"><h3>Invitar al grupo</h3><p class="mute" style="margin:2px 0 8px">Mandad este enlace por WhatsApp. Al abrirlo, cada uno elige su nombre.</p><p style="overflow-wrap:anywhere;font-size:14px">${esc(shareURL())}</p>
   <div class="acts"><a class="btn pri" href="${wa}" target="_blank" rel="noopener">Compartir por WhatsApp</a><button class="btn" id="gcopy">Copiar enlace</button></div></section>`}
function grRender(){driverChip();if(cur=="grupo"){const y=$("list").scrollTop;$("content").innerHTML=renderGroup();$("list").scrollTop=y}}
function driverChip(){const el=$("drv");if(!el)return;el.textContent=GR.driver?"Conduce: "+GR.driver.name:"";el.hidden=!GR.driver}
function groupClick(e){
  const me=e.target.closest("[data-me]");if(me){GR.me=me.dataset.me;saveGR();grRender();return true}
  if(e.target.id=="notme"){e.preventDefault();GR.me="";saveGR();grRender();return true}
  const dv=e.target.closest("[data-drv]");if(dv&&gref){gref.set({driver:{name:dv.dataset.drv,t:nowMs()}},{merge:true});return true}
  if(e.target.id=="gcopy"){try{navigator.clipboard.writeText(shareURL()).then(()=>{e.target.textContent="¡Copiado!"})}catch(x){}return true}
  return false}
function groupSubmit(e){if(e.target.id=="gform"){e.preventDefault();const n=[0,1,2,3,4].map(i=>$("gn"+i).value.trim()).filter(Boolean);if(n.length<2)return;createGroup([...new Set(n)]);return}}
function nowMs(){const n=nowInfo();return Date.parse(n.date+"T00:00:00Z")+n.m*60e3}

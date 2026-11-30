import json,os,shutil,hashlib,subprocess
S=os.path.dirname(os.path.abspath(__file__))
import sys
MODE=sys.argv[1] if len(sys.argv)>1 else ''
V2=MODE in ('v2','main')
t=open(f'{S}/'+('app2.tpl.html' if V2 else 'app.tpl.html')).read()
body=t.replace('__GEO__',open(f'{S}/geo_out.json').read().replace('<','\\u003c')).replace('__FONTS__',open(f'{S}/fonts/inline.css').read()).replace('__FBCONF__',open(f'{S}/fb.json').read().strip() if os.path.exists(f'{S}/fb.json') else 'null').replace('__LL__',json.dumps({k:v[:2] for k,v in json.load(open(f'{S}/geo.json')).items()})).replace('__POIS__',open(f'{S}/pois.json').read().replace('<','\\u003c'))
import base64
RB=[-122.23,-144.72,275.03,267.17]
du=lambda f:'data:image/jpeg;base64,'+base64.b64encode(open(f'{S}/{f}','rb').read()).decode()
art=body.replace('__RELIEF__',json.dumps({"lo":du('relief_lo.jpg'),"hi":du('relief.jpg'),"box":RB}))
body=body.replace('__RELIEF__',json.dumps({"lo":"relieve-lo.jpg","hi":"relieve.jpg","box":RB}))
open(f'{S}/'+('index2.html' if MODE=='v2' else 'index_main.html' if MODE=='main' else 'index.html'),'w').write(art)
ver=hashlib.sha1(body.encode()).hexdigest()[:8]
D=f'{S}/site'+('/v2' if MODE=='v2' else '')
if MODE=='main':
    body=body.replace(' <span class="v2tag">v2 en pruebas</span>','').replace('<title>Highlands en coche v2</title>','<title>Highlands en coche</title>')
os.makedirs(D,exist_ok=True)
head='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel="icon" href="icon.svg"><link rel="apple-touch-icon" href="icon-180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Highlands"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><style>body{margin:0}[hidden]{display:none!important}img{max-width:100%}</style></head><body>'
open(f'{D}/index.html','w').write(head+body+'</body></html>')
open(f'{D}/icon.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#1b2a5c"/><path d="M40 400 L180 210 L255 300 L335 175 L472 400Z" fill="#2d4597"/><circle cx="360" cy="150" r="50" fill="#f3b52a"/><path d="M96 430 C190 340 280 410 410 305" fill="none" stroke="#e563a0" stroke-width="28" stroke-linecap="round"/><circle cx="96" cy="430" r="22" fill="#fff"/><circle cx="410" cy="305" r="22" fill="#fff"/></svg>')
json.dump({"name":"Highlands en coche"+(" v2" if MODE=="v2" else ""),"short_name":"Highlands"+(" v2" if MODE=="v2" else ""),"lang":"es","start_url":"./","scope":"./","display":"standalone","background_color":"#1b2a5c","theme_color":"#1b2a5c","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"},{"src":"icon.svg","sizes":"any","type":"image/svg+xml"}]},open(f'{D}/manifest.webmanifest','w'),ensure_ascii=False)
open(f'{D}/sw.js','w').write(f'''// Highlands en coche: guarda la app en el móvil para usarla sin conexión.
const C="highlands-{"v2-" if V2 else ""}{ver}",FILES=["./","./index.html","./manifest.webmanifest","./icon.svg","./icon-180.png","./icon-192.png","./icon-512.png","./relieve-lo.jpg","./relieve.jpg"{',"./vendor/firebase-app-compat.js","./vendor/firebase-auth-compat.js","./vendor/firebase-firestore-compat.js"' if V2 else ''}];
self.addEventListener("install",e=>{{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()}});
self.addEventListener("activate",e=>{{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))}});
self.addEventListener("fetch",e=>{{const r=e.request;if(r.method!="GET"||new URL(r.url).origin!=location.origin)return;
  const path=new URL(r.url).pathname,base=new URL("./",self.registration.scope).pathname;
  if(path!=base&&path!=base+"index.html"&&!FILES.some(f=>new URL(f,self.registration.scope).pathname==path))return;
  if(r.mode=="navigate"){{e.respondWith(fetch(r).then(res=>{{const cp=res.clone();caches.open(C).then(c=>c.put("./index.html",cp));return res}}).catch(()=>caches.match("./index.html")));return}}
  e.respondWith(caches.match(r,{{ignoreSearch:true}}).then(x=>x||fetch(r)))}});
''')
shutil.copy(f'{S}/relief_lo.jpg',f'{D}/relieve-lo.jpg');shutil.copy(f'{S}/relief.jpg',f'{D}/relieve.jpg')
open(f'{D}/.nojekyll','w').write('')
open(f'{D}/README.md','w').write('# Highlands en coche\n\nItinerario interactivo de 2 días por los Highlands (13 y 14 de diciembre de 2026). Web app que funciona sin conexión: abrid la página una vez con cobertura y añadidla a la pantalla de inicio.\n\nMapa: Natural Earth. Relieve: Copernicus WorldDEM-90 © DLR e.V. 2010-2014 y © Airbus Defence and Space GmbH 2014-2018, proporcionado bajo COPERNICUS por la UE y la ESA. Satélite: Esri World Imagery. Rutas: OpenStreetMap (OSRM). Tipografía Barlow (SIL Open Font License).\n')
print(ver)

if V2:
    shutil.copytree(f'{S}/vendor',f'{D}/vendor',dirs_exist_ok=True)
    if MODE=='v2':
        for n in (180,192,512): shutil.copy(f'{S}/site/icon-{n}.png',D)

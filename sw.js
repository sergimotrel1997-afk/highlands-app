// La app se ha movido a la raíz del dominio: este service worker borra sus copias antiguas y se desinstala.
// No toca la caché "viajes-1", que es de la app nueva (mismo dominio).
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("highlands-")).map(n=>caches.delete(n))))
  .then(()=>self.registration.unregister()).then(()=>self.clients.matchAll({type:"window"})).then(cs=>cs.forEach(c=>{try{c.navigate(c.url)}catch(e){}})))});

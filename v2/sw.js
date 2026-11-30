// La v2 ahora vive en el enlace principal: este service worker se desinstala y lleva a ../
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("highlands-v2-")).map(n=>caches.delete(n)))).then(()=>self.registration.unregister()).then(()=>self.clients.matchAll()).then(cs=>cs.forEach(c=>c.navigate("../"+new URL(c.url).search+new URL(c.url).hash))))});

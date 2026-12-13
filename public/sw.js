const key="harvest-__BUILD__", files=__FILES__
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(all=>Promise.all(all.filter(k=>k.startsWith("harvest-")&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET' && files.some(f=>new URL(f,self.registration.scope).href===e.request.url))e.respondWith(caches.open(key).then(c=>c.match(e.request)).then(hit=>hit||fetch(e.request)))}

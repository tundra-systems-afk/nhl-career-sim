const V='ladder-v2.1',F=['./','index.html','style.css?v=21','js/data.js?v=21','js/v2data.js?v=21','js/engine.js?v=21','js/cards.js?v=21','js/career.js?v=21','js/v2core.js?v=21','js/v2cards.js?v=21','js/v2life.js?v=21','js/ui.js?v=21','js/v2ui.js?v=21','manifest.webmanifest','icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(ch=>ch.put(e.request,c));return r;}).catch(()=>caches.match(e.request)));});

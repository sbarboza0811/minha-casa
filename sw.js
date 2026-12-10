const CACHE='minha-casa-pwa-v235';const ROOT=new URL('./',self.location.href).href;
const files=['index.html','casa143.js?v=235','manifest.webmanifest','icon-192.svg','icon-512.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(files.map(p=>new Request(ROOT+p,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('minha-casa-pwa-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET')return;const url=new URL(req.url);if(!url.href.startsWith(ROOT)||url.pathname.endsWith('/sw.js'))return;
if(url.searchParams.has('casa_update_probe')){event.respondWith(fetch(req,{cache:'no-store'}));return}
if(url.pathname.endsWith('/simulador-circulacao.html')){event.respondWith(fetch(req,{cache:'no-store'}));return}
if(req.mode==='navigate'){const key=ROOT+'index.html';event.respondWith(fetch(req,{cache:'no-store'}).then(async res=>{if(res.ok){const c=await caches.open(CACHE);await c.put(key,res.clone())}return res}).catch(async()=>await caches.match(key)||new Response('Sem conexão. Abra o app com internet primeiro.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})));return}
event.respondWith(fetch(req,{cache:'no-store'}).then(async res=>{if(res.ok){const c=await caches.open(CACHE);await c.put(req,res.clone())}return res}).catch(()=>caches.match(req).then(r=>r||Response.error())))});

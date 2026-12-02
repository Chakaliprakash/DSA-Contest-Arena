const CACHE='dsa-arena-shell-v1';
const SHELL=['/','/index.html','/favicon.svg','/manifest.webmanifest'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 if(url.pathname==='/data/problems.json')return;
 if(url.pathname==='/data/contests.json'){
  event.respondWith(fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy))}return response}).catch(()=>caches.match(request)));
  return;
 }
 if(request.mode==='navigate'){
  event.respondWith(fetch(request).catch(()=>caches.match('/index.html')));
  return;
 }
 if(SHELL.includes(url.pathname)||url.pathname.startsWith('/assets/')){
  event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{if(response.ok&&url.pathname.startsWith('/assets/')){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy))}return response})));
 }
});
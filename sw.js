const CACHE='major-value-v0.2.1';
const base=new URL(self.registration.scope);
const assets=['./','./index.html','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets.map(x=>new Request(new URL(x,base),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('major-value-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
 const nav=req.mode==='navigate',refresh=u.searchParams.has('mv_refresh');
 if(refresh&&!nav){event.respondWith(fetch(req,{cache:'no-store'}));return;}
 const canonical=nav?new URL('./index.html',base).href:req;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const response=await fetch(req,nav?{cache:'no-store'}:{});
   if(response.ok){try{await cache.put(canonical,response.clone())}catch{}}
   return response;
  }catch{
   return await cache.match(canonical)||Response.error();
  }
 })());
});

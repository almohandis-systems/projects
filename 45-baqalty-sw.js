const CACHE='45-baqalty-v3';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{try{const ks=await caches.keys();await Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)));}catch(err){}await self.clients.claim();})())});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  if(req.mode==='navigate'){
    e.respondWith(fetch(req,{cache:'no-store'}).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c)).catch(()=>{});return r;})
      .catch(()=>caches.match(req).then(h=>h||Response.error())));
    return;
  }
  if(new URL(req.url).origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(req); if(hit)return hit;
    try{const r=await fetch(req); if(r&&r.ok)c.put(req,r.clone()); return r;}catch(err){return hit||Response.error();}
  }));
});

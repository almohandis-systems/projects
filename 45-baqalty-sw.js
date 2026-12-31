const CACHE='45-baqalty-v4';
const OWN='45-baqalty-';
const PRECACHE=['./45-baqalty.html','./45-baqalty-manifest.json','./45-baqalty-icon-192.png','./45-baqalty-icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    try{const c=await caches.open(CACHE);await c.addAll(PRECACHE);}catch(err){}
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    try{
      const ks=await caches.keys();
      // نمسح نسخنا القديمة بس — كاش التطبيقات التانية على نفس الجهاز يفضل زى ما هو
      await Promise.all(ks.filter(k=>k.indexOf(OWN)===0 && k!==CACHE).map(k=>caches.delete(k)));
    }catch(err){}
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  if(req.mode==='navigate'){
    e.respondWith(fetch(req,{cache:'no-store'}).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c)).catch(()=>{});return r;})
      .catch(async()=>{
        // ندور فى كل الكاشات (مش كاش التطبيق ده بس) عشان الريفريش أوفلاين يشتغل
        const hit=await caches.match(req);
        return hit || (await caches.match('45-baqalty.html')) || Response.error();
      }));
    return;
  }
  if(new URL(req.url).origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(req); if(hit)return hit;
    try{const r=await fetch(req); if(r&&r.ok)c.put(req,r.clone()); return r;}catch(err){return (await caches.match(req))||Response.error();}
  }));
});

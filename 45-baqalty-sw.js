const CACHE='45-baqalty-v30';
const OWN='45-baqalty-';
const PAGE='./45-baqalty.html';
const PRECACHE=['./salma-voice.js','./45-baqalty.html','./45-baqalty-manifest.json','./45-baqalty-icon-192.png','./45-baqalty-icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{ try{const c=await caches.open(CACHE);await c.addAll(PRECACHE);}catch(err){} await self.skipWaiting(); })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    try{ const ks=await caches.keys(); await Promise.all(ks.filter(k=>k.indexOf(OWN)===0 && k!==CACHE).map(k=>caches.delete(k))); }catch(err){}
    await self.clients.claim();
    try { const cs = await self.clients.matchAll({ type: 'window' }); cs.forEach(function (c) { try { c.postMessage({ type: 'updated', cache: CACHE }); } catch (e) {} }); } catch (e) {}
  })());
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(req.mode==='navigate'){
    const path=url.pathname;
    const mine = url.origin===location.origin && path.indexOf('/45-baqalty.html')>=0;
    e.respondWith(fetch(req,{cache:'no-store'}).then(r=>{ if(mine){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c)).catch(()=>{});} return r; })
      .catch(async()=>{
        const hit=await caches.match(req,{ignoreSearch:true});
        if(hit) return hit;
        if(mine){ const own=await caches.match(PAGE); if(own) return own; }
        return new Response('<!doctype html><meta charset="utf-8"><div style="font-family:system-ui;padding:24px;text-align:center">مفيش نت — افتح التطبيق تانى لما النت يرجع</div>',{status:200,headers:{'content-type':'text/html; charset=utf-8'}});
      }));
    return;
  }
  if(url.origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(req); if(hit)return hit;
    try{const r=await fetch(req); if(r&&r.ok)c.put(req,r.clone()); return r;}catch(err){return (await caches.match(req,{ignoreSearch:true}))||Response.error();}
  }));
});

const CACHE='49-madar-v30';
let MANIFEST=null;
self.addEventListener('message',e=>{
  const d=e.data||{};
  if(d.type==='manifest'&&d.json){ MANIFEST=d.json;
    caches.open(CACHE).then(c=>c.put(new Request('__dyn-manifest'),new Response(JSON.stringify(d.json),{headers:{'content-type':'application/manifest+json'}}))).catch(()=>{});
  }
});
self.addEventListener('install',e=>{e.waitUntil((async()=>{try{const c=await caches.open(CACHE);const list=['./salma-voice.js','./49-madar.html','./49-madar.js','./49-madar.css','./49-madar.woff2','./49-madar-manifest.json'];for(const u of list){try{const r=await fetch(new Request(u,{cache:'reload'}));if(r&&r.ok)await c.put(u,r);}catch(err){}}}catch(err){}await self.skipWaiting();})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{await self.clients.claim(); try { const cs = await self.clients.matchAll({ type: 'window' }); cs.forEach(function (c) { try { c.postMessage({ type: 'updated', cache: CACHE }); } catch (err) {} }); } catch (err) {}})())});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin===location.origin&&/49-madar-manifest\.json$/.test(u.pathname)){
    e.respondWith((async()=>{
      if(!MANIFEST){ try{ const c=await caches.open(CACHE); const r=await c.match(new Request('__dyn-manifest')); if(r) MANIFEST=await r.json(); }catch(err){} }
      if(MANIFEST) return new Response(JSON.stringify(MANIFEST),{headers:{'content-type':'application/manifest+json','cache-control':'no-store'}});
      return fetch(req);
    })());
    return;
  }
  if(req.mode==='navigate'){
    e.respondWith(fetch(req,{cache:'no-store'}).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c)).catch(()=>{});return r;})
      .catch(async()=>{const h=await caches.match(req,{ignoreSearch:true}); if(h) return h; return new Response('<!doctype html><meta charset="utf-8"><div style="font-family:system-ui;padding:24px;text-align:center">مفيش نت — افتح التطبيق تانى لما النت يرجع</div>',{status:200,headers:{'content-type':'text/html; charset=utf-8'}});}));
    return;
  }
  if(new URL(req.url).origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    try{
      const r=await fetch(new Request(req,{cache:'no-store'}));
      if(r&&r.ok){ c.put(req,r.clone()).catch(()=>{}); }
      return r;
    }catch(err){
      return (await c.match(req))||(await caches.match(req,{ignoreSearch:true}))||Response.error();
    }
  }));
});

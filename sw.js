/* AppNest store SW — network-first (the catalog changes often), offline fallback, own caches only,
   cleans "redirected" page responses (Cloudflare pretty URLs). */
const CACHE='appnest-store-v6';
const FILES=['./','./manifest.json','./icon-192.png','./icon-512.png','./logo.svg','./guide.js','./fonts/fonts.css','./fonts/heebo-hebrew-wght-normal.woff2','./fonts/heebo-latin-wght-normal.woff2','./fonts/syne-latin-wght-normal.woff2'];
function cleanNav(r){ if(!r||!r.redirected) return r; return r.blob().then(b=>new Response(b,{status:r.status,statusText:r.statusText,headers:r.headers})); }
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(FILES.map(p=>fetch(new Request(p,{cache:'reload'})).then(r=>{ if(r&&r.ok) return c.put(p,r); })))).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('appnest-store-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url); const home=req.mode==='navigate'&&/\/(index\.html)?$/.test(url.pathname); if(url.origin!==self.location.origin) return;
  e.respondWith(fetch(req).then(r=>{ if(r&&r.ok){ const cp=r.clone(); caches.open(CACHE).then(c=>c.put(home?'./':req,cp)); } return r; })
    .catch(()=>caches.match(home?'./':req).then(r=>r||(req.mode==='navigate'?caches.match('./'):r)).then(r=>cleanNav(r)||(req.mode==='navigate'?new Response('<h2 style="font-family:sans-serif;text-align:center;margin-top:40vh;color:#c9973a;background:#080808">אין חיבור — נסה שוב</h2>',{headers:{'content-type':'text/html; charset=utf-8'}}):Response.error()))));
});

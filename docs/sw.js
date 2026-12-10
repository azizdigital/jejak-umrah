/* Jejak Umrah service worker — dijana oleh build_pwa.py */
const BUILD='1.0.235b6a';
const CORE_CACHE='ju-core-'+BUILD, MEDIA_CACHE='ju-media';
const CORE=["./", "index.html", "manifest.webmanifest", "assets.json", "version.json", "fonts/fraunces-latin-500-normal.woff2", "fonts/fraunces-latin-700-normal.woff2", "fonts/fraunces-latin-500-italic.woff2", "fonts/source-sans-3-latin-400-normal.woff2", "fonts/source-sans-3-latin-400-italic.woff2", "fonts/source-sans-3-latin-600-normal.woff2", "fonts/source-sans-3-latin-700-normal.woff2", "fonts/ibm-plex-mono-latin-500-normal.woff2", "fonts/ibm-plex-mono-latin-600-normal.woff2", "fonts/amiri-arabic-400-normal.woff2", "fonts/amiri-arabic-700-normal.woff2", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png"];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CORE_CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil((async()=>{ for(const k of await caches.keys()) if(k.startsWith('ju-core-') && k!==CORE_CACHE) await caches.delete(k); await self.clients.claim(); })()); });
self.addEventListener('message',e=>{ if(e.data==='SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('notificationclick',e=>{ e.notification.close(); e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():self.clients.openWindow('./'))); });
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url); if(url.origin!==location.origin) return;
  const p=url.pathname;
  if(/\/(assets|version)\.json$/.test(p)){ e.respondWith(fetch(req,{cache:'no-store'}).catch(()=>caches.match(req,{ignoreSearch:true}))); return; }
  if(/\/foto\//.test(p)){
    e.respondWith((async()=>{ const c=await caches.open(MEDIA_CACHE); const hit=await c.match(req,{ignoreSearch:true,ignoreVary:true}); if(hit) return hit;
      try{ const r=await fetch(req); if(r.ok && r.status===200) c.put(new Request(url.pathname),r.clone()); return r; }catch(x){ return new Response('',{status:504}); } })()); return;
  }
  if(req.mode==='navigate'){ e.respondWith(caches.match('index.html',{cacheName:CORE_CACHE}).then(r=>r||fetch(req)).catch(()=>caches.match('./'))); return; }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req)));
});

/* =====================================================================
   Service worker de Mi Semana
   Estrategia: precaché versionada de toda la app (cache-first).
   Para publicar una versión nueva basta con cambiar VERSION: el navegador
   detecta el cambio, descarga la nueva caché y la app muestra
   «Nueva versión disponible · Actualizar».
   ===================================================================== */
const VERSION='mi-semana-v2.4.0';
const ASSETS=[
  './','./index.html','./manifest.json','./css/styles.css',
  './js/store.js','./js/core.js','./js/planner.js','./js/training.js','./js/balance.js','./js/demo.js',
  './js/ui.js','./js/views.js','./js/import.js','./js/sheets.js','./js/actions.js','./js/guide.js','./js/daily.js','./js/plan.js','./js/pwa.js','./js/main.js',
  './icons/icon.svg','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png'
];

self.addEventListener('install',e=>{
  // cache:'reload' evita recoger copias viejas de la caché HTTP (GitHub Pages cachea 10 min)
  e.waitUntil(caches.open(VERSION).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mi-semana-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  if(req.mode==='navigate'){
    // la app es de una sola página: cualquier navegación sirve index.html desde la caché
    e.respondWith(caches.open(VERSION).then(c=>c.match('./index.html')).then(r=>r||fetch(req)).catch(()=>fetch(req)));
    return;
  }
  e.respondWith(caches.open(VERSION).then(c=>c.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req).then(res=>{
    if(res&&res.ok&&res.type==='basic')c.put(req,res.clone());return res}))));
});

// Service worker du Complomètre.
// La page (index.html) : réseau d'abord, pour avoir toujours la dernière version ; copie en mémoire si pas de réseau.
// Le reste (icônes, polices) : copie en mémoire d'abord, mise à jour en arrière-plan.
const C="complometre-v2";
const CORE=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const keep=(req,res)=>{if(res&&(res.ok||res.type==="opaque")){const cp=res.clone();caches.open(C).then(c=>c.put(req,cp))}return res};
self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET")return;
  if(req.mode==="navigate"){
    e.respondWith(fetch(req).then(r=>keep(req,r)).catch(()=>caches.match(req).then(h=>h||caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(req).then(hit=>{
    const net=fetch(req).then(r=>keep(req,r)).catch(()=>hit);
    return hit||net;
  }));
});

const CACHE="hanzi-v5",FONTS="hanzi-fonts";
const SHELL=["./","index.html","style.css","app.js","words.js","pics.js","game.js","hero.js","hanzi-writer.min.js","strokes.json","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable.png","apple-touch-icon.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("hanzi-")&&n!==CACHE&&n!==FONTS).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET")return;
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!font&&u.origin!==location.origin)return;
  // Beri dari cache dahulu (luar talian), kemudian kemas kini cache di belakang tabir.
  const net=fetch(r).then(res=>{
    if(res.ok||res.type==="opaque"){const copy=res.clone();caches.open(font?FONTS:CACHE).then(c=>c.put(r,copy))}
    return res;
  });
  e.respondWith(caches.match(r,{ignoreSearch:!font}).then(hit=>hit||net));
  e.waitUntil(net.catch(()=>{}));
});

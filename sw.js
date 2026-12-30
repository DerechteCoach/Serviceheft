// Hält die App offline bereit. Mit Internet kommt ein Update beim nächsten Start an.
const C='serviceheft-v2',FILES=['./','index.html','manifest.webmanifest','icon.png','icon-192.png','icon-maskable.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('serviceheft-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok)c.put(r,res.clone());return res});
    if(!hit)return net;
    e.waitUntil(net.catch(()=>{}));
    // Die Seite selbst kommt frisch aus dem Netz, ohne Netz oder bei langsamem Netz die gespeicherte
    if(r.mode==='navigate')return Promise.race([net.then(res=>res.ok?res:hit,()=>hit),new Promise(done=>setTimeout(()=>done(hit),2500))]);
    return hit;
  }));
});

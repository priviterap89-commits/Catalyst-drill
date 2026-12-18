/* Catalyst drill offline support. The page is fetched fresh when online (so updates show up at once)
   and served from the cache when offline. Icons and the manifest come from the cache. */
const CACHE="catalyst-drill-v1";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  if(r.mode==="navigate"){
    e.respondWith((async()=>{const c=await caches.open(CACHE);
      try{const net=await Promise.race([fetch(r,{cache:"no-cache"}),new Promise((_,no)=>setTimeout(()=>no(new Error("slow")),4000))]);
        if(net.ok){c.put("index.html",net.clone());return net}throw new Error("bad")}
      catch(err){return (await c.match("index.html"))||(await c.match("./"))||Response.error()}})());
    return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(net=>{if(net.ok){const cp=net.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return net})))});

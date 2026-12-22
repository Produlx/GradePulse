import { readdirSync, writeFileSync } from "node:fs";
const urls = [
  "/",
  "/index.html",
  "/192.png",
  "/512.png",
  "/app.webmanifest",
  ...readdirSync("dist/assets").map((x) => "/assets/" + x),
];
writeFileSync(
  "dist/sw.js",
  `
const key='gradepulse-${Date.now()}'
self.oninstall = event => event.waitUntil(
  caches.open(key).then(cache => cache.addAll(${JSON.stringify(urls)}.map(url=>new Request(url,{cache:'reload'}))))
    .then(()=>self.skipWaiting())
)
self.onactivate = event => event.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('gradepulse-')&&k!==key).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
)
self.onfetch = event => {
  const request=event.request
  if(request.method!=='GET'||new URL(request.url).origin!==location.origin)return
  event.respondWith((async()=>{
    const cache=await caches.open(key)
    if(request.mode==='navigate'){
      try {
        const response=await fetch(request,{cache:'no-store'})
        if(response.status<500)return response
      } catch {}
      return await cache.match('/',{ignoreVary:true}) || Response.error()
    }
    return await cache.match(request,{ignoreVary:true}) || fetch(request)
  })())
}
`,
);

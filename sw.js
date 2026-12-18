// Cache this public reader only. Do not intercept GitHub, private input or arbitrary URLs.
const prefix='life-windows-static-'+self.registration.scope+'-'
const key=prefix+'1939c800e362c4f4'
const pages=['./','./index.html','./assets/cover.jpg','./assets/icon.svg','./manifest.webmanifest','./en/','./en/index.html','./assets/cover-en.jpg','./en/manifest.webmanifest'].map(p=>new URL(p,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(cache=>cache.addAll(pages)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!pages.includes(e.request.url))return
  e.respondWith((async()=>{
    const cache=await caches.open(key)
    try{
      const r=await fetch(e.request)
      if(r.ok&&!r.redirected)await cache.put(e.request,r.clone())
      if(r.ok||r.status<500)return r
    }catch{}
    return (await cache.match(e.request))||Response.error()
  })())
})

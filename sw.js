const prefix='satkit-'+self.registration.scope+'-'
const name=prefix+'1'
const home=new URL('./',self.registration.scope).href
const files=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(path=>new URL(path,home).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(name)
 await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 url.search=''
 const key=url.href===home+'index.html'?home:url.href
 if(!files.includes(key))return
 event.respondWith((async()=>{
  const cache=await caches.open(name)
  try{
   const res=await fetch(req,{cache:'no-cache'})
   if(res.ok&&!res.redirected){
    await cache.put(key,res.clone()).catch(()=>{})
    return res
   }
   return (await cache.match(key))||res
  }catch{
   return (await cache.match(key))||Response.error()
  }
 })())
})

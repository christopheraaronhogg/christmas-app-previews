const CACHE = 'ridge-1dd9c10da7d4c224'
const FILES = ["./app.js","./book.js","./compass.svg","./family.js","./guide.js","./icon-192.png","./icon-512.png","./icons.js","./index.html","./knots.js","./local.json","./manifest.webmanifest","./manual.css","./math.js","./ridge.js","./search.js","./sources.js","./storage.js","./tools.js","./volumes/01-scripture-stewardship.json","./volumes/02-water-sanitation.json","./volumes/03-growing-homestead.json","./volumes/04-hunting-fishing-meat.json","./volumes/05-food-preservation-foraging.json","./volumes/06-regional-catastrophe.json","./volumes/07-power-comms-fieldcraft.json","./volumes/08-austere-medicine.json"]
const base=new URL('./',self.location.href)
const prefix='ridge-manual:'+base.pathname+':'
const key=prefix+CACHE
const urls=FILES.map(path=>new URL(path==='./index.html'?'./':path,base).href)
const download=(cache,paths)=>cache.addAll(paths.map(url=>new Request(url,{cache:'reload'})))

self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key)
 await download(cache,urls)
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim()
 for(const name of await caches.keys()){
  if(name.startsWith(prefix)&&name!==key)await caches.delete(name)
 }
})()))
self.addEventListener('message',event=>{
 if(event.data==='verify')event.waitUntil((async()=>{
  try{
   const cache=await caches.open(key)
   const hits=await Promise.all(urls.map(url=>cache.match(url)))
   const missing=urls.filter((_,i)=>!hits[i]?.ok)
   if(missing.length)await download(cache,missing)
   event.ports[0].postMessage(true)
  }catch{event.ports[0].postMessage(false)}
 })())
})
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 url.search=''
 url.hash=''
 const path=url.href===new URL('./index.html',base).href?base.href:url.href
 if(!urls.includes(path))return
 event.respondWith((async()=>{
  const cache=await caches.open(key)
  return await cache.match(path)||fetch(event.request)
 })())
})

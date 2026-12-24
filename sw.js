// One page only. Each release gets a new cache scoped to this game's folder.
const root=self.registration.scope;
const prefix='booty-beat:'+new URL(root).pathname+':page:';
const build='b8883dfee57f00',name=prefix+build;
const matches=async res=>res.ok&&res.url===root&&(await res.clone().text()).includes('name="game-build" content="'+build+'"');
self.addEventListener('install',event=>event.waitUntil((async()=>{
 let page=await fetch(root,{cache:'force-cache'});
 if(!await matches(page))page=await fetch(root,{cache:'reload'});
 if(!await matches(page))throw Error('Waiting for matching release');
 const cache=await caches.open(name);
 await cache.put(root,page);
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)));
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.mode!=='navigate'||req.method!=='GET'||req.url!==root)return;
 event.respondWith((async()=>{
  try{
   const hit=await caches.match(root,{cacheName:name});
   if(hit)return hit
  }catch{}
  const page=await fetch(req);
  // Storage can be evicted while this worker is still installed.
  try{
   if(await matches(page))await (await caches.open(name)).put(root,page.clone())
  }catch{}
  return page
 })())
});

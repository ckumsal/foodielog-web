// Cache only this trip. No credentials, API calls, query strings or invitation links.
const prefix='fl-japan-27-', cacheName=prefix+'v1';
const packs=Array.from({length:6},(_,i)=>'photos-'+i+'.json');
const files=['/japan', ...['guide.js','guide.css','lines.js','site.webmanifest','icon-180.png','icon-192.png','icon-512.png',...packs].map(s=>'/japan-kit/'+s)];
async function download(){
 const cache=await caches.open(cacheName);
 let next=0;
 async function worker(){
  while(next<files.length){
   const path=files[next++];
   const res=await fetch(path,{cache:'no-store',credentials:'omit',redirect:'error'});
   if(!res.ok) throw Error(path);
   if(path==='/japan' && !(await res.clone().text()).includes('/japan-kit/guide.js')) throw Error('guide');
   if(path.endsWith('.json'))await res.clone().json();
   await cache.put(path,res);
  }
 }
 await Promise.all([worker(),worker(),worker()]);
}
self.addEventListener('install',event=>event.waitUntil(download().then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
})()));
self.addEventListener('message',event=>{
 if(!event.ports[0])return;
 event.waitUntil((async()=>{
  const port=event.ports[0];
  try{
   if(event.data==='refresh')await download();
   const cache=await caches.open(cacheName);
   const paths=new Set((await cache.keys()).map(k=>new URL(k.url).pathname));
   port.postMessage({ready:files.every(f=>paths.has(f))});
  }catch{port.postMessage({ready:false})}
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 const path=url.pathname==='/japan/'?'/japan':url.pathname;
 if(!files.includes(path))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  const found=await cache.match(path);
  if(found)return found;
  const res=await fetch(path,{credentials:'omit',redirect:'error'});
  if(res.ok)await cache.put(path,res.clone());
  return res;
 })());
});

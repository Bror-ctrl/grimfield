// Lets Grimfield be installed and start without internet. It always asks the server for the newest page first and uses the
// saved copy only when there is no connection, because friends can only play together on the same version.
const STORE='grimfield-page',PAGE=new URL('./',self.location).href;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(newest().catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function newest(){const r=await fetch(PAGE,{cache:'no-cache'});if(!r.ok)throw new Error(r.status);const c=await caches.open(STORE);await c.put(PAGE,r.clone());return r}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);u.hash=u.search='';
  if(e.request.mode!=='navigate'||u.href!==PAGE&&u.href!==PAGE+'index.html')return;
  e.respondWith(newest().catch(async()=>await(await caches.open(STORE)).match(PAGE)||Response.error()))});

const cache32='m32-apertura-v1';
const base=new URL('./',self.location.href).href;
self.addEventListener('install',e=>e.waitUntil(caches.open(cache32).then(c=>c.add(base+'index.html'))));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||r.mode!=='navigate'||![base,base+'index.html'].includes(r.url))return;
 e.respondWith(fetch(r).catch(async()=> (await caches.open(cache32)).match(base+'index.html').then(v=>v||Response.error())));
});
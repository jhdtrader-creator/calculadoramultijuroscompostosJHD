/* JHD PROBA-ACTION - funcionamento offline.
   Com internet: busca a versão publicada mais recente. Sem internet: usa a cópia salva. */
const CACHE='jhd-power-v3';
const FILES=['manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/favicon-48.png'];
const HOME=new URL('./',self.location).href;
/* só aceita a página do próprio app (nunca uma tela de erro ou de site pausado) */
async function appPage(r){return r&&r.ok&&(await r.clone().text()).includes("'jhd_lic'")}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);
 const r=await fetch(HOME,{cache:'reload'});if(!await appPage(r))throw new Error('app indisponivel');
 await c.put(HOME,r);await c.addAll(FILES);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('jhd-power-')&&k!==CACHE)await caches.delete(k);
 await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
 if(q.method!=='GET'||u.origin!==self.location.origin||u.searchParams.has('nv'))return;
 const isHome=q.mode==='navigate'&&(u.pathname===new URL(HOME).pathname||u.pathname.endsWith('/index.html'));
 if(isHome){e.respondWith((async()=>{const c=await caches.open(CACHE),saved=await c.match(HOME);
   const net=(async()=>{const r=await fetch(HOME,{cache:'no-cache'});if(await appPage(r)){await c.put(HOME,r.clone());return r}return saved||r})();
   if(!saved)return net;
   e.waitUntil(net.catch(()=>{}));
   return Promise.race([net.catch(()=>saved),new Promise(ok=>setTimeout(()=>ok(saved),7000))])})());return}
 e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>r||fetch(q)))});

/* Aposenta o app instalado no endereço antigo e leva o aluno ao endereço novo. */
const NOVO='https://jhdtrader-creator.github.io/gestor-jhd-proba-action/';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())await caches.delete(k);
 const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 await self.registration.unregister();
 cs.forEach(c=>{try{c.navigate(NOVO)}catch(_){}})})()));

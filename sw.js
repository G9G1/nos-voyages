/* Nos voyages : fonctionne hors ligne (pages, scripts, données déjà consultées, tuiles de carte) */
const C='nv-b24fd90a97';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='nv-docs'&&x!=='nv-map').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const SKIP=/tiles\.openfreemap|firestore\.googleapis|identitytoolkit|securetoken|googleapis\.com\/identity|google-analytics/;
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||SKIP.test(r.url))return;
  const u=new URL(r.url),same=u.origin===location.origin;
  // pages et données : réseau d'abord, sinon la copie enregistrée
  const netFirst=()=>(r.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/')?fetch(u.href,{cache:'no-store',credentials:'same-origin'}):fetch(r)).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:r.mode==='navigate'}).then(m=>m||(r.mode==='navigate'?caches.match('./index.html'):Response.error())));
  // scripts versionnés, bibliothèques et tuiles : copie enregistrée d'abord
  const cacheFirst=()=>caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}));
  if(r.mode==='navigate'||u.pathname.endsWith('.html'))return e.respondWith(netFirst());
  if((same&&/\?v=/.test(r.url))||/cdnjs|cdn\.jsdelivr\.net\/npm\/maplibre|gstatic\.com\/firebasejs|tile\.openstreetmap/.test(r.url))return e.respondWith(cacheFirst());
  e.respondWith(netFirst());
});

self.addEventListener('notificationclick',e=>{e.notification.close();const h=(e.notification.data&&e.notification.data.h)||'';e.waitUntil(clients.matchAll({type:'window'}).then(cs=>{for(const c of cs){if(c.url.includes('/nos-voyages/')){c.focus();c.navigate&&c.navigate('./'+h);return}}return clients.openWindow('./'+h)}))});

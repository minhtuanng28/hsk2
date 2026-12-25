const C='academy-v49';
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(cache=>cache.addAll(['./','./ban-duyet-bai.js?v=12','./chia-se-nhom.js?v=3','./mkt-room.mjs?v=3','./mkt-room.css?v=2','../the-gioi/three.module.min.js'])).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('academy-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(/\.(png|webmanifest|ico|svg)$/.test(u.pathname))return;
  if(u.origin===location.origin&&u.pathname.endsWith('/the-gioi/three.module.min.js')){e.respondWith(caches.open(C).then(async c=>(await c.match(e.request))||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r})));return}
  if(u.origin===location.origin&&u.pathname.includes('/academy/')){
    e.respondWith(fetch(e.request).then(r=>{if(!r.ok||r.status===206)return r;const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.open(C).then(async cache=>(await cache.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'&&await cache.match('./'))||Response.error())));
  }
});
self.addEventListener('push',e=>{let p={};try{p=e.data?e.data.json():{}}catch(_){p={data:{body:e.data?e.data.text():''}}}
 const d=Object.assign({},p.notification||{},p.data||{});const title=d.title||'Học viện của Tuấn';
 e.waitUntil(self.registration.showNotification(title,{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'acad',renotify:true,data:{link:d.link||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const link=(e.notification.data&&e.notification.data.link)||'./';
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.includes('/academy/')&&'focus' in c){if(link.includes('room=')&&c.navigate)c.navigate(link).catch(()=>{});return c.focus()}}return self.clients.openWindow(link)}))});

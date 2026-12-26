const C='tu300-v2',F='tu300-fonts';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./noi.js','./scenes.js','./scenes2.js','./am.js','./ngan.json','./ngan2.json','./manifest.webmanifest','./icon-192.png'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>/^tu300-v\d+$/.test(k)&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);
 // phông chữ và Firebase SDK có số phiên bản trong địa chỉ: lấy bản đã lưu trước để mở được khi mất mạng
 if(/^(fonts\.(googleapis|gstatic)\.com)$/.test(u.host)||(u.host==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))){e.respondWith(caches.open(F).then(async c=>(await c.match(e.request))||fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r})));return}
 if(u.origin!==location.origin||!u.pathname.includes('/tu/'))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&r.status!==206){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.open(C).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'&&await c.match('./'))||Response.error())))});

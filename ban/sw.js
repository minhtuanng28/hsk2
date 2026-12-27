/* Bộ nhớ ngoại tuyến của Bàn Mintun. Đổi mã bản PB mỗi lần đưa bản mới lên: chạy `node tools/dong-goi.mjs`. */
const PB = 'ban-f7a0233929';
const TEP = ["./","./ban.css","./fonts/ban-400.woff","./fonts/ban-500.woff","./fonts/ban-600.woff","./fonts/ban-700.woff","./fonts/ban-d600.woff","./fonts/ban-d700.woff","./img/apple-touch-icon.png","./img/bat-ngo.webp","./img/cuoi.webp","./img/favicon-64.png","./img/icon-192.png","./img/icon-512.png","./img/icon-maskable-512.png","./img/logo.webp","./img/ngan.webp","./img/nghi.webp","./img/ranh.webp","./img/thich.webp","./js/board.js","./js/charts.js","./js/cloud.js","./js/data.js","./js/demo.js","./js/focus.js","./js/han.js","./js/icons.js","./js/install.js","./js/layout.js","./js/main.js","./js/motion.js","./js/notes.js","./js/palette.js","./js/parse.js","./js/sky.js","./js/standby.js","./js/stats.js","./js/store.js","./js/tasks.js","./js/ui.js","./js/util.js","./js/webs.js","./js/widgets.js","./manifest.webmanifest"];
self.addEventListener('install', e => { e.waitUntil(caches.open(PB).then(c => c.addAll(TEP.map(u => new Request(u, { cache: 'reload' })))).then(() => (self.registration.active ? null : self.skipWaiting()))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => /^ban-/.test(k) && k !== PB && k !== 'ban-tu').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'moi') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('/hsk2/words.json')) return e.respondWith(caches.open('ban-tu').then(async c => { const m = await c.match(r, { ignoreSearch: true }), n = fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x; }); if (m) { n.catch(() => { }); return m; } return n; }));
  if (!u.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  e.respondWith(caches.open(PB).then(async c => { const m = await c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true }); return m || fetch(r); }));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(L => (L[0] ? L[0].focus() : self.clients.openWindow('./')))); });

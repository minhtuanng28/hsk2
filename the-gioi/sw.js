/* Thị trấn Hán ngữ: mạng trước, mất mạng thì dùng bản đã lưu */
const C = 'the-gioi-v7', SHELL = ['./', './chinh.js', '../am-thanh.js', './canh.js', './tay-ho.js', './dem-tuyet.html', './tuyet.js', './du-lieu-tuyet.js', './chuyen-tuyet.js', './nhan-vat.js', './du-lieu.js', './giao-trinh.js', './nhiem-vu.js', './chuyen.js', './bai-khoa-3.json', '../hsk3-sau.json', './three.module.min.js', '../words.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('the-gioi-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return; const u = new URL(e.request.url);
  const own = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com/.test(u.host); if (!own && !font) return;
  const hit = () => caches.open(C).then(c => c.match(e.request, {ignoreSearch: true})), net = () => fetch(e.request).then(r => { if (r.ok && r.status !== 206){ const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; });
  /* thư viện 3D và phông chữ không đổi: lấy bản đã lưu trước */
  if (font || /three\.module/.test(u.pathname)) e.respondWith(hit().then(r => r || net())); else e.respondWith(net().catch(() => hit().then(r => r || (e.request.mode === 'navigate' ? caches.open(C).then(c => c.match('./')) : Response.error()))));
});

const V = 'hsk-v30';
const SHELL = ['./', './index.html', './en.html', './am-thanh.js', './hsk3-sau.json', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^hsk-v\d+$/.test(k) && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // app: mạng trước để lấy bản mới, mất mạng thì dùng bản đã lưu
  if (url.origin === location.origin) {
    // Mỗi ứng dụng con có service worker và bộ nhớ đệm riêng.
    const scope = new URL(self.registration.scope).pathname;
    if (!url.pathname.startsWith(scope) || url.pathname.slice(scope.length).includes('/')) return;
    // Ghi âm không đổi: lấy bản đã lưu trước, giữ qua các lần cập nhật app
    if (/audio-\d\.json$/.test(url.pathname)){ e.respondWith(caches.open('hsk-audio-1').then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))); return; }
    e.respondWith(fetch(e.request).then(r => { if (!r.ok || r.status === 206) return r; const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.open(V).then(async cache => {
      const hit = await cache.match(e.request, {ignoreSearch:true});
      if (hit) return hit;
      if (e.request.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
      return Response.error();
    })));
  } else if (/fonts\.(googleapis|gstatic)\.com/.test(url.host)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(e.request, cp)); return res; })));
  }
});

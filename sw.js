const VER = 'v1';               // با هر انتشار مهم، این عدد را بالا ببرید (v2, v3, ...)
const CORE = 'catalog-core-' + VER;
const RUNTIME = 'catalog-rt-' + VER;
const ASSETS = ['./', 'index.html', 'style.css', 'data.js', 'app.js', 'theme.js', 'manifest.json',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CORE)
      .then(c => Promise.allSettled(ASSETS.map(a => c.add(a))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CORE && k !== RUNTIME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // فایل‌های خود سایت: اول شبکه (همیشه تازه)، اگر آفلاین بود از کش
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CORE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() =>
        caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : null) || Response.error())
      )
    );
    return;
  }
  // فونت (CDN): اول کش
  if (url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(RUNTIME).then(c => c.put(req, copy)); }
        return res;
      }))
    );
  }
});

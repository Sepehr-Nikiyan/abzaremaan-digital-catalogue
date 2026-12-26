const VER = 'v7.1.23';
const CORE = 'catalog-core-' + VER;
const RUNTIME = 'catalog-rt-' + VER;
const ASSETS = ['./', 'index.html', 'catalog.json', 'assets/css/main.css', 'assets/css/00-fonts.css', 'assets/css/01-base.css', 'assets/css/02-header.css', 'assets/css/03-components.css',
  'assets/css/04-hero-stats.css', 'assets/css/05-catalog.css', 'assets/css/06-product.css', 'assets/css/07-tools.css',
  'assets/css/08-search-footer-nav.css', 'assets/css/09-responsive-print.css', 'assets/css/10-patches.css', 'assets/css/11-motion.css', 'assets/js/main.js', 'assets/js/router.js', 'assets/js/events.js',
  'assets/js/theme-init.js', 'manifest.json', 'favicon.ico', 'icons/favicon-16x16.png', 'icons/favicon-32x32.png',
  'icons/pwa-icon-rounded-192.png', 'icons/pwa-icon-rounded-512.png', 'assets/js/core/dom.js', 'assets/js/core/format.js', 'assets/js/core/storage.js', 'assets/js/core/catalog.js', 'assets/js/core/state.js', 'assets/js/core/url.js','assets/js/pwa/install.js','assets/js/ui/reveal.js','assets/js/ui/snap.js','assets/js/core/safe.js','assets/js/ui/inquiry.js','assets/js/ui/icons.js','assets/js/ui/visual.js','assets/js/ui/toast.js','assets/js/ui/theme.js','assets/js/ui/search.js','assets/js/ui/cmpbar.js','assets/js/ui/chrome.js','assets/js/ui/components.js','assets/js/ui/hero.js',
  'assets/js/pages/home.js', 'assets/img/homepage-cover-compress.webp', 'assets/js/pages/categories.js', 'assets/js/pages/products.js',
  'assets/js/pages/product.js', 'assets/js/pages/finder.js', 'assets/js/pages/compare.js',
  'assets/js/pages/favorites.js', 'assets/js/pages/about.js', 'assets/js/pages/notfound.js'];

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
    return;
  }
  if (url.hostname === 'raw.githubusercontent.com' &&
      url.pathname.startsWith('/Sepehr-Nikiyan/abzaremaan-catalogue-data/main/')) {
    e.respondWith(
      fetch(req).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CORE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() =>
        caches.match(req).then(r => r || (url.pathname.endsWith('/catalog.json') ? caches.match('catalog.json') : null) || Response.error())
      )
    );
  }
});

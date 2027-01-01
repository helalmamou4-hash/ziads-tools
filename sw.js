/* service worker: كاش بسيط للصفحات والأيقونات، ومفيش تخزين لملفات الـAPK */
const CACHE = 'ziads-tools-v19';
const CORE = [
  'index.html', 'privacy.html', 'app-motasfa7.html',
  'site.css', 'site-old.css', 'app.css', 'site.js', 'language-switch.js', 'languages/en.json', 'manifest.json', 'store-preview.css', 'app-detail.css', 'ads.css',
  'app-salat.html', 'app-shir-2.html', 'app-kameen.html', 'app-dialer.html',
  'app-speed.html', 'app-taqweemi.html', 'app-mushaf.html',
  'app-zaka.html', 'app-neoplayer.html', 'app-khazna.html', 'app-baqti.html',
  'app-scanpdf.html', 'app-status-saver.html', 'app-applock.html', 'app-wa-cleaner.html',
  'icons/kameen.png', 'icons/shir.png', 'icons/salat.png', 'icons/speed.png',
  'icons/taqweemi.png', 'icons/mushaf.png', 'icons/dialer.png',
  'icons/zaka.png', 'icons/neoplayer.png', 'icons/khazna.png', 'icons/baqti.png',
  'icons/scanpdf.png', 'icons/status-saver.png', 'icons/applock.png', 'icons/wa-cleaner.png',
  'icon-192.png', 'icon-512.png', 'icon_192-0f5b328b.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(CORE.map((u) => c.add(new Request(u, {cache: 'reload'})).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.includes('/apk/')) return;
  if (url.pathname.endsWith('.apk')) return;

  const accept = req.headers.get('accept') || '';
  const isHTML = req.mode === 'navigate' || accept.includes('text/html');

  if (isHTML) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await fetch(req);
        if (res && res.ok && res.type === 'basic') cache.put(req, res.clone()).catch(() => {});
        return res;
      } catch (err) {
        const cached = await cache.match(req, {ignoreSearch: true});
        if (cached) return cached;
        const home = await cache.match('index.html');
        if (home) return home;
        return new Response('مفيش نت ومفيش نسخة محفوظة.', {status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}});
      }
    })());
    return;
  }

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req, {ignoreSearch: true});
    const network = fetch(req).then((res) => {
      if (res && res.ok && res.type === 'basic') cache.put(req, res.clone()).catch(() => {});
      return res;
    }).catch(() => null);
    if (cached) return cached;
    const res = await network;
    return res || new Response('', {status: 504});
  })());
});

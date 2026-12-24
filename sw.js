// Keeps the app working without a connection. Network first, so a new version arrives when online.
const NAME = 'stocktake-1';
const FILES = ['./', 'style.css', 'i18n.js', 'store.js', 'app.js', 'vendor/zxing.min.js', 'vendor/exceljs.min.js', 'vendor/xlsx.min.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('stocktake-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open(NAME);
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()).catch(() => {}); return r; });
    net.catch(() => {});
    const saved = await cache.match(e.request, { ignoreSearch: true });
    if (!saved) return net;
    // Weak signal: after 3 seconds use the saved copy.
    return Promise.race([net.catch(() => saved), new Promise(r => setTimeout(r, 3000, saved))]).then(r => r.ok || r.type === 'opaque' ? r : saved);
  })());
});

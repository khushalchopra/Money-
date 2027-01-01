const CACHE = 'money-v21';
const FILES = ['./', './index.html', './manifest.webmanifest', './style.css', './engine.js', './app.js', './widget.js', './fonts/host-grotesk.woff2', './fonts/host-grotesk-ext.woff2', './icon-180.png', './icon-192.png', './icon-512.png'];
// Fetch fresh copies on install, skipping the browser's own cache.
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('money-') && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
// Online: always ask the server for the newest app (no-cache), and keep a copy. Offline: use the copy.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('./index.html'))));
});

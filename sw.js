// Bei jeder Änderung hochzählen (gleich wie APP_VERSION in index.html)
const VERSION = '1.7.0';
const CACHE = 'verwaltung-' + VERSION;
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './favicon-32.png', './icon.svg'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Nur eigene Dateien: erst Netz (immer aktuell), offline aus dem Cache. Firebase-Daten laufen nie über den Cache.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // nur eigene Dateien (nicht die anderen Apps auf derselben Domain, z. B. beim Abfragen ihrer Version)
  if (e.request.method !== 'GET' || u.origin !== location.origin || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});

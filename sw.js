// Mi mes: guarda la app para que abra sin conexión.
// Siempre intenta la versión más nueva y, si no hay internet, usa la guardada.
const CACHE = 'mi-mes-v20';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // Lo de la propia app se pide sin la caché del navegador (GitHub Pages la guarda 10 min) para que las novedades lleguen enseguida.
  const own = new URL(event.request.url).origin === self.location.origin;
  event.respondWith(
    (own ? fetch(event.request, { cache: 'no-cache' }) : fetch(event.request))
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
        return response;
      })
      .catch(() => caches.match(event.request).then((hit) => hit || caches.match('./index.html')))
  );
});

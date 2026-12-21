/* Service worker de GymTracker: deja la app y las imágenes guardadas para usarla sin internet. */
const VERSION = '20261220-9ed03785';
const CORE = 'gym-core-' + VERSION;
const IMG = 'gym-img-v1';
const ARCHIVOS = ["./", "index.html", "motor.js?v=20261220-9ed03785", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png", "fuentes/archivo-latin-ext.woff2", "fuentes/archivo-latin.woff2"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CORE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.indexOf('gym-core-') === 0 && k !== CORE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function primeroCache(nombre, req) {
  return caches.open(nombre).then((c) => c.match(req).then((r) => r || fetch(req).then((resp) => {
    if (resp.ok) c.put(req, resp.clone());
    return resp;
  })));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Apps Script, fotos de Drive, etc.: siempre por red
  if (req.mode === 'navigate') {
    const index = new URL('index.html', self.registration.scope).href;
    e.respondWith(caches.open(CORE).then((c) => c.match(index)).then((r) => r || fetch(req)));
    return;
  }
  if (url.pathname.indexOf('/img/') >= 0) {
    e.respondWith(primeroCache(IMG, req));
    return;
  }
  e.respondWith(caches.open(CORE).then((c) => c.match(req)).then((r) => r || fetch(req)));
});

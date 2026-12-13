// Service worker : application installable et rapide. v30
// - app.js / academie.css (adresses avec ?v=) : servis depuis le cache, puis jamais retéléchargés tant que la version ne change pas ;
// - index.html et le reste : réseau d'abord (une nouvelle version est donc vue dès l'ouverture), cache en secours hors connexion.
const CACHE = 'cvpba-v30';
const FILES = ['./', './index.html', './app.js?v=30', './config.js', './manifest.json', './logo-mark.png', './icon-192.png', './academie.css?v=30'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Firebase passe toujours par le réseau
  const fige = u.searchParams.has('v') || /\.(png|jpg|woff2?)$/.test(u.pathname);
  if (fige) { e.respondWith(caches.match(e.request).then(c => c || fetch(e.request).then(r => { const x = r.clone(); caches.open(CACHE).then(k => k.put(e.request, x)); return r; }))); return; }
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});

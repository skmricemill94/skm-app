/* keeps the app opening without internet; tries the newest version first but never waits more than 3 seconds on a weak signal */
const CACHE = 'skm-app-v62';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-apple.png', './logo.svg', './header-bg.svg', './tamil.woff2', './logo-dark.svg', './h2c.js', './xlsx.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('skm-app-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const net = fetch(e.request).then(r => { if (r && r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; });
  const cached = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'));
  e.respondWith(new Promise(res => {
    let done = false; const t = setTimeout(() => cached().then(r => { if (r && !done) { done = true; res(r); } }), 3000);
    net.then(r => { if (!done) { done = true; clearTimeout(t); res(r); } }).catch(() => cached().then(r => { if (!done) { done = true; clearTimeout(t); res(r || Response.error()); } }));
  }));
  e.waitUntil(net.catch(() => {}));
});

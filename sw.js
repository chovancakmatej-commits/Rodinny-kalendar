// Network first so updates show up right away; cached copy keeps the screen working offline.
// If the network hangs (github.io sometimes does not answer), the cached copy is used after a few seconds
// instead of leaving a white screen.
const CACHE = 'kalendar-v3';
const WAIT_MS = 5000;
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Calendar data is requested with a cache-busting query; store it under one key
  const url = new URL(e.request.url); url.search = '';
  const cacheKey = url.toString();
  const net = fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(cacheKey, c)); }
    return r;
  });
  e.respondWith(new Promise(resolve => {
    let done = false;
    const fromCache = () => caches.match(cacheKey).then(c => { if (c && !done) { done = true; resolve(c); } return c; });
    const t = setTimeout(fromCache, WAIT_MS);
    net.then(r => { clearTimeout(t); if (!done) { done = true; resolve(r); } })
      .catch(() => { clearTimeout(t); fromCache().then(c => { if (!c && !done) { done = true; resolve(Response.error()); } }); });
  }));
});

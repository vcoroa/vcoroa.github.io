// Service worker of vcoroa.github.io/loterias. Network first, so a new version or a new draw is
// never hidden; the copies are only for opening without a connection.
const CACHE = 'loterias-v1';
const PAGE = '/loterias/';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  // the origin is shared: touch only our caches
  for (const k of await caches.keys()) if (k.startsWith('loterias-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

async function networkFirst(request, key) {
  const cache = await caches.open(CACHE);
  try {
    const r = await fetch(request);
    if (r.ok) await cache.put(key, r.clone());
    return r;
  } catch (e) {
    const hit = await cache.match(key);
    if (hit) return hit;
    throw e;
  }
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== 'GET') return;
  // every address of the page is the same document; the query (share links) is not stored
  if (request.mode === 'navigate') e.respondWith(networkFirst(request, PAGE));
  else if (url.pathname.startsWith('/loterias-app/') || /\/data\/\w+\.json$/.test(url.pathname))
    e.respondWith(networkFirst(request, url.origin + url.pathname));
});

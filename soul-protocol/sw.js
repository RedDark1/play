const CACHE = 'soul-protocol-mobile-v1';
const HOME = new URL('./', self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([HOME, './manifest.webmanifest', './icon.svg'])));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('soul-protocol-mobile-') && key !== CACHE)
    .map(key => caches.delete(key)))));
});

self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate') return;
  const url = new URL(event.request.url);
  if (url.origin + url.pathname !== HOME) return;
  event.respondWith(fetch(event.request).then(async response => {
    if (response.ok) {
      try {
        const cache = await caches.open(CACHE);
        await cache.put(HOME, response.clone());
      } catch {
        // A full cache should not prevent online play.
      }
    }
    return response;
  }).catch(async () => (await caches.match(HOME)) || Response.error()));
});

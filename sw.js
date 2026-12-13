// Offline shell. Stale-while-revalidate: answer from cache at once, refresh the cache in the background.
// When the refreshed page differs from the cached one, tell the open pages so they can offer a reload.
const CACHE = 'reflex-lab-v1';
const ROOT = new URL('./', self.location).pathname; // the app's own page lives here, as ROOT or ROOT + 'index.html'
const SHELL = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    // index.html and the bare directory are the same document; one cache entry serves both. Only those two paths count:
    // opening the manifest or an image in a tab is also a navigation and must not replace the cached app.
    const isDoc = url.pathname === ROOT || url.pathname === ROOT + 'index.html', key = isDoc ? './' : e.request;
    const hit = await cache.match(key, { ignoreSearch: true }), old = hit && isDoc ? hit.clone() : null;
    // 'no-cache' makes the browser revalidate the page with the server instead of trusting its own HTTP cache.
    const fresh = fetch(isDoc ? url.href : e.request, isDoc ? { cache: 'no-cache' } : undefined).then(async r => {
      if (!r.ok) return r;
      const changed = old && (await old.text()) !== (await r.clone().text());
      await cache.put(key, r.clone());
      if (changed) (await self.clients.matchAll()).forEach(c => c.postMessage('update'));
      return r;
    });
    if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
    return fresh;
  }));
});

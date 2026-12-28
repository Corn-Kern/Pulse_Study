// Change VERSION to force a clean re-download
const VERSION = 'pulsestudy-v16';
const LOCAL = ['./', './index.html', './brain-check.js', './brain-training.js', './wordofday.js', './countries.js', './idioms.js', './jokes.js', './birds-data.js', './birds.js', './diagrams.js', './countries-data.json', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
const REMOTE = [
  'https://cdn.tailwindcss.com/3.4.17',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap'
];
const HOSTS = ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(VERSION);
  await cache.addAll(LOCAL);
  await Promise.all(REMOTE.map(async url =>
    cache.put(url, await fetch(url, { mode: 'no-cors' }))));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const key of await caches.keys())
    if (key.startsWith('pulsestudy-') && key !== VERSION) await caches.delete(key);
  await self.clients.claim();
})()));

// Serve the saved copy first, then refresh it in the background
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const local = url.origin === location.origin;
  if (e.request.method !== 'GET' || (!local && !HOSTS.includes(url.hostname))) return;

  const cached = caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: local }));
  const fresh = fetch(e.request).then(async res => {
    if (res.ok || res.type === 'opaque') {
      const copy = res.clone();
      await (await caches.open(VERSION)).put(e.request, copy);
    }
    return res;
  });
  e.respondWith(cached.then(hit => hit || fresh));
  e.waitUntil(fresh.catch(() => {}));
});

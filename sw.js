/* 할일 코인 섬 service worker — 분리 모듈 전체 캐시 (V2.0 1차) */
const V = 'kidcoin-v2-p1';
const ASSETS = [
  './', './index.html', './manifest.json',
  './icon-180.png', './icon-192.png', './icon-512.png',
  './styles/base.css', './styles/game.css', './styles/island.css',
  './js/core.js', './js/data.js', './js/economy.js', './js/island.js',
  './js/battle.js', './js/parent.js', './js/state.js', './js/app.js'
];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c => c.addAll(ASSETS)).catch(() => {}));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    try {
      const ks = await caches.keys();
      await Promise.all(ks.filter(k => k !== V && k.indexOf('kidcoin-') === 0).map(k => caches.delete(k)));
    } catch (err) {}
    await self.clients.claim();
  })());
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-store' }).then(r => {
    const cp = r.clone();
    if (r.ok && new URL(e.request.url).origin === location.origin) caches.open(V).then(c => c.put(e.request, cp));
    return r;
  }).catch(() => caches.match(e.request).then(m => m || caches.match('./index.html'))));
});

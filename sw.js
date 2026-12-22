// Service worker: cache app shell trước, cache âm thanh khi phát (cache-first).
// Chạy hoàn toàn local: không gọi API ngoài, không thu dữ liệu người học.
const CACHE = 'be-mit-v4';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles.css',
  './favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './assets/illustrations/cover.webp',
  './assets/illustrations/finish.webp',
  './assets/illustrations/sidewalk-school.webp',
  './assets/illustrations/sidewalk-works.webp',
  './assets/illustrations/sidewalk-motorbike.webp',
  './assets/illustrations/sidewalk-distraction.webp',
  './assets/illustrations/signal-red.webp',
  './assets/illustrations/crosswalk-overpass.webp',
  './assets/illustrations/road-no-crosswalk.webp',
  './assets/illustrations/bus-boarding.webp',
  './assets/illustrations/motorbike-helmet.webp',
  './assets/illustrations/traffic-signs.webp',
  './src/ui.mjs',
  './src/game.mjs',
  './src/curriculum.mjs',
  './src/series.mjs',
  './src/audio.mjs',
  './src/speech.mjs',
  './src/scene-art.mjs',
  './src/audio-clips.mjs',
  './src/situations/grade-1.mjs',
  './src/situations/grade-2.mjs',
  './src/situations/grade-3.mjs',
  './src/situations/grade-4.mjs',
  './src/situations/grade-5.mjs',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const url = new URL(request.url);
  const isAsset = url.pathname.includes('/assets/') || url.pathname.includes('/icons/');
  const isAudio = url.pathname.includes('/assets/audio/');
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (isAsset) {
      const hit = await cache.match(request, { ignoreSearch: true });
      if (hit) return hit;
      try {
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      } catch {
        if (isAudio) return new Response('', { status: 404, statusText: 'offline' });
        return Response.error();
      }
    }
    // Network-first cho HTML/CSS/JS để bản cập nhật mới hiển thị ngay khi có mạng.
    try {
      const response = await fetch(request, { cache: 'no-cache' });
      if (response.ok) cache.put(request, response.clone());
      return response;
    } catch {
      const hit = await cache.match(request, { ignoreSearch: true });
      if (hit) return hit;
      const fallback = await cache.match('./index.html');
      return fallback ?? Response.error();
    }
  })());
});

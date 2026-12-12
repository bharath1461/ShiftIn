const CACHE_NAME = 'shiftin-v3';
const ASSETS = [
  '/',
  '/index.html',
  '/style.css',
  '/workspace.css',
  '/icons/clock.svg',
  '/fonts/manrope.woff2',
  '/fonts/symbols.ttf',
  '/src/app.js',
  '/src/router.js',
  '/src/lib/demo.js',
  '/manifest.json',
  '/icons/mark.svg',
  '/icons/pass.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

// Install — cache core assets
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activate — clean old caches
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('shiftin-') && k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch — network first, fallback to cache
self.addEventListener('fetch', (e) => {
  // Skip non-GET requests
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
        return res;
      })
      .catch(() => caches.match(e.request).then((res) => res || caches.match('/index.html')))
  );
});

// v2 (10.12.2026): everything that can change is fetched network-first; the new name drops the old cache, which
// served page data and /data/*.json from the cache forever
const CACHE_NAME = 'gw-insider-v2';
// most entries kept (oldest go first): hashed files of earlier deployments would otherwise pile up
const MAX_ENTRIES = 300;

// All assets to pre-cache on install
const PRECACHE_ASSETS = [
  '/',
  '/login',
  '/schulplan',
  '/impressum',
  '/manifest.json',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-light-32x32.png',
  '/icon-dark-32x32.png',
  '/apple-icon.png',
];

// Install: pre-cache all listed assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activate: remove old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

// files whose name changes with their content (Next.js build output) and the icons never change: cache-first
const isImmutable = (url) => url.pathname.startsWith('/_next/static/') || /^\/(icon|apple-icon)[^/]*$/.test(url.pathname);

const trim = (cache) =>
  cache.keys().then((keys) => Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_ENTRIES)).map((k) => cache.delete(k))));

const store = (request, response) => {
  // only complete same-origin answers (no errors, no partial content)
  if (!response || response.status !== 200 || response.type !== 'basic') return;
  const clone = response.clone();
  caches.open(CACHE_NAME).then((cache) => cache.put(request, clone).then(() => trim(cache)));
};

// Fetch: pages, page data (RSC), /data/*.json and images network-first with the cache as offline fallback;
// immutable files cache-first
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests and cross-origin requests (e.g. analytics, fonts)
  if (request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;

  if (isImmutable(url)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            store(request, response);
            return response;
          })
      )
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        store(request, response);
        return response;
      })
      .catch(() =>
        caches.match(request).then((cached) => cached || (request.mode === 'navigate' ? caches.match('/') : Response.error()))
      )
  );
});

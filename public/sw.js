const CACHE_NAME = 'kamus-samawa-dev';
const PAGE_CACHE_NAME = `${CACHE_NAME}-pages`;
const MAX_PAGE_CACHE_ENTRIES = 60;
const IS_LOCALHOST =
  self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1';

const CORE_PRECACHE_URLS = [
  '/',
  '/data/kamus.json',
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png',
  '/icon.svg',
];

// Populated automatically in out/sw.js during `postbuild` (scripts/generate-sw.mjs)
// so the home app (JS chunks + CSS) works offline from the very first visit.
const BUILD_PRECACHE_URLS = [];
const PRECACHE_URLS = [...CORE_PRECACHE_URLS, ...BUILD_PRECACHE_URLS];

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.length - maxEntries;
  await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url))),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  const keep = new Set([CACHE_NAME, PAGE_CACHE_NAME]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !keep.has(key))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/_next/webpack-hmr')) return;

  // Static Next.js assets:
  // - On localhost (next dev / preview): Network-First so unhashed dev chunks never mismatch fresh SSR HTML, with offline cache fallback.
  // - In production: Cache-First for immutable hashed /_next/static/ assets.
  if (url.pathname.startsWith('/_next/static/')) {
    if (IS_LOCALHOST) {
      event.respondWith(
        fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => caches.match(request)),
      );
      return;
    }
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
    return;
  }

  // HTML page navigations: Network-First with bounded cache for /kata/* pages
  // and offline fallback to cached page or /.
  if (request.mode === 'navigate') {
    const isHome = url.pathname === '/' || url.pathname === '/index.html';
    const targetCache = isHome ? CACHE_NAME : PAGE_CACHE_NAME;
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(targetCache).then(async (cache) => {
              await cache.put(request, copy);
              if (!isHome) {
                await trimCache(PAGE_CACHE_NAME, MAX_PAGE_CACHE_ENTRIES);
              }
            });
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          return caches.match('/');
        }),
    );
    return;
  }

  // Other same-origin static files: Stale-While-Revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    }),
  );
});

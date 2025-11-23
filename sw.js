const CACHE_NAME = 'sms-app-cache-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/sw.js',
  '/assets/logo.svg',
  '/assets/hero.svg',
  '/assets/icon-192.png',
  '/assets/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // API requests -> network-first (للحصول على أحدث حالة)، fallback إلى الكاش
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(event.request).then(resp => resp).catch(() => caches.match(event.request))
    );
    return;
  }

  // Assets -> cache-first
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(r => {
      return caches.open(CACHE_NAME).then(cache => { cache.put(event.request, r.clone()); return r; });
    })).catch(() => caches.match('/index.html'))
  );
});

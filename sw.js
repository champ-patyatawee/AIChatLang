const CACHE_NAME = 'aichatlang-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/src/styles/main.css',
  '/src/main.js',
  '/src/router.js',
  '/src/views/base.js',
  '/src/views/home.js',
  '/src/views/chat.js',
  '/src/views/stats.js'
];

// Install Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch from Cache or Network
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response;
        }
        // Try to fetch from network
        return fetch(event.request).catch(() => {
          // If fetch fails and it's a navigation request, return index.html
          if (event.request.mode === 'navigate') {
            return caches.match('/');
          }
          // For other requests, return a basic response
          return new Response('', { status: 200 });
        });
      })
  );
});

// Activate Service Worker
self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

const CACHE = 'uvb76-v1';
const ASSETS = ['/', '/index.html', '/manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  // Don't cache audio streams
  if (e.request.url.includes('stream') || e.request.url.includes('allorigins')) return;
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).catch(() => caches.match('/index.html')))
  );
});

// Push notification support
self.addEventListener('push', e => {
  const data = e.data?.json() || { title: 'UVB-76', body: 'Transmissão detectada!' };
  e.waitUntil(self.registration.showNotification(data.title, {
    body: data.body, icon: '/icon-192.png', badge: '/icon-192.png',
    tag: 'uvb76', requireInteraction: true,
    vibrate: [200, 100, 200, 100, 400]
  }));
});

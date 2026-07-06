const CACHE_NAME = 'voicecraft-v3-cache-v1';
const ASSETS = [
  './','index.html','manifest.json','assets/icon.svg',
  'css/base.css','css/effects.css','css/components.css','css/responsive.css',
  'js/storage.js','js/effects.js','js/speech.js','js/app.js'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
});

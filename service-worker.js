const CACHE_NAME = 'rimia-v1';

const FILES = [
  './',
  './index.html',
  './doctor.html',
  './paciente.html',
  './style.css',
  './app.js',
  './index.js',
  './doctor.js',
  './paciente.js',
  './panel.js',
  './theme.js',
  './alarma.wav'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(FILES))
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME)
            .map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request))
  );
});

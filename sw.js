self.addEventListener('fetch', (event) => {
  // Este código permite que la app cargue más rápido
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
});

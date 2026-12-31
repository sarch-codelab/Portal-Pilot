/* Portal Pilot — Service Worker mínimo para la webapp instalada.
   No guarda caché de datos privados ni HTML: todo va a la red.
   Solo habilita la instalación como app y el arranque sin conexión básico. */
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Sin respondWith: el navegador usa la red normalmente (sin caché propia).
});

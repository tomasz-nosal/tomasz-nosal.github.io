const CACHE = 'gry-cwiczenia-v1';
const FILES = [
  '/', '/index.html', '/manifest.webmanifest', '/pwa.js',
  '/icons/icon-192.png', '/icons/icon-512.png',
  '/matematyka/', '/matematyka/wslupku/',
  '/matematyka/wslupku/style.css', '/matematyka/wslupku/engine.js',
  '/matematyka/wslupku/ink.js', '/matematyka/wslupku/app.js',
  '/matematyka1/', '/matematyka1/dodawanie.html', '/matematyka1/o-ile.html',
  '/matematyka1/mnozenie.html', '/matematyka1/wieksze-liczby.html',
  '/matematyka1/ile-razy.html', '/matematyka1/reszta.html',
  '/matematyka1/zera.html', '/matematyka1/test.html', '/matematyka1/ranking.html',
  '/matematyka1/assets/style.css', '/matematyka1/assets/favicon.svg',
  '/matematyka1/assets/lessons.js', '/matematyka1/assets/engine.js',
  '/matematyka1/assets/app.js',
  '/supersnake/', '/snake/', '/tetris/', '/flagi/', '/litery/'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(FILES.map(url => new Request(url, { cache: 'reload' })))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('gry-cwiczenia-') && name !== CACHE)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      url.search || !(FILES.includes(url.pathname) || url.pathname.endsWith('/index.html'))) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) {
        try {
          await cache.put(request, response.clone());
        } catch (error) {
          console.error('Nie udało się zapisać zasobu offline:', url.pathname, error);
        }
      }
      return response;
    } catch (error) {
      const cached = await cache.match(request);
      if (cached) return cached;
      if (url.pathname.endsWith('/index.html')) {
        const directory = await cache.match(url.pathname.slice(0, -10));
        if (directory) return directory;
      }
      console.error('Brak zasobu offline:', url.pathname, error);
      return new Response('Ta strona nie jest dostępna offline. Połącz się z internetem i spróbuj ponownie.', {
        status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});

// Gambitra service worker: offline shell + runtime cache.
// Strategy: navigations network-first (fresh HTML, cache fallback offline);
// hashed build assets + icons cache-first; Stockfish engine cache-first so
// analysis keeps working offline after first load. Bump VERSION to purge.
const VERSION = 'gambitra-v11'
const SHELL = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/og.png']
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (request.mode === 'navigate') {
    e.respondWith(fetch(request).then((r) => {
      const copy = r.clone(); caches.open(VERSION).then((c) => c.put('/', copy)); return r
    }).catch(() => caches.match('/')))
    return
  }
  if (url.origin === location.origin && (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/engine/') || /\.(png|webmanifest)$/.test(url.pathname))) {
    e.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(request, copy)) }
      return r
    })))
  }
})

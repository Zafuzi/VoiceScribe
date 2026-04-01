// VoiceScribe Service Worker v1.0
// Provides full offline capability via Cache-First strategy

const CACHE_NAME = 'voicescribe-v1';
const RUNTIME_CACHE = 'voicescribe-runtime-v1';

// Assets to pre-cache on install
const PRECACHE_URLS = [
  '/',
  '/index.html',
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
];

// ── INSTALL ──────────────────────────────────────────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(PRECACHE_URLS).catch(err => {
        console.warn('[SW] Pre-cache partial failure (offline install?):', err);
        // Still install even if CDN unavailable
        return cache.add('/index.html');
      });
    }).then(() => self.skipWaiting())
  );
});

// ── ACTIVATE ──────────────────────────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_NAME && k !== RUNTIME_CACHE)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// ── FETCH ──────────────────────────────────────────────────────
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET and chrome-extension requests
  if (request.method !== 'GET') return;
  if (url.protocol === 'chrome-extension:') return;

  // Strategy: Cache First, fall back to network, cache new responses
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;

      return fetch(request).then(response => {
        // Cache valid responses (but not opaque CDN responses that could be errors)
        if (response && response.status === 200 && response.type !== 'opaque') {
          const toCache = response.clone();
          caches.open(RUNTIME_CACHE).then(cache => cache.put(request, toCache));
        }
        return response;
      }).catch(() => {
        // Offline fallback for navigation requests
        if (request.mode === 'navigate') {
          return caches.match('/index.html');
        }
        // Return empty 503 for other failed requests
        return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
      });
    })
  );
});

// ── BACKGROUND SYNC (buffer protection) ──────────────────────
// If recording data needs to sync in the future, register here
self.addEventListener('sync', event => {
  if (event.tag === 'voicescribe-sync') {
    console.log('[SW] Background sync triggered');
  }
});

// ── PUSH (future notifications) ─────────────────────────────
self.addEventListener('push', event => {
  // Reserved for future use
});

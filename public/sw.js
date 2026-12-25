/* QuranPulse PWA Service Worker - Offline-First Engine */

const CACHE_VERSION = 'v1.1.0';
const AUDIO_CACHE = `quran-audio-${CACHE_VERSION}`;
const STATIC_CACHE = `quran-static-${CACHE_VERSION}`;
const API_CACHE = `quran-api-${CACHE_VERSION}`;
const IMAGE_CACHE = `quran-images-${CACHE_VERSION}`;
const PAGES_CACHE = `quran-pages-${CACHE_VERSION}`;

const PRECACHE_ASSETS = [
  '/',
  '/manifest.json',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/favicon.ico',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/icon-maskable-512x512.png',
  '/logo-full.png'
];

// Helper: Determine if request is Quran audio
function isAudioRequest(request, url) {
  if (request.destination === 'audio' || request.destination === 'video') return true;
  const audioExtensions = /\.(mp3|wav|aac|m4a|ogg|flac)($|\?)/i;
  const audioDomains = /(verses\.quran\.com|audio\.qurancdn\.com|cdn\.islamic\.network|everyayah\.com|api\.quran\.com\/api\/v4\/recitations)/i;
  return audioExtensions.test(url.pathname) || audioDomains.test(url.hostname) || url.pathname.includes('/audio/');
}

// Helper: Determine if request is image
function isImageRequest(request, url) {
  if (request.destination === 'image') return true;
  const imageExtensions = /\.(png|jpg|jpeg|svg|webp|gif|ico)($|\?)/i;
  return imageExtensions.test(url.pathname);
}

// Helper: Determine if request is static asset (JS, CSS, Font)
function isStaticAsset(request, url) {
  if (['style', 'script', 'font'].includes(request.destination)) return true;
  if (url.pathname.startsWith('/_next/static/') || url.pathname.endsWith('.js') || url.pathname.endsWith('.css') || url.pathname.endsWith('.woff2')) return true;
  return false;
}

// Helper: Determine if request is API / Data
function isApiRequest(url) {
  return url.pathname.startsWith('/api/') || url.pathname.startsWith('/iqra_json/') || url.hostname.includes('api.quran.com');
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      console.log('[QuranPulse SW] Pre-caching core app shell & assets');
      return cache.addAll(PRECACHE_ASSETS).catch((err) => {
        console.warn('[QuranPulse SW] Non-fatal precache error:', err);
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (![AUDIO_CACHE, STATIC_CACHE, API_CACHE, IMAGE_CACHE, PAGES_CACHE].includes(key)) {
            console.log('[QuranPulse SW] Purging legacy cache:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Skip non-GET requests and browser extensions
  if (request.method !== 'GET' || !url.protocol.startsWith('http')) {
    return;
  }

  // 1. Audio Cache First Strategy (Al-Quran Audio Offline-First)
  if (isAudioRequest(request, url)) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const cachedResponse = await cache.match(request);
        if (cachedResponse) {
          return cachedResponse;
        }
        try {
          const networkResponse = await fetch(request);
          if (networkResponse && (networkResponse.status === 200 || networkResponse.status === 206)) {
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch (error) {
          console.warn('[QuranPulse SW] Audio fetch failed & not cached:', url.pathname);
          return new Response('Audio unavailable offline', { status: 503, statusText: 'Service Unavailable' });
        }
      })
    );
    return;
  }

  // 2. Static Assets Strategy (Cache-First)
  if (isStaticAsset(request, url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const copy = networkResponse.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        }).catch(() => {
          return new Response('', { status: 404 });
        });
      })
    );
    return;
  }

  // 3. Image Cache Strategy (Stale-While-Revalidate)
  if (isImageRequest(request, url)) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const fetchPromise = fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        }).catch(() => cached);
        return cached || fetchPromise;
      })
    );
    return;
  }

  // 4. API Data Strategy (Stale-While-Revalidate with API Cache)
  if (isApiRequest(url)) {
    event.respondWith(
      caches.open(API_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const fetchPromise = fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        }).catch(() => cached);
        return cached || fetchPromise;
      })
    );
    return;
  }

  // 5. HTML Navigation / Page Routes (Network-First with Cache Fallback)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const copy = networkResponse.clone();
          caches.open(PAGES_CACHE).then((cache) => cache.put(request, copy));
        }
        return networkResponse;
      }).catch(async () => {
        const cachedPage = await caches.match(request);
        if (cachedPage) return cachedPage;
        const appShell = await caches.match('/');
        return appShell || new Response('<html><body><h1>QuranPulse Offline Mode</h1><p>Sila sambung internet untuk akses halaman baru.</p></body></html>', {
          headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
      })
    );
    return;
  }

  // Default Fetch
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request))
  );
});

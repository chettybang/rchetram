const CACHE_NAME = 'rchetram-clinical-v28';

const ASSETS_TO_CACHE = [
'/',
  '/index.html',
  '/manifest.json',
  '/chetmed.mobileconfig',
  '/chetmed/',
  '/chetmed/index.html',
  '/hub/',
  '/hub/index.html',
  '/phrases/',
  '/phrases/index.html',
  '/qr/',
  '/qr/index.html',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js',
  '/about/',
  '/about/index.html',
  '/analog/',
  '/analog/index.html',
  '/lab/',
  '/lab/index.html',
  '/reveal/',
  '/reveal/index.html',
  '/antibiotics-guide/',
  '/antibiotics-guide/index.html',
  '/peds-antibiotics/',
  '/peds-antibiotics/index.html',
  '/obesity/',
  '/obesity/index.html',
  '/insulin/',
  '/insulin/index.html',
  '/fructosamine/',
  '/fructosamine/index.html',
  '/dilutional-hgb/',
  '/dilutional-hgb/index.html',
  '/phosphate/',
  '/phosphate/index.html',
  '/mme/',
  '/mme/index.html',
  '/preop/',
  '/preop/index.html',
  '/steroids/',
  '/steroids/index.html',
  '/thyroid/',
  '/thyroid/index.html',
  '/inhalers/',
  '/inhalers/index.html',
  '/contraceptive/',
  '/contraceptive/index.html',
  '/antidepressants/',
  '/antidepressants/index.html',
  '/stimulants/',
  '/stimulants/index.html',
  '/vaccines/',
  '/vaccines/index.html',
  '/medicaid/',
  '/medicaid/index.html',
  '/prices/',
  '/prices/index.html',
  '/wrvu/',
  '/wrvu/index.html'
    '/qr/',
  '/qr/index.html'
'/coding/',
  '/coding/index.html',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.allSettled(ASSETS_TO_CACHE.map(url => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  // Network-first for HTML pages so updates show up immediately online, with offline fallback
  if (event.request.mode === 'navigate' || event.request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Cache-first for static assets & CDN scripts
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});

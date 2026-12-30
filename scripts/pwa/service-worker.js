/* global self, caches, RELEASE, OFFLINE_HTML, ONBOARDING_IMAGES */

const ONBOARDING_CACHE_PREFIX = 'dorato-onboarding-';
const ONBOARDING_CACHE = ONBOARDING_CACHE_PREFIX + RELEASE;

async function removeOldOnboardingCaches() {
  const keys = await caches.keys();
  await Promise.all(
    keys
      .filter(
        (key) =>
          key.startsWith(ONBOARDING_CACHE_PREFIX) && key !== ONBOARDING_CACHE,
      )
      .map((key) => caches.delete(key)),
  );
}

async function getOnboardingImage(request) {
  const cache = await caches.open(ONBOARDING_CACHE).catch(() => null);
  const cached = await cache?.match(request).catch(() => null);
  if (cached) return cached;

  const response = await fetch(request);
  if (
    cache &&
    response.status === 200 &&
    response.type === 'basic' &&
    !response.redirected &&
    response.headers.get('Content-Type')?.split(';')[0] === 'image/webp' &&
    !/(?:^|,)\s*(?:private|no-store)\b/i.test(
      response.headers.get('Cache-Control') ?? '',
    )
  ) {
    await cache.put(request, response.clone()).catch(() => {});
  }
  return response;
}

function unavailablePage() {
  // TWA expects a successful HTTP status for an offline fallback document.
  return new Response(OFFLINE_HTML, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    removeOldOnboardingCaches()
      .catch(() => {})
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'ACTIVATE_UPDATE') {
    event.waitUntil(self.skipWaiting());
  }
  if (event.data === 'WARM_ONBOARDING_IMAGES') {
    event.waitUntil(
      Promise.allSettled(
        [...ONBOARDING_IMAGES].map((pathname) =>
          getOnboardingImage(
            new Request(new URL(pathname, self.location.origin), {
              credentials: 'omit',
            }),
          ),
        ),
      ),
    );
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (
    request.destination === 'image' &&
    !url.search &&
    ONBOARDING_IMAGES.has(url.pathname)
  ) {
    event.respondWith(getOnboardingImage(request));
    return;
  }

  if (
    request.mode !== 'navigate' ||
    /^\/(?:api|assets|\.well-known)(?:\/|$)/.test(url.pathname)
  ) {
    return;
  }

  // Documents, OAuth callbacks and invitation links go to the network.
  event.respondWith(fetch(request).catch(unavailablePage));
});

/* global self, caches, RELEASE, OFFLINE_HTML, ONBOARDING_IMAGES */

const ONBOARDING_CACHE_PREFIX = 'dorato-onboarding-';
const ONBOARDING_CACHE = ONBOARDING_CACHE_PREFIX + RELEASE;
const SHARE_INBOX_CACHE = 'dorato-share-inbox-v2';
const SHARE_OLD_CACHE = 'dorato-share-inbox-v1';
const SHARE_MAX_FILES = 10;
const SHARE_MAX_FILE_BYTES = 10 * 1024 * 1024;
const SHARE_MAX_INBOX_BYTES = 100 * 1024 * 1024;
const SHARE_MAX_AGE_MS = 30 * 60 * 1000;
let shareQueue = Promise.resolve();
const SHARE_ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);
const SHARE_EXT_TO_TYPE = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

function resolveSharedImageType(file) {
  const mime = (file.type || '').split(';')[0].trim().toLowerCase();
  if (SHARE_ALLOWED_TYPES.has(mime)) {
    return mime === 'image/jpg' ? 'image/jpeg' : mime;
  }
  if (!mime) {
    const lower = (file.name || '').toLowerCase();
    const dot = lower.lastIndexOf('.');
    const ext = dot >= 0 ? lower.slice(dot) : '';
    return SHARE_EXT_TO_TYPE[ext] || null;
  }
  return null;
}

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

async function pruneExpiredSharedFiles() {
  const cache = await caches.open(SHARE_INBOX_CACHE).catch(() => null);
  if (!cache) return;
  const requests = await cache.keys().catch(() => []);
  const now = Date.now();
  await Promise.all(
    requests.map(async (request) => {
      const response = await cache.match(request).catch(() => null);
      const sharedAt = Number(response?.headers.get('X-Shared-At') ?? '0');
      if (!Number.isFinite(sharedAt) || now - sharedAt > SHARE_MAX_AGE_MS) {
        await cache.delete(request).catch(() => {});
      }
    }),
  );
}

async function handleShareTarget(request) {
  try {
    const formData = await request.formData();
    const rawEntries = formData.getAll('media');
    const files = rawEntries
      .map((entry) => {
        if (
          !(entry instanceof File) ||
          entry.size <= 0 ||
          entry.size > SHARE_MAX_FILE_BYTES
        ) {
          return null;
        }
        const type = resolveSharedImageType(entry);
        return type ? { file: entry, type } : null;
      })
      .filter(Boolean)
      .slice(0, SHARE_MAX_FILES);

    if (files.length === 0) return Response.redirect('/share?empty=1', 303);
    await pruneExpiredSharedFiles();
    const cache = await caches.open(SHARE_INBOX_CACHE);
    const stored = await Promise.all(
      (await cache.keys()).map((key) => cache.match(key)),
    );
    const totalBytes =
      stored.reduce(
        (sum, entry) =>
          sum + Number(entry?.headers.get('X-Shared-Length') ?? '0'),
        0,
      ) + files.reduce((sum, { file }) => sum + file.size, 0);
    if (totalBytes > SHARE_MAX_INBOX_BYTES) {
      return Response.redirect('/share?full=1', 303);
    }
    const batch = crypto.randomUUID();
    const sharedAt = String(Date.now());
    const results = await Promise.allSettled(
      files.map(({ file, type }, index) => {
        const safeName = (file.name || `shared-${index + 1}.jpg`).slice(0, 120);
        return cache.put(
          new Request(`/__share__/${batch}/${index}`),
          new Response(file, {
            headers: {
              'Content-Type': type,
              'X-File-Name': encodeURIComponent(safeName),
              'X-Shared-At': sharedAt,
              'X-Shared-Length': String(file.size),
            },
          }),
        );
      }),
    );

    if (results.some((result) => result.status === 'rejected')) {
      await Promise.allSettled(
        files.map((_, index) => cache.delete(`/__share__/${batch}/${index}`)),
      );
      return Response.redirect('/share?error=1', 303);
    }
    return Response.redirect(`/share?batch=${batch}`, 303);
  } catch {
    return Response.redirect('/share?error=1', 303);
  }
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
    Promise.all([
      removeOldOnboardingCaches().catch(() => {}),
      pruneExpiredSharedFiles().catch(() => {}),
      caches.delete(SHARE_OLD_CACHE).catch(() => {}),
    ]).then(() => self.clients.claim()),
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
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.method === 'POST' && url.pathname === '/share') {
    const response = shareQueue.then(() => handleShareTarget(request));
    shareQueue = response.then(
      () => undefined,
      () => undefined,
    );
    event.respondWith(response);
    return;
  }

  if (request.method !== 'GET') return;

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

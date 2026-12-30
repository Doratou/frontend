/* global self, caches, RELEASE, OFFLINE_HTML, ONBOARDING_IMAGES, SHARE_INBOX */

const ONBOARDING_CACHE_PREFIX = 'dorato-onboarding-';
const ONBOARDING_CACHE = ONBOARDING_CACHE_PREFIX + RELEASE;
const SHARE_MAX_FILES = 10;
const SHARE_MAX_FILE_BYTES = 10 * 1024 * 1024;
const SHARE_MAX_INBOX_BYTES = 100 * 1024 * 1024;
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

async function handleShareTarget(request, receivedAt) {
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
    return await SHARE_INBOX.withLock(async () => {
      const cache = await caches.open(SHARE_INBOX.cacheName);
      const scope = await SHARE_INBOX.readScope(cache);
      const storedBytes = await SHARE_INBOX.prune(cache, scope);
      if (!scope) return Response.redirect('/share?setup=1', 303);
      if (
        scope.since >= receivedAt ||
        (scope.expiresAt !== null && scope.expiresAt <= Date.now())
      ) {
        return Response.redirect('/share?sessionChanged=1', 303);
      }
      if (
        storedBytes + files.reduce((sum, { file }) => sum + file.size, 0) >
        SHARE_MAX_INBOX_BYTES
      ) {
        return Response.redirect('/share?full=1', 303);
      }
      const batch = crypto.randomUUID();
      const results = await Promise.allSettled(
        files.map(({ file, type }, index) =>
          cache.put(
            SHARE_INBOX.filePath(batch, index),
            new Response(file, {
              headers: { 'Content-Type': type },
            }),
          ),
        ),
      );
      try {
        if (results.some((result) => result.status === 'rejected')) {
          throw new Error('Shared file cache write failed.');
        }
        await SHARE_INBOX.writeBatch(cache, batch, {
          scopeId: scope.id,
          ownerId: scope.ownerId,
          expiresAt: Math.min(
            receivedAt + SHARE_INBOX.maxAgeMs,
            scope.expiresAt ?? Infinity,
          ),
          files: files.map(({ file }, index) => ({
            name: Array.from(file.name || `shared-${index + 1}.jpg`)
              .slice(0, 120)
              .join(''),
            size: file.size,
          })),
        });
      } catch {
        await SHARE_INBOX.deleteBatch(cache, batch, files.length);
        return Response.redirect('/share?error=1', 303);
      }
      return Response.redirect(`/share?batch=${batch}`, 303);
    });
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
      caches.delete('dorato-share-inbox-v1').catch(() => {}),
      caches.delete('dorato-share-inbox-v2').catch(() => {}),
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
    event.respondWith(handleShareTarget(request, Date.now()));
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

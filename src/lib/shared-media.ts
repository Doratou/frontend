import { getAuthenticatedOwnerId } from './offline-session';

const SHARE_INBOX_CACHE = 'dorato-share-inbox-v2';
const OWNER_PREFIX = 'dorato:share-owner:v2:';
const GUEST_KEY = 'dorato:share-guest';
const LOGIN_KEY = 'dorato:share-login-batch';
const MAX_AGE_MS = 30 * 60 * 1000;
const BATCH_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

type Claim = {
  ownerId: string | null;
  guestId: string | null;
  expiresAt: number;
};

function readClaim(key: string): Claim | null {
  const value = localStorage.getItem(key);
  return value ? (JSON.parse(value) as Claim) : null;
}

function canReadClaim(claim: Claim, ownerId: string | null): boolean {
  return (
    claim.expiresAt > Date.now() &&
    (claim.ownerId
      ? claim.ownerId === ownerId
      : claim.guestId !== null &&
        claim.guestId === sessionStorage.getItem(GUEST_KEY))
  );
}

export function preserveShareOnLogin(batch: string): void {
  if (!BATCH_ID.test(batch)) return;
  try {
    sessionStorage.setItem(LOGIN_KEY, batch);
  } catch {
    // Sign-in still works without browser storage.
  }
}

function claimBatch(batch: string, ownerId: string | null): boolean {
  const key = OWNER_PREFIX + batch;
  const existing = readClaim(key);
  if (existing) {
    if (!canReadClaim(existing, ownerId)) return false;
    if (existing.ownerId || !ownerId) return true;
    if (sessionStorage.getItem(LOGIN_KEY) !== batch) return false;
    localStorage.setItem(
      key,
      JSON.stringify({ ...existing, ownerId, guestId: null }),
    );
    sessionStorage.removeItem(LOGIN_KEY);
    return true;
  }

  let guestId: string | null = null;
  if (!ownerId) {
    guestId = sessionStorage.getItem(GUEST_KEY) ?? crypto.randomUUID();
    sessionStorage.setItem(GUEST_KEY, guestId);
  }
  const claim: Claim = { ownerId, guestId, expiresAt: Date.now() + MAX_AGE_MS };
  localStorage.setItem(key, JSON.stringify(claim));
  return true;
}

function batchRequests(cache: Cache, batch: string) {
  return cache
    .keys()
    .then((requests) =>
      requests.filter((request) =>
        new URL(request.url).pathname.startsWith(`/__share__/${batch}/`),
      ),
    );
}

async function deleteBatch(batch: string): Promise<void> {
  const cache = await caches.open(SHARE_INBOX_CACHE);
  const requests = await batchRequests(cache, batch);
  await Promise.all(requests.map((request) => cache.delete(request)));
  localStorage.removeItem(OWNER_PREFIX + batch);
}

export async function readSharedMediaFiles(
  batch: string,
  ownerId: string | null,
): Promise<File[]> {
  if (!BATCH_ID.test(batch)) return [];
  try {
    const cache = await caches.open(SHARE_INBOX_CACHE);
    const requests = await batchRequests(cache, batch);
    if (!requests.length || (getAuthenticatedOwnerId() ?? null) !== ownerId) {
      return [];
    }
    const claim = () =>
      (getAuthenticatedOwnerId() ?? null) === ownerId &&
      claimBatch(batch, ownerId);
    const allowed = navigator.locks
      ? await navigator.locks.request(OWNER_PREFIX + batch, claim)
      : claim();
    if (!allowed) return [];

    const files: File[] = [];
    for (const request of requests) {
      const response = await cache.match(request);
      if (!response) continue;
      const age = Date.now() - Number(response.headers.get('X-Shared-At'));
      if (!Number.isFinite(age) || age < 0 || age >= MAX_AGE_MS) {
        await cache.delete(request);
        continue;
      }
      const blob = await response.blob();
      if (!blob.size) continue;
      const name = decodeURIComponent(
        response.headers.get('X-File-Name') || 'shared.jpg',
      );
      files.push(new File([blob], name, { type: blob.type }));
    }
    const current = readClaim(OWNER_PREFIX + batch);
    return current &&
      (getAuthenticatedOwnerId() ?? null) === ownerId &&
      canReadClaim(current, ownerId)
      ? files
      : [];
  } catch {
    return [];
  }
}

export async function clearSharedMediaFiles(
  batch: string,
  ownerId: string | null,
): Promise<void> {
  if (!BATCH_ID.test(batch)) return;
  try {
    const claim = readClaim(OWNER_PREFIX + batch);
    if (claim && canReadClaim(claim, ownerId)) await deleteBatch(batch);
  } catch {
    // Expired files are also pruned by the service worker.
  }
}

export async function clearOwnedSharedMedia(ownerId: string): Promise<void> {
  try {
    const keys = Object.keys(localStorage).filter((key) =>
      key.startsWith(OWNER_PREFIX),
    );
    await Promise.allSettled(
      keys.map(async (key) => {
        const claim = readClaim(key);
        if (
          claim?.ownerId === ownerId ||
          (claim && claim.expiresAt <= Date.now())
        ) {
          await deleteBatch(key.slice(OWNER_PREFIX.length));
        }
      }),
    );
  } catch {
    // Storage may be unavailable.
  }
}

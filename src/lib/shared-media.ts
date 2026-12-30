import {
  getAuthenticatedOwnerId,
  readOfflineSession,
  subscribeOfflineSession,
} from './offline-session';
import {
  shareInbox,
  type ShareBatchRecord,
  type ShareScope,
} from './share-inbox';

const LOGIN_KEY = 'dorato:share-login-batch:v3';
const GUEST_PREFIX = 'dorato:share-guest:v3:';

interface ShareLogin {
  batch: string;
  scopeId: string;
  ownerId: string | null;
  destinationScopeId?: string;
}

export function syncShareInboxSession() {
  try {
    const session = readOfflineSession();
    shareInbox.updateScope(
      localStorage,
      session?.id ?? null,
      session?.expiresAt ?? null,
    );
    void shareInbox.syncScope(localStorage).catch(() => {});
  } catch {
    // Sharing is unavailable when local storage is unavailable.
  }
}

function activeScope(ownerId: string | null): ShareScope | null {
  const scope = JSON.parse(
    localStorage.getItem(shareInbox.scopeKey) ?? 'null',
  ) as ShareScope | null;
  return scope?.ownerId === ownerId &&
    (getAuthenticatedOwnerId() ?? null) === ownerId &&
    (scope.expiresAt === null || scope.expiresAt > Date.now())
    ? scope
    : null;
}

export function getShareSessionId(ownerId: string) {
  try {
    return activeScope(ownerId)?.id;
  } catch {
    return undefined;
  }
}

function readLogin(): ShareLogin | null {
  return JSON.parse(
    sessionStorage.getItem(LOGIN_KEY) ?? 'null',
  ) as ShareLogin | null;
}

export async function preserveShareOnLogin(batch: string) {
  if (!shareInbox.batchId.test(batch)) return;
  try {
    const scopeId = sessionStorage.getItem(GUEST_PREFIX + batch);
    if (scopeId && activeScope(null)?.id === scopeId) {
      await shareInbox.withLock(async () => {
        const cache = await caches.open(shareInbox.cacheName);
        const record = await shareInbox.readBatch(cache, batch);
        if (
          record?.ownerId !== null ||
          record.scopeId !== scopeId ||
          activeScope(null)?.id !== scopeId
        )
          return;
        await shareInbox.writeBatch(cache, batch, {
          ...record,
          pendingLogin: true,
        });
        sessionStorage.setItem(
          LOGIN_KEY,
          JSON.stringify({ batch, scopeId, ownerId: null }),
        );
      });
    }
  } catch {
    // Authentication does not depend on storage for shared photos.
  }
}

// Only sign-in completed in the tab that chose to preserve the guest batch can claim it.
export function recordShareLogin(ownerId: string, expiresAt: number) {
  try {
    const pending = readLogin();
    if (
      pending &&
      !pending.ownerId &&
      activeScope(null)?.id === pending.scopeId
    ) {
      const scope = shareInbox.updateScope(localStorage, ownerId, expiresAt);
      localStorage.setItem(
        shareInbox.scopeKey,
        JSON.stringify({
          ...scope,
          handoffBatch: pending.batch,
          handoffScopeId: pending.scopeId,
        }),
      );
      sessionStorage.setItem(
        LOGIN_KEY,
        JSON.stringify({ ...pending, ownerId, destinationScopeId: scope.id }),
      );
    }
  } catch {
    // Authentication does not depend on storage for shared photos.
  }
}

async function authorizeBatch(
  cache: Cache,
  batch: string,
  ownerId: string | null,
): Promise<ShareBatchRecord | null> {
  const record = await shareInbox.readBatch(cache, batch);
  const scope = activeScope(ownerId);
  if (!record || !scope) return null;
  if (record.expiresAt <= Date.now()) {
    await shareInbox.deleteBatch(cache, batch, record.files.length);
    return null;
  }
  if (record.ownerId === ownerId && record.scopeId === scope.id) {
    if (!ownerId) sessionStorage.setItem(GUEST_PREFIX + batch, scope.id);
    return record;
  }
  const login = readLogin();
  if (
    record.ownerId === null &&
    ownerId &&
    login?.batch === batch &&
    login.ownerId === ownerId &&
    login.destinationScopeId === scope.id &&
    login.scopeId === record.scopeId &&
    sessionStorage.getItem(GUEST_PREFIX + batch) === record.scopeId
  ) {
    const claimed = {
      ...record,
      ownerId,
      scopeId: scope.id,
      expiresAt: Math.min(
        record.expiresAt,
        scope.expiresAt ?? record.expiresAt,
      ),
    };
    await shareInbox.writeBatch(cache, batch, claimed);
    sessionStorage.removeItem(LOGIN_KEY);
    sessionStorage.removeItem(GUEST_PREFIX + batch);
    return claimed;
  }
  return null;
}

export async function readSharedMediaFiles(
  batch: string,
  ownerId: string | null,
) {
  if (!shareInbox.batchId.test(batch)) return null;
  try {
    return await shareInbox.withLock(async () => {
      const cache = await caches.open(shareInbox.cacheName);
      const record = await authorizeBatch(cache, batch, ownerId);
      if (!record) return null;
      const files = await Promise.all(
        record.files.map(async ({ name, size }, index) => {
          const response = await cache.match(shareInbox.filePath(batch, index));
          if (!response) return null;
          const blob = await response.blob();
          return blob.size === size
            ? new File([blob], name, { type: blob.type })
            : null;
        }),
      );
      if (files.some((file) => !file) || record.expiresAt <= Date.now()) {
        await shareInbox.deleteBatch(cache, batch, record.files.length);
        return null;
      }
      if (activeScope(ownerId)?.id !== record.scopeId) return null;
      return {
        files: files.filter((file) => file !== null),
        expiresAt: record.expiresAt,
      };
    });
  } catch {
    return null;
  }
}

function announceBatchChange() {
  localStorage.setItem(shareInbox.noticeKey, crypto.randomUUID());
}

export function subscribeSharedMedia(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (
      !event.key ||
      event.key === shareInbox.noticeKey ||
      event.key === shareInbox.scopeKey
    ) {
      onChange();
    }
  }
  window.addEventListener('storage', onStorage);
  const stop = subscribeOfflineSession(onChange);
  return () => {
    stop();
    window.removeEventListener('storage', onStorage);
  };
}

async function deleteAuthorizedBatch(batch: string, ownerId: string | null) {
  if (!shareInbox.batchId.test(batch)) return;
  await shareInbox.withLock(async () => {
    const cache = await caches.open(shareInbox.cacheName);
    const record = await authorizeBatch(cache, batch, ownerId);
    if (!record) return;
    await shareInbox.deleteBatch(cache, batch, record.files.length);
    announceBatchChange();
  });
}

function uploadLock(batch: string) {
  return `dorato:share-upload:${batch}`;
}

export async function clearSharedMediaFiles(
  batch: string,
  ownerId: string | null,
) {
  if (!shareInbox.batchId.test(batch) || !navigator.locks) return;
  await navigator.locks.request(
    uploadLock(batch),
    { ifAvailable: true },
    async (lock) => {
      if (!lock)
        throw new Error(
          'این ارسال هنوز در حال انجام است. پس از پایان دوباره تلاش کنید.',
        );
      await deleteAuthorizedBatch(batch, ownerId);
    },
  );
}

export async function publishShareBatch<T>(
  batch: string,
  ownerId: string,
  publish: (
    files: File[],
    assertPresent: () => Promise<void>,
    isOriginalScope: () => boolean,
  ) => Promise<T>,
): Promise<T> {
  function missingBatch() {
    return new Error('عکس‌های این ارسال دیگر در دسترس نیستند.');
  }
  async function assertPresent() {
    const cache = await caches.open(shareInbox.cacheName);
    const record = await shareInbox.readBatch(cache, batch);
    if (
      !record ||
      record.ownerId !== ownerId ||
      record.expiresAt <= Date.now() ||
      activeScope(ownerId)?.id !== record.scopeId
    ) {
      throw missingBatch();
    }
  }
  if (!shareInbox.batchId.test(batch) || !navigator.locks) throw missingBatch();
  return navigator.locks.request(uploadLock(batch), async () => {
    const pending = await readSharedMediaFiles(batch, ownerId);
    const scope = activeScope(ownerId);
    if (!pending?.files.length || !scope) throw missingBatch();
    const result = await publish(
      pending.files,
      assertPresent,
      () => activeScope(ownerId)?.id === scope.id,
    );
    await deleteAuthorizedBatch(batch, ownerId).catch(() => {});
    return result;
  });
}

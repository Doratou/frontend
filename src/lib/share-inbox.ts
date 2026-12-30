const cacheName = 'dorato-share-inbox-v3';
const scopePath = '/__share__/scope';
const scopeKey = 'dorato:share-scope:v3';
const noticeKey = 'dorato:share-notice:v3';
const maxAgeMs = 30 * 60 * 1000;
const batchId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export interface ShareScope {
  id: string;
  ownerId: string | null;
  since: number;
  expiresAt: number | null;
  handoffBatch?: string;
  handoffScopeId?: string;
}

export interface ShareBatchRecord {
  scopeId: string;
  ownerId: string | null;
  expiresAt: number;
  files: { name: string; size: number }[];
  pendingLogin?: boolean;
}

function metaPath(batch: string) {
  return `/__share__/batch/${batch}`;
}

function filePath(batch: string, index: number) {
  return `/__share__/file/${batch}/${index}`;
}

async function readJson<T>(cache: Cache, path: string): Promise<T | null> {
  const entry = await cache.match(path);
  return entry ? ((await entry.json()) as T) : null;
}

async function writeJson(cache: Cache, path: string, value: unknown) {
  await cache.put(path, new Response(JSON.stringify(value)));
}

function readScope(cache: Cache) {
  return readJson<ShareScope>(cache, scopePath);
}

function writeScope(cache: Cache, scope: ShareScope) {
  return writeJson(cache, scopePath, scope);
}

function readBatch(cache: Cache, batch: string) {
  return readJson<ShareBatchRecord>(cache, metaPath(batch));
}

function writeBatch(cache: Cache, batch: string, record: ShareBatchRecord) {
  return writeJson(cache, metaPath(batch), record);
}

async function deleteBatch(cache: Cache, batch: string, fileCount: number) {
  await cache.delete(metaPath(batch));
  await Promise.all(
    Array.from({ length: fileCount }, (_, index) =>
      cache.delete(filePath(batch, index)),
    ),
  );
}

async function prune(cache: Cache, scope: ShareScope | null, now = Date.now()) {
  let bytes = 0;
  const intact = new Set<string>();
  const requests = await cache.keys();
  await Promise.all(
    requests.map(async (request) => {
      const path = new URL(request.url).pathname;
      const batch = path.slice('/__share__/batch/'.length);
      if (!path.startsWith('/__share__/batch/') || !batchId.test(batch)) return;
      const record = await readBatch(cache, batch);
      if (!record) return;
      if (
        record.expiresAt <= now ||
        (record.ownerId === null &&
          record.scopeId !== scope?.id &&
          !(
            record.pendingLogin &&
            scope?.handoffBatch === batch &&
            scope.handoffScopeId === record.scopeId &&
            (scope.expiresAt === null || scope.expiresAt > now)
          )) ||
        (record.ownerId !== null &&
          (record.scopeId !== scope?.id ||
            (scope.expiresAt !== null && scope.expiresAt <= now)))
      ) {
        await deleteBatch(cache, batch, record.files.length);
        return;
      }
      intact.add(batch);
      bytes += record.files.reduce((sum, file) => sum + file.size, 0);
    }),
  );
  // The worker can be terminated between writing a file and recording the batch.
  await Promise.all(
    requests.map(async (request) => {
      const path = new URL(request.url).pathname;
      const batch = /^\/__share__\/file\/([^/]+)\//.exec(path)?.[1];
      if (batch && !intact.has(batch)) await cache.delete(request);
    }),
  );
  return bytes;
}

function withLock<T>(callback: () => Promise<T>): Promise<T> {
  return navigator.locks
    ? navigator.locks.request(cacheName, callback)
    : Promise.reject(new Error('Share inbox locking is unavailable.'));
}

function updateScope(
  storage: Storage,
  ownerId: string | null,
  expiresAt: number | null,
) {
  const previous = JSON.parse(
    storage.getItem(scopeKey) ?? 'null',
  ) as ShareScope | null;
  const scope =
    previous?.ownerId === ownerId &&
    (previous.expiresAt === null || previous.expiresAt > Date.now())
      ? { ...previous, expiresAt }
      : { id: crypto.randomUUID(), ownerId, since: Date.now(), expiresAt };
  if (
    !previous ||
    previous.id !== scope.id ||
    previous.expiresAt !== expiresAt
  ) {
    storage.setItem(scopeKey, JSON.stringify(scope));
  }
  return scope;
}

async function syncScope(storage: Storage) {
  await withLock(async () => {
    for (const key of Object.keys(storage)) {
      if (key.startsWith('dorato:share-owner:v2:')) storage.removeItem(key);
    }
    const scope = JSON.parse(
      storage.getItem(scopeKey) ?? 'null',
    ) as ShareScope | null;
    const cache = await caches.open(cacheName);
    if (scope) await writeScope(cache, scope);
    else await cache.delete(scopePath);
    await prune(cache, scope);
  });
}

export const shareInbox = {
  cacheName,
  scopeKey,
  noticeKey,
  maxAgeMs,
  batchId,
  filePath,
  readScope,
  writeScope,
  readBatch,
  writeBatch,
  deleteBatch,
  prune,
  withLock,
  updateScope,
  syncScope,
};

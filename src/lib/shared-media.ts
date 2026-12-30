const SHARE_INBOX_CACHE = 'dorato-share-inbox-v1';
const SHARE_MAX_AGE_MS = 30 * 60 * 1000;
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

function safeDecodeFilename(encoded: string | null, fallback: string): string {
  if (!encoded) return fallback;
  try {
    const decoded = decodeURIComponent(encoded).trim();
    return decoded ? decoded.slice(0, 120) : fallback;
  } catch {
    return fallback;
  }
}

export async function readSharedMediaFiles(): Promise<File[]> {
  if (typeof window === 'undefined' || !('caches' in window)) return [];
  try {
    const cache = await window.caches.open(SHARE_INBOX_CACHE);
    const requests = await cache.keys();
    const now = Date.now();
    const files: File[] = [];

    for (const request of requests) {
      const response = await cache.match(request);
      if (!response) continue;
      const sharedAt = Number(response.headers.get('X-Shared-At') ?? '0');
      if (!Number.isFinite(sharedAt) || now - sharedAt > SHARE_MAX_AGE_MS) {
        await cache.delete(request);
        continue;
      }
      const blob = await response.blob();
      const mimeType = blob.type.split(';')[0]?.trim().toLowerCase() ?? '';
      if (!blob.size || !ALLOWED_MIME_TYPES.has(mimeType)) continue;
      const normalizedType = mimeType === 'image/jpg' ? 'image/jpeg' : mimeType;
      const name = safeDecodeFilename(
        response.headers.get('X-File-Name'),
        `shared-${files.length + 1}.jpg`,
      );
      files.push(new File([blob], name, { type: normalizedType }));
    }

    return files;
  } catch {
    return [];
  }
}

export async function clearSharedMediaFiles(): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    await window.caches.delete(SHARE_INBOX_CACHE);
  } catch {
    // Ignore cache cleanup errors.
  }
}

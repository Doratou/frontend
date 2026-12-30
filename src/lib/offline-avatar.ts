import { getAuthenticatedOwnerId } from './offline-session';
import settings from './offline-settings.json';

const MAX_DATA_URL_LENGTH = 90_000;
const AVATAR_PX = 96;
const SAFE_DATA_IMAGE_RE = /^data:image\/(?:webp|jpeg|png);base64,/i;

interface SavedOfflineAvatar {
  ownerId: string;
  source: string;
  dataUrl: string;
}

function isSavedOfflineAvatar(value: unknown): value is SavedOfflineAvatar {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.ownerId === 'string' &&
    typeof record.source === 'string' &&
    typeof record.dataUrl === 'string' &&
    SAFE_DATA_IMAGE_RE.test(record.dataUrl)
  );
}

function blobToDataUrl(blob: Blob): Promise<string | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve(typeof reader.result === 'string' ? reader.result : null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });
}

async function compressToTinyDataUrl(src: string): Promise<string | null> {
  try {
    const response = await fetch(src);
    if (!response.ok) return null;
    const blob = await response.blob();
    if (
      !blob.type.startsWith('image/') ||
      blob.type.toLowerCase() === 'image/svg+xml'
    ) {
      return null;
    }

    if (typeof createImageBitmap === 'function') {
      let bitmap: ImageBitmap | null = null;
      try {
        bitmap = await createImageBitmap(blob);
        const side = Math.min(bitmap.width, bitmap.height);
        if (side > 0) {
          const canvas = document.createElement('canvas');
          canvas.width = AVATAR_PX;
          canvas.height = AVATAR_PX;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            const sx = Math.floor((bitmap.width - side) / 2);
            const sy = Math.floor((bitmap.height - side) / 2);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(
              bitmap,
              sx,
              sy,
              side,
              side,
              0,
              0,
              AVATAR_PX,
              AVATAR_PX,
            );
            const webp = canvas.toDataURL('image/webp', 0.8);
            if (
              SAFE_DATA_IMAGE_RE.test(webp) &&
              webp.length <= MAX_DATA_URL_LENGTH
            ) {
              return webp;
            }
            const jpeg = canvas.toDataURL('image/jpeg', 0.8);
            if (
              SAFE_DATA_IMAGE_RE.test(jpeg) &&
              jpeg.length <= MAX_DATA_URL_LENGTH
            ) {
              return jpeg;
            }
          }
        }
      } finally {
        bitmap?.close();
      }
    }

    const raw = await blobToDataUrl(blob);
    return raw &&
      SAFE_DATA_IMAGE_RE.test(raw) &&
      raw.length <= MAX_DATA_URL_LENGTH
      ? raw
      : null;
  } catch {
    return null;
  }
}

export async function saveOfflineAvatar(ownerId: string, sourceUrl: string) {
  try {
    if (!ownerId || !sourceUrl || ownerId !== getAuthenticatedOwnerId()) return;

    const rawExisting = localStorage.getItem(settings.avatarKey);
    const existing: unknown = rawExisting ? JSON.parse(rawExisting) : null;
    if (
      isSavedOfflineAvatar(existing) &&
      existing.ownerId === ownerId &&
      existing.source === sourceUrl
    ) {
      return;
    }

    let candidateSrc = sourceUrl;
    if (!sourceUrl.startsWith('data:') && !sourceUrl.startsWith('blob:')) {
      const { resolveLightweightAvatarUrl } =
        await import('@/lib/avatar-cache');
      const resolved = await resolveLightweightAvatarUrl(sourceUrl, 'low');
      if (resolved.status === 'error') return;
      candidateSrc = resolved.src;
    }

    const dataUrl = candidateSrc.startsWith('data:')
      ? SAFE_DATA_IMAGE_RE.test(candidateSrc) &&
        candidateSrc.length <= MAX_DATA_URL_LENGTH
        ? candidateSrc
        : null
      : await compressToTinyDataUrl(candidateSrc);

    if (!dataUrl || ownerId !== getAuthenticatedOwnerId()) return;
    localStorage.setItem(
      settings.avatarKey,
      JSON.stringify({
        ownerId,
        source: sourceUrl,
        dataUrl,
      } satisfies SavedOfflineAvatar),
    );
  } catch {
    // Offline avatar caching is best-effort and must never fail online flows.
  }
}

export function readOfflineAvatar(expectedOwnerId?: string): string | null {
  try {
    const activeOwnerId = getAuthenticatedOwnerId();
    if (!activeOwnerId) return null;
    if (expectedOwnerId && expectedOwnerId !== activeOwnerId) return null;

    const raw = localStorage.getItem(settings.avatarKey);
    if (!raw) return null;
    const cached: unknown = JSON.parse(raw);
    if (!isSavedOfflineAvatar(cached) || cached.ownerId !== activeOwnerId) {
      return null;
    }
    return cached.dataUrl;
  } catch {
    return null;
  }
}

export function clearOfflineAvatar(ownerId?: string) {
  try {
    if (ownerId) {
      const cached: unknown = JSON.parse(
        localStorage.getItem(settings.avatarKey) ?? 'null',
      );
      if (!isSavedOfflineAvatar(cached) || cached.ownerId !== ownerId) return;
    }
    localStorage.removeItem(settings.avatarKey);
  } catch {
    // Storage may be unavailable.
  }
}

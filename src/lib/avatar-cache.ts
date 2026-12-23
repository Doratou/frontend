import { apiClient } from '@/lib/api/client';
import { env } from '@/lib/api/env';
import { isUnreachableInternalUrl } from '@/utils/url';

const AVATAR_CACHE_NAME = 'dorato-avatar-thumbs-v1';
const THUMB_MAX_PX = 96;
const PROFILE_AVATAR_MAX_PX = 384;
const THUMB_QUALITY = 0.78;
const SKIP_RESIZE_MAX_BYTES = 24 * 1024;
const MAX_MEMORY_ENTRIES = 200;
const MAX_DISK_ENTRIES = 160;
const PRUNE_EVERY_WRITES = 20;
const MAX_CONCURRENT_JOBS = 2;

export type AvatarPriority = 'high' | 'low';

export type AvatarResolveResult =
  | { status: 'ready'; src: string }
  | { status: 'direct'; src: string }
  | { status: 'error' };

const CORS_BLOCKED_STORAGE_KEY = 'dorato:avatar-cors-blocked-origins';

const memoryUrlByKey = new Map<string, string>();
const activeBlobRefs = new Map<string, number>();
const pendingRevokeUrls = new Set<string>();
const directFallbackKeys = new Set<string>();
const corsBlockedOrigins = new Set<string>(loadCorsBlockedOrigins());
const failedImageKeys = new Set<string>();
const inFlightByKey = new Map<string, Promise<AvatarResolveResult>>();

function loadCorsBlockedOrigins(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(CORS_BLOCKED_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function rememberCorsBlockedOrigin(origin: string): void {
  if (corsBlockedOrigins.has(origin)) return;
  corsBlockedOrigins.add(origin);
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      CORS_BLOCKED_STORAGE_KEY,
      JSON.stringify(Array.from(corsBlockedOrigins)),
    );
  } catch {
    // Ignore sessionStorage quota or privacy-mode errors.
  }
}

let thumbCachePromise: Promise<Cache | null> | null = null;
let writesSincePrune = 0;

let sharedCanvas: OffscreenCanvas | HTMLCanvasElement | null = null;
let sharedCtx:
  OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null = null;

let activeJobs = 0;
const highPriorityQueue: (() => void)[] = [];
const lowPriorityQueue: (() => void)[] = [];

// Shared single IntersectionObserver across all UserAvatar instances (inspired by telegram-tt)
// so off-screen rows do not contend with visible above-the-fold avatars.
let sharedVisibilityObserver: IntersectionObserver | null = null;
const visibilityCallbacks = new WeakMap<Element, () => void>();

export function observeAvatarVisibility(
  element: Element,
  onVisible: () => void,
): () => void {
  if (
    typeof window === 'undefined' ||
    typeof IntersectionObserver === 'undefined'
  ) {
    onVisible();
    return () => {};
  }

  if (!sharedVisibilityObserver) {
    sharedVisibilityObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const callback = visibilityCallbacks.get(entry.target);
          visibilityCallbacks.delete(entry.target);
          sharedVisibilityObserver?.unobserve(entry.target);
          callback?.();
        }
      },
      { rootMargin: '160px' },
    );
  }

  visibilityCallbacks.set(element, onVisible);
  sharedVisibilityObserver.observe(element);

  return () => {
    visibilityCallbacks.delete(element);
    sharedVisibilityObserver?.unobserve(element);
  };
}

function enqueueJob<T>(
  task: () => Promise<T>,
  priority: AvatarPriority,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const run = () => {
      activeJobs++;
      task()
        .then(resolve, reject)
        .finally(() => {
          activeJobs--;
          const next = highPriorityQueue.shift() ?? lowPriorityQueue.shift();
          if (next) next();
        });
    };

    if (activeJobs < MAX_CONCURRENT_JOBS) {
      run();
    } else if (priority === 'high') {
      highPriorityQueue.push(run);
    } else {
      lowPriorityQueue.push(run);
    }
  });
}

function getApiBaseHref(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return new URL(env.VITE_API_BASE_URL, window.location.origin).href.replace(
      /\/$/,
      '',
    );
  } catch {
    return null;
  }
}

function parseSafeUrl(rawUrl: string): URL | null {
  if (typeof window === 'undefined') return null;
  try {
    return new URL(rawUrl, window.location.origin);
  } catch {
    return null;
  }
}

/**
 * Normalizes presigned S3/RustFS URLs by stripping volatile `X-Amz-*`
 * signature params so refetches continue hitting the same cached thumbnail.
 */
export function getAvatarCacheKey(rawUrl: string): string {
  const parsed = parseSafeUrl(rawUrl);
  if (!parsed) return rawUrl;

  for (const key of Array.from(parsed.searchParams.keys())) {
    if (key.toLowerCase().startsWith('x-amz-')) {
      parsed.searchParams.delete(key);
    }
  }
  return parsed.href;
}

function isBypassUrl(rawUrl: string): boolean {
  return rawUrl.startsWith('blob:') || rawUrl.startsWith('data:');
}

function safeRevokeBlobUrl(url: string | undefined): void {
  if (!url || !url.startsWith('blob:')) return;
  if ((activeBlobRefs.get(url) ?? 0) > 0) {
    pendingRevokeUrls.add(url);
    return;
  }
  pendingRevokeUrls.delete(url);
  URL.revokeObjectURL(url);
}

/** Retains a blob avatar URL while mounted so LRU eviction defers revocation until unmount. */
export function retainAvatarBlobUrl(url: string): () => void {
  if (!url.startsWith('blob:')) return () => {};
  activeBlobRefs.set(url, (activeBlobRefs.get(url) ?? 0) + 1);
  pendingRevokeUrls.delete(url);

  let released = false;
  return () => {
    if (released) return;
    released = true;
    const next = (activeBlobRefs.get(url) ?? 0) - 1;
    if (next > 0) {
      activeBlobRefs.set(url, next);
      return;
    }
    activeBlobRefs.delete(url);
    if (pendingRevokeUrls.has(url)) {
      pendingRevokeUrls.delete(url);
      URL.revokeObjectURL(url);
    }
  };
}

function rememberMemoryUrl(cacheKey: string, objectUrl: string): string {
  const existing = memoryUrlByKey.get(cacheKey);
  if (existing !== undefined) {
    memoryUrlByKey.delete(cacheKey);
    if (existing !== objectUrl) {
      safeRevokeBlobUrl(existing);
    }
  } else if (memoryUrlByKey.size >= MAX_MEMORY_ENTRIES) {
    let evictKey: string | undefined;
    for (const [key, url] of memoryUrlByKey) {
      if ((activeBlobRefs.get(url) ?? 0) === 0) {
        evictKey = key;
        break;
      }
    }
    if (evictKey === undefined) {
      evictKey = memoryUrlByKey.keys().next().value;
    }
    if (evictKey !== undefined) {
      const oldestUrl = memoryUrlByKey.get(evictKey);
      memoryUrlByKey.delete(evictKey);
      safeRevokeBlobUrl(oldestUrl);
    }
  }
  memoryUrlByKey.set(cacheKey, objectUrl);
  return objectUrl;
}

/** Records an avatar URL whose <img> load failed so other instances skip straight to fallback. */
export function markAvatarUrlFailed(rawUrl: string): void {
  if (isBypassUrl(rawUrl)) return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  failedImageKeys.add(getAvatarCacheKey(rawUrl));
}

/** Returns true if this avatar URL previously failed or points to an internal cluster host. */
export function isAvatarUrlFailed(rawUrl: string): boolean {
  if (isBypassUrl(rawUrl)) return false;
  if (isUnreachableInternalUrl(rawUrl)) return true;
  return failedImageKeys.has(getAvatarCacheKey(rawUrl));
}

/** Synchronous Tier-1 lookup for instant zero-flicker renders. */
export function getCachedAvatarMemorySrc(rawUrl: string): string | null {
  if (isBypassUrl(rawUrl)) return rawUrl;
  const key = getAvatarCacheKey(rawUrl);
  const cached = memoryUrlByKey.get(key);
  if (cached) {
    memoryUrlByKey.delete(key);
    memoryUrlByKey.set(key, cached);
    return cached;
  }
  if (directFallbackKeys.has(key)) return rawUrl;
  return null;
}

function openThumbCache(): Promise<Cache | null> {
  if (typeof window === 'undefined' || !('caches' in window)) {
    return Promise.resolve(null);
  }
  if (!thumbCachePromise) {
    thumbCachePromise = window.caches.open(AVATAR_CACHE_NAME).catch(() => null);
  }
  return thumbCachePromise;
}

async function readFromDiskCache(cacheKey: string): Promise<Blob | null> {
  const cache = await openThumbCache();
  if (!cache) return null;
  try {
    const match = await cache.match(cacheKey);
    if (!match) return null;
    const blob = await match.blob();
    return blob.size > 0 ? blob : null;
  } catch {
    return null;
  }
}

async function writeToDiskCache(cacheKey: string, blob: Blob): Promise<void> {
  const cache = await openThumbCache();
  if (!cache) return;
  try {
    await cache.put(
      cacheKey,
      new Response(blob, {
        headers: {
          'Content-Type': blob.type || 'image/webp',
          'Cache-Control': 'public, max-age=2592000',
        },
      }),
    );

    writesSincePrune++;
    if (writesSincePrune < PRUNE_EVERY_WRITES) return;
    writesSincePrune = 0;

    const keys = await cache.keys();
    if (keys.length > MAX_DISK_ENTRIES) {
      const overflow = keys.length - MAX_DISK_ENTRIES;
      await Promise.all(
        keys.slice(0, overflow).map((req) => cache.delete(req)),
      );
    }
  } catch {
    // Ignore quota or private-mode CacheStorage errors gracefully.
  }
}

function getThumbnailCanvasContext(target: number) {
  if (target === THUMB_MAX_PX && sharedCanvas && sharedCtx) {
    sharedCtx.clearRect(0, 0, target, target);
    return { canvas: sharedCanvas, ctx: sharedCtx };
  }

  let canvas: OffscreenCanvas | HTMLCanvasElement;
  let ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null;
  if (typeof OffscreenCanvas !== 'undefined') {
    const offscreen = new OffscreenCanvas(target, target);
    canvas = offscreen;
    ctx = offscreen.getContext('2d');
  } else {
    const domCanvas = document.createElement('canvas');
    domCanvas.width = target;
    domCanvas.height = target;
    canvas = domCanvas;
    ctx = domCanvas.getContext('2d');
  }
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'medium';

  if (target === THUMB_MAX_PX) {
    sharedCanvas = canvas;
    sharedCtx = ctx;
  }

  return { canvas, ctx };
}

async function encodeCanvasBlob(
  canvas: OffscreenCanvas | HTMLCanvasElement,
  mimeType: string,
  quality: number,
): Promise<Blob | null> {
  if (
    typeof OffscreenCanvas !== 'undefined' &&
    canvas instanceof OffscreenCanvas
  ) {
    return canvas.convertToBlob({ type: mimeType, quality });
  }
  return new Promise<Blob | null>((resolve) => {
    (canvas as HTMLCanvasElement).toBlob(resolve, mimeType, quality);
  });
}

export async function prepareProfileAvatarUpload(file: File): Promise<File> {
  if (
    file.type !== 'image/jpeg' ||
    file.size <= SKIP_RESIZE_MAX_BYTES ||
    typeof createImageBitmap !== 'function'
  ) {
    return file;
  }

  let bitmap: ImageBitmap | undefined;
  try {
    bitmap = await createImageBitmap(file);
    const scale = PROFILE_AVATAR_MAX_PX / Math.max(bitmap.width, bitmap.height);
    if (scale >= 1) return file;

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const resized = await encodeCanvasBlob(canvas, 'image/jpeg', 0.85);
    return resized?.type === 'image/jpeg' &&
      resized.size > 0 &&
      resized.size < file.size
      ? new File([resized], file.name, { type: resized.type })
      : file;
  } catch {
    return file;
  } finally {
    bitmap?.close();
  }
}

async function downscaleToThumbnail(blob: Blob): Promise<Blob> {
  if (
    blob.type &&
    blob.type !== 'application/octet-stream' &&
    !blob.type.startsWith('image/')
  ) {
    throw new Error('Not an image');
  }
  if (blob.type === 'image/svg+xml' || blob.size <= SKIP_RESIZE_MAX_BYTES) {
    return blob;
  }
  if (typeof createImageBitmap !== 'function') {
    return blob;
  }

  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await createImageBitmap(blob);
    const side = Math.min(bitmap.width, bitmap.height);
    if (side <= 0) return blob;

    const target = Math.min(side, THUMB_MAX_PX);
    if (
      bitmap.width <= THUMB_MAX_PX &&
      bitmap.height <= THUMB_MAX_PX &&
      blob.size <= 40 * 1024
    ) {
      return blob;
    }

    const surface = getThumbnailCanvasContext(target);
    if (!surface) return blob;

    const sx = Math.floor((bitmap.width - side) / 2);
    const sy = Math.floor((bitmap.height - side) / 2);
    surface.ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, target, target);

    const webp = await encodeCanvasBlob(
      surface.canvas,
      'image/webp',
      THUMB_QUALITY,
    );
    if (webp && webp.size > 0 && webp.size < blob.size) {
      return webp;
    }

    const jpeg = await encodeCanvasBlob(
      surface.canvas,
      'image/jpeg',
      THUMB_QUALITY,
    );
    if (jpeg && jpeg.size > 0 && jpeg.size < blob.size) {
      return jpeg;
    }

    return blob;
  } catch {
    return blob;
  } finally {
    bitmap?.close();
  }
}

async function fetchOriginalBlob(
  rawUrl: string,
  parsed: URL,
): Promise<{ blob: Blob } | { directOnly: true } | { failed: true }> {
  const apiBaseHref = getApiBaseHref();
  if (apiBaseHref && parsed.href.startsWith(`${apiBaseHref}/`)) {
    try {
      const response = await apiClient.get<Blob>(parsed.href, {
        responseType: 'blob',
      });
      return { blob: response.data };
    } catch {
      return { failed: true };
    }
  }

  if (corsBlockedOrigins.has(parsed.origin)) {
    return { directOnly: true };
  }

  try {
    const response = await fetch(rawUrl, {
      mode: 'cors',
      credentials: 'omit',
    });
    if (!response.ok) {
      return { failed: true };
    }
    const blob = await response.blob();
    return { blob };
  } catch {
    if (typeof navigator === 'undefined' || navigator.onLine) {
      rememberCorsBlockedOrigin(parsed.origin);
    }
    return { directOnly: true };
  }
}

/**
 * Resolves a lightweight 96x96 WebP thumbnail from memory or CacheStorage, or
 * downloads and downscales it once on a prioritized bounded worker queue.
 */
export function resolveLightweightAvatarUrl(
  rawUrl: string,
  priority: AvatarPriority = 'high',
): Promise<AvatarResolveResult> {
  if (isBypassUrl(rawUrl)) {
    return Promise.resolve({ status: 'ready', src: rawUrl });
  }
  if (isUnreachableInternalUrl(rawUrl)) {
    return Promise.resolve({ status: 'error' });
  }

  const cacheKey = getAvatarCacheKey(rawUrl);
  const memoryHit = memoryUrlByKey.get(cacheKey);
  if (memoryHit) {
    memoryUrlByKey.delete(cacheKey);
    memoryUrlByKey.set(cacheKey, memoryHit);
    return Promise.resolve({ status: 'ready', src: memoryHit });
  }
  if (directFallbackKeys.has(cacheKey)) {
    return Promise.resolve({ status: 'direct', src: rawUrl });
  }

  const existing = inFlightByKey.get(cacheKey);
  if (existing) return existing;

  const parsed = parseSafeUrl(rawUrl);
  if (!parsed) {
    return Promise.resolve({ status: 'error' });
  }

  const job = (async (): Promise<AvatarResolveResult> => {
    const diskBlob = await readFromDiskCache(cacheKey);
    if (diskBlob) {
      const objectUrl = rememberMemoryUrl(
        cacheKey,
        URL.createObjectURL(diskBlob),
      );
      return { status: 'ready', src: objectUrl };
    }

    return enqueueJob<AvatarResolveResult>(async () => {
      const memAgain = memoryUrlByKey.get(cacheKey);
      if (memAgain) return { status: 'ready', src: memAgain };

      const fetched = await fetchOriginalBlob(rawUrl, parsed);
      if ('failed' in fetched) {
        return { status: 'error' };
      }
      if ('directOnly' in fetched) {
        directFallbackKeys.add(cacheKey);
        return { status: 'direct', src: rawUrl };
      }

      try {
        const thumbBlob = await downscaleToThumbnail(fetched.blob);
        void writeToDiskCache(cacheKey, thumbBlob);
        const objectUrl = rememberMemoryUrl(
          cacheKey,
          URL.createObjectURL(thumbBlob),
        );
        return { status: 'ready', src: objectUrl };
      } catch {
        return { status: 'error' };
      }
    }, priority);
  })().finally(() => {
    inFlightByKey.delete(cacheKey);
  });

  inFlightByKey.set(cacheKey, job);
  return job;
}

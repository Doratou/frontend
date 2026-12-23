import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  fetchGalleryAttachmentBlob,
  getGalleryMedia,
} from '@/features/gallery/api/media';
import { galleryKeys } from '@/features/gallery/api/query-keys';
import type { GalleryMediaKind } from '@/features/gallery/types';
import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { useAuthStore } from '@/stores/auth-store';
import { isUnreachableInternalUrl } from '@/utils/url';

const BLOB_CACHE_STALE_MS = 30 * 60_000;
const MAX_CACHED_BLOB_URLS = 150;
const MAX_PERSISTENT_BLOB_BYTES = 10 * 1024 * 1024;

interface BlobCacheEntry {
  url: string;
  refs: number;
  transient: boolean;
}

// Session-scoped, ref-counted LRU cache so React 19 StrictMode double-mounts
// never revoke an active blob: URL, active elements are never evicted, and
// logout/account changes immediately release all object URLs.
const blobUrlCache = new Map<string, BlobCacheEntry>();
const keyByUrl = new Map<string, string>();
let trackedSessionUserId: string | null =
  useAuthStore.getState().user?.id ?? null;

function clearAllBlobUrls(): void {
  for (const entry of blobUrlCache.values()) {
    URL.revokeObjectURL(entry.url);
  }
  blobUrlCache.clear();
  keyByUrl.clear();
}

useAuthStore.subscribe((state) => {
  const nextUserId = state.user?.id ?? null;
  if (nextUserId !== trackedSessionUserId) {
    trackedSessionUserId = nextUserId;
    clearAllBlobUrls();
  }
});

function evictUnusedBlobUrls(): void {
  if (blobUrlCache.size <= MAX_CACHED_BLOB_URLS) return;
  for (const [key, entry] of blobUrlCache.entries()) {
    if (blobUrlCache.size <= MAX_CACHED_BLOB_URLS) break;
    if (entry.refs > 0) continue;
    blobUrlCache.delete(key);
    keyByUrl.delete(entry.url);
    URL.revokeObjectURL(entry.url);
  }
}

function rememberBlobUrl(cacheKey: string, blob: Blob): string {
  const existing = blobUrlCache.get(cacheKey);
  if (existing) {
    blobUrlCache.delete(cacheKey);
    blobUrlCache.set(cacheKey, existing);
    return existing.url;
  }

  const objectUrl = URL.createObjectURL(blob);
  const entry: BlobCacheEntry = {
    url: objectUrl,
    refs: 0,
    transient: blob.size > MAX_PERSISTENT_BLOB_BYTES,
  };
  blobUrlCache.set(cacheKey, entry);
  keyByUrl.set(objectUrl, cacheKey);
  evictUnusedBlobUrls();
  return objectUrl;
}

function useRetainBlobUrl(url: string | null): void {
  useEffect(() => {
    if (!url) return;
    const key = keyByUrl.get(url);
    if (!key) return;
    const entry = blobUrlCache.get(key);
    if (!entry) return;
    entry.refs += 1;

    return () => {
      const currentKey = keyByUrl.get(url);
      if (!currentKey) return;
      const currentEntry = blobUrlCache.get(currentKey);
      if (!currentEntry) return;
      currentEntry.refs = Math.max(0, currentEntry.refs - 1);
      if (currentEntry.transient && currentEntry.refs === 0) {
        blobUrlCache.delete(currentKey);
        keyByUrl.delete(url);
        URL.revokeObjectURL(currentEntry.url);
      }
    };
  }, [url]);
}

async function fetchFirstAvailableBlobUrl(
  cacheKey: string,
  ids: readonly number[],
  signal?: AbortSignal,
): Promise<string> {
  const cached = blobUrlCache.get(cacheKey);
  if (cached) {
    blobUrlCache.delete(cacheKey);
    blobUrlCache.set(cacheKey, cached);
    return cached.url;
  }

  for (const id of ids) {
    try {
      const blob = await fetchGalleryAttachmentBlob(id, signal);
      if (blob.size > 0) {
        return rememberBlobUrl(cacheKey, blob);
      }
    } catch (error) {
      if (axios.isCancel(error)) {
        throw error;
      }
    }
  }
  throw new Error('Failed to load gallery attachment blob');
}

/**
 * Tries `primaryUrl` first and falls back to authenticated `/attachments/:id/download`
 * blob fetching when direct storage URLs fail (e.g. unreachable internal host or expired URL).
 */
export function useGalleryMediaSrc({
  primaryUrl,
  fallbackAttachmentIds = [],
}: {
  primaryUrl: string | null;
  fallbackAttachmentIds?: readonly (number | null | undefined)[];
}) {
  const [failedUrls, setFailedUrls] = useState<Record<string, true>>({});
  const sessionUserId = useAuthStore((s) => s.user?.id ?? 'anon');

  const validIds = useMemo(
    () =>
      Array.from(
        new Set(
          fallbackAttachmentIds.filter(
            (id): id is number =>
              typeof id === 'number' && Number.isInteger(id) && id > 0,
          ),
        ),
      ),
    [fallbackAttachmentIds],
  );

  const idsKey = validIds.join(',');
  const cacheKey = `${sessionUserId}:att:${idsKey}`;
  // Skip cluster-internal storage URLs immediately when an authenticated attachment fallback exists.
  const primaryUnreachable = Boolean(
    primaryUrl && isUnreachableInternalUrl(primaryUrl) && validIds.length > 0,
  );
  const primaryFailed =
    primaryUnreachable || Boolean(primaryUrl && failedUrls[primaryUrl]);
  const shouldFetchBlob = validIds.length > 0 && (!primaryUrl || primaryFailed);

  const blobQuery = useQuery({
    queryKey: [...galleryKeys.all, 'blob-url', sessionUserId, idsKey] as const,
    queryFn: ({ signal }) =>
      fetchFirstAvailableBlobUrl(cacheKey, validIds, signal),
    enabled: shouldFetchBlob,
    staleTime: BLOB_CACHE_STALE_MS,
    gcTime: BLOB_CACHE_STALE_MS,
    retry: 1,
  });

  const blobUrl = blobQuery.data ?? null;
  useRetainBlobUrl(blobUrl);

  const blobFailed = Boolean(blobUrl && failedUrls[blobUrl]);

  const src =
    primaryUrl && !primaryFailed
      ? primaryUrl
      : blobUrl && !blobFailed
        ? blobUrl
        : null;

  const isLoadingFallback = shouldFetchBlob && blobQuery.isPending;

  const onError = useCallback(() => {
    if (!src) return;
    setFailedUrls((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  }, [src]);

  return { src, onError, isLoadingFallback };
}

/**
 * Resolves an album cover image, falling back via `Get Gallery Media` +
 * authenticated blob download if `coverUrl` fails to load directly.
 */
export function useAlbumCoverSrc({
  coverUrl,
  coverKind,
  groupId,
  albumId,
  coverMediaId,
}: {
  coverUrl: string | null;
  coverKind?: GalleryMediaKind | null;
  groupId: string;
  albumId: string;
  coverMediaId: string | null;
}) {
  const admin = useGroupAdminMode();
  const [failedUrls, setFailedUrls] = useState<Record<string, true>>({});
  const sessionUserId = useAuthStore((s) => s.user?.id ?? 'anon');

  const primaryUnreachable = Boolean(
    coverUrl && isUnreachableInternalUrl(coverUrl) && coverMediaId,
  );
  const primaryFailed =
    primaryUnreachable || Boolean(coverUrl && failedUrls[coverUrl]);
  const missingImageCoverUrl =
    !coverUrl && coverKind === 'IMAGE' && Boolean(coverMediaId);
  const needsFallback = Boolean(
    coverMediaId && (primaryFailed || missingImageCoverUrl),
  );

  const blobQuery = useQuery({
    queryKey: [
      ...galleryKeys.album(groupId, albumId),
      'cover-blob-url',
      sessionUserId,
      coverMediaId ?? '',
    ] as const,
    queryFn: async ({ signal }) => {
      if (!coverMediaId) throw new Error('Missing coverMediaId');
      const media = await getGalleryMedia(
        { groupId, albumId, mediaId: coverMediaId },
        signal,
        admin,
      );
      const ids: number[] = [];
      if (media.previewAttachmentId) ids.push(media.previewAttachmentId);
      if (media.kind === 'IMAGE' && media.attachmentId) {
        ids.push(media.attachmentId);
      }
      if (ids.length === 0) throw new Error('No cover attachment available');
      return fetchFirstAvailableBlobUrl(
        `${sessionUserId}:cover:${groupId}:${albumId}:${coverMediaId}:${ids.join(',')}`,
        ids,
        signal,
      );
    },
    enabled: needsFallback,
    staleTime: BLOB_CACHE_STALE_MS,
    gcTime: BLOB_CACHE_STALE_MS,
    retry: 1,
  });

  const blobUrl = blobQuery.data ?? null;
  useRetainBlobUrl(blobUrl);

  const blobFailed = Boolean(blobUrl && failedUrls[blobUrl]);

  const src =
    coverUrl && !primaryFailed
      ? coverUrl
      : blobUrl && !blobFailed
        ? blobUrl
        : null;

  const isLoadingFallback = needsFallback && blobQuery.isPending;

  const onError = useCallback(() => {
    if (!src) return;
    setFailedUrls((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  }, [src]);

  return { src, onError, isLoadingFallback };
}

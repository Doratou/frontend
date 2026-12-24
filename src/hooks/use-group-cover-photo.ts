import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAttachmentUrl } from './use-attachment-url';
import {
  downloadAttachmentBlob,
  getAttachmentDownloadUrl,
} from '@/lib/api/attachments';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import { isUnreachableInternalUrl } from '@/utils/url';

const COVER_STALE_MS = 30 * 60_000;

/**
 * Resolves a group's cover photo by trying `photoSrc` / shared attachment
 * `access_url` first, and falling back to authenticated blob download
 * (`/attachments/:id/download`) if `access_url` fails.
 */
export function useGroupCoverPhoto(
  photoSrc?: string,
  coverAttachmentId?: string,
) {
  const [failedUrls, setFailedUrls] = useState<Record<string, true>>({});
  const attachmentId = coverAttachmentId ?? '';
  const needsAuthenticatedDownload = Boolean(
    attachmentId && photoSrc === getAttachmentDownloadUrl(attachmentId),
  );

  const { data: accessUrl, isError: isAccessUrlError } = useAttachmentUrl(
    attachmentId && !photoSrc ? attachmentId : null,
  );

  const primaryUrl = photoSrc ?? accessUrl;
  const primaryUnreachable = isUnreachableInternalUrl(primaryUrl);
  const primaryFailed =
    needsAuthenticatedDownload ||
    primaryUnreachable ||
    Boolean(primaryUrl && failedUrls[primaryUrl]);
  const needsBlobFallback =
    Boolean(attachmentId) && (isAccessUrlError || primaryFailed);

  const { data: blob } = useQuery({
    queryKey: ROOT_QUERY_KEYS.groupCoverBlob(attachmentId),
    queryFn: ({ signal }) => downloadAttachmentBlob(attachmentId, signal),
    enabled: needsBlobFallback,
    staleTime: COVER_STALE_MS,
  });

  const [objectUrl, setObjectUrl] = useState<{ blob: Blob; url: string }>();
  useEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    let active = true;
    queueMicrotask(() => {
      if (active) setObjectUrl({ blob, url });
    });
    return () => {
      active = false;
      URL.revokeObjectURL(url);
    };
  }, [blob]);
  const blobUrl = objectUrl?.blob === blob ? objectUrl?.url : undefined;

  const src =
    !primaryFailed && primaryUrl
      ? primaryUrl
      : blobUrl && !failedUrls[blobUrl]
        ? blobUrl
        : undefined;

  const onError = useCallback(() => {
    if (src) {
      setFailedUrls((prev) => ({ ...prev, [src]: true }));
    }
  }, [src]);

  return useMemo(() => ({ src, onError }), [src, onError]);
}

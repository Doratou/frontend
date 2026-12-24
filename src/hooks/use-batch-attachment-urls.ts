import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getBatchAttachmentUrls } from '@/lib/api/attachments';
import { ATTACHMENT_URL_STALE_MS } from './use-attachment-url';

const EMPTY_URL_MAP = new Map<number, string>();

/**
 * Batch-resolves viewable URLs for attachment IDs missing pre-signed URLs.
 * Caches results per sorted deduplicated ID set for 30 minutes.
 */
export function useBatchAttachmentUrlsQuery(
  attachmentIds: readonly (number | null | undefined)[],
) {
  const normalizedIds = useMemo(() => {
    const unique = new Set<number>();
    for (const id of attachmentIds) {
      if (typeof id === 'number' && Number.isInteger(id) && id > 0) {
        unique.add(id);
      }
    }
    return Array.from(unique).sort((a, b) => a - b);
  }, [attachmentIds]);

  return useQuery({
    queryKey: ['attachments', 'batch-urls', ...normalizedIds] as const,
    queryFn: ({ signal }) =>
      getBatchAttachmentUrls(normalizedIds, '1h', signal),
    enabled: normalizedIds.length > 0,
    staleTime: ATTACHMENT_URL_STALE_MS,
    retry: false,
  });
}

export function useBatchAttachmentUrls(
  attachmentIds: readonly (number | null | undefined)[],
): ReadonlyMap<number, string> {
  return useBatchAttachmentUrlsQuery(attachmentIds).data ?? EMPTY_URL_MAP;
}

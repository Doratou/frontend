import { useQuery } from '@tanstack/react-query';
import {
  ATTACHMENT_URL_STALE_MS,
  getAttachmentUrl,
} from '@/lib/api/attachments';

export { ATTACHMENT_URL_STALE_MS };

export const attachmentUrlKey = (attachmentId: string) =>
  ['attachments', 'detail', attachmentId] as const;

/** The URL stays undefined while loading, on error, or when there is no attachment. */
export function useAttachmentUrl(attachmentId: string | null) {
  return useQuery({
    queryKey: attachmentUrlKey(attachmentId ?? ''),
    queryFn: ({ signal }) => getAttachmentUrl(attachmentId ?? '', signal),
    enabled: Boolean(attachmentId),
    staleTime: ATTACHMENT_URL_STALE_MS,
  });
}

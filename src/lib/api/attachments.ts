import axios, { isAxiosError } from 'axios';
import { z } from 'zod';
import { apiClient } from './client';
import { successEnvelopeSchema, unwrapEnvelope } from './envelope';
import { env } from './env';
import { ApiError } from './error';

export type AttachmentType =
  | 'PROFILE_IMAGE'
  | 'GROUP_COVER'
  | 'GALLERY_IMAGE'
  | 'EXPENSE_RECEIPT'
  | 'SETTLEMENT_RECEIPT'
  | 'GALLERY_VIDEO';

// Presigned URLs are valid for 1 hour by default; refresh after half of that.
export const ATTACHMENT_URL_STALE_MS = 30 * 60_000;

export interface UploadAttachmentInput {
  file: File;
  type: AttachmentType;
  isPublic?: boolean;
  groupId?: number | string;
  timeoutMs?: number;
  onUploadProgress?: (percent: number) => void;
}

export interface UploadedAttachment {
  id: number;
  accessUrl: string | null;
}

// Only the presigned URL is needed; the other metadata fields are ignored.
const attachmentSchema = z.object({ access_url: z.url() });

const uploadedAttachmentDtoSchema = z.object({
  id: z.coerce.number().int().positive(),
  access_url: z.url().nullable().optional(),
});

export function getAttachmentDownloadUrl(
  attachmentId: string | number,
): string {
  const base = env.VITE_API_BASE_URL.replace(/\/$/, '');
  return `${base}/attachments/${encodeURIComponent(String(attachmentId))}/download`;
}

export async function downloadAttachmentBlob(
  attachmentId: string,
  signal?: AbortSignal,
): Promise<Blob> {
  const response = await apiClient.get<Blob>(
    `/attachments/${encodeURIComponent(attachmentId)}/download`,
    { responseType: 'blob', signal },
  );
  return response.data;
}

/** Resolves an attachment id (for example a profile picture) to a viewable URL. */
export async function getAttachmentUrl(
  attachmentId: string,
  signal?: AbortSignal,
): Promise<string> {
  // Relative to VITE_API_BASE_URL, which already includes the /api/v1 prefix.
  const response = await apiClient.get<unknown>(
    `/attachments/${encodeURIComponent(attachmentId)}`,
    { signal },
  );
  return unwrapEnvelope(response.data, attachmentSchema).access_url;
}

/**
 * Uploads a single file via multipart/form-data to POST /attachments/upload.
 * Uses an extended timeout so 5 MiB uploads succeed on slower connections.
 */
export async function uploadAttachment(
  {
    file,
    type,
    isPublic,
    groupId,
    timeoutMs = 120_000,
    onUploadProgress,
  }: UploadAttachmentInput,
  signal?: AbortSignal,
): Promise<UploadedAttachment> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('type', type);
  if (isPublic !== undefined) {
    formData.append('is_public', String(isPublic));
  }
  if (groupId !== undefined) {
    formData.append('group_id', String(groupId));
  }

  const response = await apiClient.post<unknown>(
    '/attachments/upload',
    formData,
    {
      signal,
      timeout: timeoutMs,
      onUploadProgress: onUploadProgress
        ? (event) => {
            if (!event.total || event.total <= 0) return;
            const percent = Math.min(
              100,
              Math.max(0, Math.round((event.loaded / event.total) * 100)),
            );
            onUploadProgress(percent);
          }
        : undefined,
    },
  );

  const envelope = successEnvelopeSchema.safeParse(response.data);
  if (!envelope.success) {
    throw new ApiError('پاسخ سرور برای بارگذاری فایل معتبر نیست.');
  }

  const parsed = uploadedAttachmentDtoSchema.safeParse(envelope.data.data);
  if (!parsed.success) {
    throw new ApiError('شناسه فایل بارگذاری‌شده معتبر نیست.');
  }

  return {
    id: parsed.data.id,
    accessUrl: parsed.data.access_url ?? null,
  };
}

/** Soft-deletes an unlinked attachment via DELETE /attachments/:id. */
export async function deleteAttachment(
  attachmentId: number | string,
  signal?: AbortSignal,
): Promise<void> {
  await apiClient.delete(
    `/attachments/${encodeURIComponent(String(attachmentId))}`,
    { signal },
  );
}

const batchAttachmentUrlsSchema = z.object({
  urls: z.array(
    z.object({
      id: z.coerce.number().int().positive(),
      access_url: z.url().nullable().optional(),
    }),
  ),
});

const BATCH_URLS_MAX_IDS = 100;
let preferredBatchField: 'attachment_ids' | 'ids' = 'attachment_ids';

async function fetchBatchUrlChunk(
  chunk: number[],
  expiry: string,
  signal?: AbortSignal,
) {
  const postWithBody = (field: 'attachment_ids' | 'ids') =>
    apiClient.post<unknown>(
      '/attachments/batch/urls',
      { [field]: chunk },
      { params: { expiry }, signal },
    );

  try {
    return await postWithBody(preferredBatchField);
  } catch (error) {
    // Current Bruno docs specify `attachment_ids`; fall back to legacy `ids` only if 400 occurs.
    if (
      preferredBatchField === 'attachment_ids' &&
      isAxiosError(error) &&
      error.response?.status === 400
    ) {
      const retryResponse = await postWithBody('ids');
      preferredBatchField = 'ids';
      return retryResponse;
    }
    throw error;
  }
}

/**
 * Resolves signed/public access URLs for a list of attachment IDs in batches.
 * Fails gracefully per batch so an inaccessible avatar does not block others.
 */
export async function getBatchAttachmentUrls(
  attachmentIds: readonly number[],
  expiry = '1h',
  signal?: AbortSignal,
): Promise<Map<number, string>> {
  const uniqueIds = Array.from(
    new Set(
      attachmentIds.filter(
        (id) => typeof id === 'number' && Number.isInteger(id) && id > 0,
      ),
    ),
  );
  const resolved = new Map<number, string>();
  if (uniqueIds.length === 0) return resolved;

  for (let i = 0; i < uniqueIds.length; i += BATCH_URLS_MAX_IDS) {
    const chunk = uniqueIds.slice(i, i + BATCH_URLS_MAX_IDS);
    try {
      const response = await fetchBatchUrlChunk(chunk, expiry, signal);
      const parsed = unwrapEnvelope(response.data, batchAttachmentUrlsSchema);
      for (const item of parsed.urls) {
        if (item.access_url) {
          resolved.set(item.id, item.access_url);
        }
      }
    } catch (error) {
      if (axios.isCancel(error)) {
        throw error;
      }
      if (import.meta.env.DEV) {
        console.warn('Batch attachment URL resolution failed:', error);
      }
    }
  }

  return resolved;
}

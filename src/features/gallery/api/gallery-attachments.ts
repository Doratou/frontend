import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { stripFileExtension } from '@/features/gallery/format';
import type { UploadedGalleryPhotoInput } from '@/features/gallery/types';
import {
  ATTACHMENT_URL_STALE_MS,
  deleteAttachment,
  getBatchAttachmentUrls,
  uploadAttachment,
} from '@/lib/api/attachments';
import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';
import { ApiError } from '@/lib/api/error';
import { fetchAllPages } from '@/lib/api/pagination';
import { galleryKeys } from './query-keys';

const attachmentItemSchema = z.object({
  id: z.coerce.number().int().positive(),
  uploader_user_id: z.coerce.number().int().positive().nullable().optional(),
  uploaded_by: z.coerce.number().int().positive().nullable().optional(),
  uploaded_by_user_id: z.coerce.number().int().positive().nullable().optional(),
  uploader_id: z.coerce.number().int().positive().nullable().optional(),
  user_id: z.coerce.number().int().positive().nullable().optional(),
  created_by: z.coerce.number().int().positive().nullable().optional(),
  created_by_user_id: z.coerce.number().int().positive().nullable().optional(),
  uploader_name: z.string().nullable().optional(),
  original_filename: z.string().nullable().optional(),
  access_url: z.string().nullable().optional(),
  created_at: z.string().nullable().optional(),
});

const groupAttachmentsPageSchema = z.object({
  items: z.array(attachmentItemSchema),
  total: z.number().int().nonnegative().nullable().optional(),
});

const batchUploadItemSchema = z.object({
  id: z.coerce.number().int().positive(),
  original_filename: z.string().nullable().optional(),
  access_url: z.string().nullable().optional(),
});

const batchUploadResponseSchema = z.union([
  z.object({
    successes: z.array(batchUploadItemSchema),
    failures: z.array(z.unknown()).nullable().optional(),
  }),
  z.object({
    items: z.array(batchUploadItemSchema),
  }),
  z.array(batchUploadItemSchema),
]);

export interface ServerGalleryAttachment {
  id: number;
  uploaderUserId: string | null;
  uploaderName?: string;
  originalFilename: string;
  accessUrl: string;
  createdAt: number;
}

function parseGalleryPayload<T>(body: unknown, schema: z.ZodType<T>): T {
  try {
    return unwrapEnvelope(body, schema);
  } catch (err) {
    if (import.meta.env.DEV) {
      console.error('Gallery payload validation failed:', err, body);
    }
    throw new ApiError('داده‌های دریافتی گالری معتبر نیست.');
  }
}

/** Fetches all group GALLERY_IMAGE attachments via GET /attachments/group/:group_id. */
export async function getGroupGalleryAttachments(
  groupId: string,
  signal?: AbortSignal,
): Promise<ServerGalleryAttachment[]> {
  const items = await fetchAllPages(async (page, limit) => {
    const response = await apiClient.get<unknown>(
      `/attachments/group/${encodeURIComponent(groupId)}`,
      {
        params: { page, page_size: limit, type: 'GALLERY_IMAGE' },
        signal,
      },
    );
    const data = parseGalleryPayload(response.data, groupAttachmentsPageSchema);
    return {
      items: data.items,
      total: data.total ?? data.items.length,
    };
  });

  const missingIds = items
    .filter((item) => !item.access_url?.trim())
    .map((item) => item.id);
  const resolvedUrls =
    missingIds.length > 0
      ? await getBatchAttachmentUrls(missingIds, '1h', signal)
      : new Map<number, string>();

  const result: ServerGalleryAttachment[] = [];
  for (const item of items) {
    const accessUrl = item.access_url?.trim() || resolvedUrls.get(item.id);
    if (!accessUrl) continue;
    const parsedDate = item.created_at ? Date.parse(item.created_at) : NaN;
    const rawUploaderId =
      item.uploader_user_id ??
      item.uploaded_by ??
      item.uploaded_by_user_id ??
      item.uploader_id ??
      item.user_id ??
      item.created_by ??
      item.created_by_user_id;
    result.push({
      id: item.id,
      uploaderUserId: rawUploaderId != null ? String(rawUploaderId) : null,
      uploaderName: item.uploader_name?.trim() || undefined,
      originalFilename: item.original_filename || 'photo.jpg',
      accessUrl,
      createdAt: Number.isFinite(parsedDate) ? parsedDate : Date.now(),
    });
  }
  return result;
}

export function useGroupGalleryAttachments(groupId: string, enabled = true) {
  return useQuery({
    queryKey: galleryKeys.attachments(groupId),
    queryFn: ({ signal }) => getGroupGalleryAttachments(groupId, signal),
    enabled: enabled && Boolean(groupId),
    staleTime: ATTACHMENT_URL_STALE_MS,
  });
}

/** Uploads a single gallery photo via shared uploadAttachment (POST /attachments/upload). */
export async function uploadSingleGalleryPhoto(
  {
    file,
    groupId,
    title,
    description,
  }: {
    file: File;
    groupId: string;
    title: string;
    description?: string;
  },
  signal?: AbortSignal,
): Promise<UploadedGalleryPhotoInput> {
  const uploaded = await uploadAttachment(
    {
      file,
      type: 'GALLERY_IMAGE',
      isPublic: true,
      groupId,
    },
    signal,
  );

  let url = uploaded.accessUrl;
  if (!url) {
    const resolved = await getBatchAttachmentUrls([uploaded.id], '1h', signal);
    url = resolved.get(uploaded.id) ?? null;
  }
  if (!url) {
    throw new ApiError('آدرس دسترسی فایل از سرور دریافت نشد.');
  }

  return {
    attachmentId: uploaded.id,
    originalFilename: file.name,
    url,
    title: title.trim() || stripFileExtension(file.name),
    description: description?.trim() || undefined,
  };
}

/** Uploads multiple album photos via POST /attachments/batch/upload. */
export async function uploadBatchGalleryPhotos(
  {
    files,
    groupId,
  }: {
    files: File[];
    groupId: string;
  },
  signal?: AbortSignal,
): Promise<UploadedGalleryPhotoInput[]> {
  if (files.length === 0) return [];

  const formData = new FormData();
  for (const file of files) {
    formData.append('files', file);
  }
  formData.append('type', 'GALLERY_IMAGE');
  formData.append('group_id', String(groupId));
  formData.append('is_public', 'true');

  const response = await apiClient.post<unknown>(
    '/attachments/batch/upload',
    formData,
    { signal, timeout: 120_000 },
  );
  const parsed = parseGalleryPayload(response.data, batchUploadResponseSchema);
  const items = Array.isArray(parsed)
    ? parsed
    : 'successes' in parsed
      ? parsed.successes
      : parsed.items;

  const missingIds = items
    .filter((item) => !item.access_url?.trim())
    .map((item) => item.id);
  const resolvedUrls =
    missingIds.length > 0
      ? await getBatchAttachmentUrls(missingIds, '1h', signal)
      : new Map<number, string>();

  const uploaded: UploadedGalleryPhotoInput[] = [];
  for (const item of items) {
    const url = item.access_url?.trim() || resolvedUrls.get(item.id);
    if (!url) continue;
    const filename = item.original_filename || 'photo.jpg';
    uploaded.push({
      attachmentId: item.id,
      originalFilename: filename,
      url,
      title: stripFileExtension(filename),
    });
  }

  if (uploaded.length === 0) {
    throw new ApiError('بارگذاری فایل‌ها ناموفق بود.');
  }

  return uploaded;
}

/** Fetches an attachment binary via GET /attachments/:id/download with auth headers. */
export async function fetchGalleryAttachmentBlob(
  attachmentId: number,
  signal?: AbortSignal,
): Promise<Blob> {
  const response = await apiClient.get<Blob>(
    `/attachments/${encodeURIComponent(String(attachmentId))}/download`,
    { responseType: 'blob', signal },
  );
  return response.data;
}

export function useUploadAlbumPhotos(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (files: File[]) => uploadBatchGalleryPhotos({ files, groupId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: galleryKeys.attachments(groupId),
      });
    },
  });
}

export function useUploadSinglePhoto(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { file: File; title: string; description?: string }) =>
      uploadSingleGalleryPhoto({ ...input, groupId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: galleryKeys.attachments(groupId),
      });
    },
  });
}

export function useDeleteGalleryAttachment(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (attachmentId: number) => deleteAttachment(attachmentId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: galleryKeys.attachments(groupId),
      });
    },
  });
}

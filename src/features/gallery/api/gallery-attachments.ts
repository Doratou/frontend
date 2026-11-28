import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { stripFileExtension } from '@/features/gallery/format';
import type { UploadedGalleryPhotoInput } from '@/features/gallery/types';
import { apiClient } from '@/lib/api/client';
import { ApiError } from '@/lib/api/error';
import { galleryKeys } from './query-keys';

const envelopeSchema = z.object({
  success: z.literal(true),
  data: z.unknown(),
});

const attachmentItemSchema = z.object({
  id: z.coerce.number().int().positive(),
  uploader_user_id: z.coerce.number().int().positive().optional(),
  original_filename: z.string().default('photo.jpg'),
  access_url: z.url().nullable().optional(),
  created_at: z.string().optional(),
});

const groupAttachmentsPageSchema = z.object({
  items: z.array(attachmentItemSchema),
  total: z.number().int().nonnegative().optional(),
});

const batchUploadResponseSchema = z.object({
  successes: z.array(
    z.object({
      id: z.coerce.number().int().positive(),
      original_filename: z.string().default('photo.jpg'),
      access_url: z.url().nullable().optional(),
    }),
  ),
  failures: z.array(z.unknown()).optional(),
});

const groupMemberSchema = z.object({
  user_id: z.coerce.number().int().positive(),
  name: z.string(),
});

export interface ServerGalleryAttachment {
  id: number;
  uploaderUserId: string | null;
  originalFilename: string;
  accessUrl: string;
  createdAt: number;
}

function parseApiPayload<T>(body: unknown, schema: z.ZodType<T>): T {
  const envelope = envelopeSchema.safeParse(body);
  if (!envelope.success) {
    throw new ApiError('پاسخ سرور برای گالری معتبر نیست.');
  }
  const parsed = schema.safeParse(envelope.data.data);
  if (!parsed.success) {
    throw new ApiError('داده‌های دریافتی گالری معتبر نیست.');
  }
  return parsed.data;
}

/** Fetches group GALLERY_IMAGE attachments via GET /attachments/group/:group_id. */
export async function getGroupGalleryAttachments(
  groupId: string,
  signal?: AbortSignal,
): Promise<ServerGalleryAttachment[]> {
  const response = await apiClient.get<unknown>(
    `/attachments/group/${encodeURIComponent(groupId)}`,
    {
      params: { page: 1, page_size: 100, type: 'GALLERY_IMAGE' },
      signal,
    },
  );
  const data = parseApiPayload(response.data, groupAttachmentsPageSchema);

  return data.items
    .filter((item): item is typeof item & { access_url: string } =>
      Boolean(item.access_url),
    )
    .map((item) => {
      const parsedDate = item.created_at ? Date.parse(item.created_at) : NaN;
      return {
        id: item.id,
        uploaderUserId:
          item.uploader_user_id !== undefined
            ? String(item.uploader_user_id)
            : null,
        originalFilename: item.original_filename,
        accessUrl: item.access_url,
        createdAt: Number.isFinite(parsedDate) ? parsedDate : Date.now(),
      };
    });
}

async function getGroupMemberNames(
  groupId: string,
  signal?: AbortSignal,
): Promise<Record<string, string>> {
  const response = await apiClient.get<unknown>(
    `/groups/${encodeURIComponent(groupId)}/members`,
    { signal },
  );
  const members = parseApiPayload(response.data, z.array(groupMemberSchema));
  const map: Record<string, string> = {};
  for (const member of members) {
    map[String(member.user_id)] = member.name;
  }
  return map;
}

export function useGroupGalleryAttachments(groupId: string, enabled = true) {
  return useQuery({
    queryKey: galleryKeys.attachments(groupId),
    queryFn: ({ signal }) => getGroupGalleryAttachments(groupId, signal),
    enabled: enabled && Boolean(groupId),
  });
}

export function useGalleryMemberNames(groupId: string, enabled = true) {
  return useQuery({
    queryKey: galleryKeys.members(groupId),
    queryFn: ({ signal }) => getGroupMemberNames(groupId, signal),
    enabled: enabled && Boolean(groupId),
    staleTime: 5 * 60_000,
  });
}

/** Uploads a single gallery photo via POST /attachments/upload. */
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
  const formData = new FormData();
  formData.append('file', file);
  formData.append('type', 'GALLERY_IMAGE');
  formData.append('group_id', String(groupId));
  formData.append('is_public', 'true');

  const response = await apiClient.post<unknown>(
    '/attachments/upload',
    formData,
    { signal },
  );
  const parsed = parseApiPayload(response.data, attachmentItemSchema);
  if (!parsed.access_url) {
    throw new ApiError('آدرس دسترسی فایل از سرور دریافت نشد.');
  }

  return {
    attachmentId: parsed.id,
    originalFilename: parsed.original_filename || file.name,
    url: parsed.access_url,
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
    { signal },
  );
  const parsed = parseApiPayload(response.data, batchUploadResponseSchema);

  const uploaded = parsed.successes
    .filter((item): item is typeof item & { access_url: string } =>
      Boolean(item.access_url),
    )
    .map((item) => ({
      attachmentId: item.id,
      originalFilename: item.original_filename,
      url: item.access_url,
      title: stripFileExtension(item.original_filename),
    }));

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
    mutationFn: async (attachmentId: number) => {
      await apiClient.delete(
        `/attachments/${encodeURIComponent(String(attachmentId))}`,
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: galleryKeys.attachments(groupId),
      });
    },
  });
}

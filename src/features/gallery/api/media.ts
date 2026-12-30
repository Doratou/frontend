import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  deleteAttachment,
  uploadAttachment,
  type UploadedAttachment,
} from '@/lib/api/attachments';
import { apiClient } from '@/lib/api/client';
import { env } from '@/lib/api/env';
import {
  computeSignedUrlStaleMs,
  galleryAlbumMediaPageSchema,
  galleryMediaSchema,
  parseData,
  parseDeleteResponse,
} from './contracts';
import { runGalleryRequest } from './gallery-error';
import { toPublishMediaPayloadItem } from './mappers';
import { galleryAlbumMediaListPath, galleryMediaItemPath } from './paths';
import { galleryKeys } from './query-keys';
import type {
  AddGalleryMediaInput,
  GalleryAlbumMediaPage,
  GalleryMedia,
  ListAlbumMediaParams,
  UpdateGalleryMediaInput,
} from '../types';

const VIDEO_UPLOAD_TIMEOUT_MS = 300_000;
const PUBLISH_MEDIA_TIMEOUT_MS = 60_000;

export async function getAlbumMedia(
  {
    groupId,
    albumId,
    page = 1,
    limit = 40,
    sort = 'newest',
    search,
    kind,
  }: ListAlbumMediaParams,
  signal?: AbortSignal,
  admin = false,
): Promise<GalleryAlbumMediaPage> {
  const trimmed = search?.trim();
  const boundedSearch = trimmed
    ? Array.from(trimmed).slice(0, 100).join('')
    : undefined;
  return runGalleryRequest(async () => {
    const response = await apiClient.get<unknown>(
      `${admin ? '/admin' : ''}${galleryAlbumMediaListPath(groupId, albumId)}`,
      {
        params: {
          page,
          limit,
          sort,
          ...(boundedSearch ? { search: boundedSearch } : {}),
          ...(kind ? { kind } : {}),
        },
        signal,
      },
    );
    return parseData(galleryAlbumMediaPageSchema, response.data);
  });
}

export async function getGalleryMedia(
  {
    groupId,
    albumId,
    mediaId,
  }: { groupId: string; albumId: string; mediaId: string },
  signal?: AbortSignal,
  admin = false,
): Promise<GalleryMedia> {
  return runGalleryRequest(async () => {
    const response = await apiClient.get<unknown>(
      `${admin ? '/admin' : ''}${galleryMediaItemPath(groupId, albumId, mediaId)}`,
      { signal },
    );
    return parseData(galleryMediaSchema, response.data);
  });
}

export async function addGalleryMedia(
  { groupId, albumId, items }: AddGalleryMediaInput,
  signal?: AbortSignal,
  client = apiClient,
): Promise<GalleryAlbumMediaPage> {
  return runGalleryRequest(async () => {
    const response = await client.post<unknown>(
      galleryAlbumMediaListPath(groupId, albumId),
      { items: items.map(toPublishMediaPayloadItem) },
      { signal, timeout: PUBLISH_MEDIA_TIMEOUT_MS },
    );
    return parseData(galleryAlbumMediaPageSchema, response.data);
  });
}

export async function updateGalleryMedia(
  {
    groupId,
    albumId,
    mediaId,
    title,
    description,
    rotation,
  }: UpdateGalleryMediaInput,
  signal?: AbortSignal,
): Promise<GalleryMedia> {
  const payload: Record<string, unknown> = {};
  if (title !== undefined) payload.title = title.trim();
  if (description !== undefined) payload.description = description.trim();
  if (rotation !== undefined) payload.rotation = rotation;

  return runGalleryRequest(async () => {
    const response = await apiClient.patch<unknown>(
      galleryMediaItemPath(groupId, albumId, mediaId),
      payload,
      { signal },
    );
    return parseData(galleryMediaSchema, response.data);
  });
}

export async function deleteGalleryMedia(
  {
    groupId,
    albumId,
    mediaId,
  }: { groupId: string; albumId: string; mediaId: string },
  signal?: AbortSignal,
  admin = false,
): Promise<void> {
  await runGalleryRequest(async () => {
    const response = await apiClient.delete<unknown>(
      `${admin ? '/admin' : ''}${galleryMediaItemPath(groupId, albumId, mediaId)}`,
      { signal },
    );
    parseDeleteResponse(response.status, response.data);
  });
}

export async function uploadGalleryFile(
  {
    file,
    type,
    groupId,
    onUploadProgress,
  }: {
    file: File;
    type: 'GALLERY_IMAGE' | 'GALLERY_VIDEO';
    groupId: string;
    onUploadProgress?: (percent: number) => void;
  },
  signal?: AbortSignal,
  client = apiClient,
): Promise<UploadedAttachment> {
  return runGalleryRequest(() =>
    uploadAttachment(
      {
        file,
        type,
        isPublic: false,
        groupId,
        timeoutMs: type === 'GALLERY_VIDEO' ? VIDEO_UPLOAD_TIMEOUT_MS : 120_000,
        onUploadProgress,
      },
      signal,
      client,
    ),
  );
}

export async function deleteUnboundGalleryAttachment(
  attachmentId: number,
  signal?: AbortSignal,
  client = apiClient,
): Promise<void> {
  await runGalleryRequest(() => deleteAttachment(attachmentId, signal, client));
}

function resolveDownloadRequestUrl(
  attachmentId: number,
  downloadPath?: string | null,
): string {
  const trimmed = downloadPath?.trim();
  if (trimmed) {
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (trimmed.startsWith('/')) {
      const base = env.VITE_API_BASE_URL.replace(/\/$/, '');
      if (base.startsWith('/')) {
        return trimmed.startsWith(`${base}/`)
          ? trimmed.slice(base.length)
          : trimmed;
      }
      try {
        const origin = new URL(base).origin;
        return `${origin}${trimmed}`;
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  }
  return `/attachments/${encodeURIComponent(String(attachmentId))}/download`;
}

/** Fetches an attachment binary via authenticated download_path or /attachments/:id/download. */
export async function fetchGalleryAttachmentBlob(
  attachmentId: number,
  signal?: AbortSignal,
  downloadPath?: string | null,
  maxBytes?: number,
): Promise<Blob> {
  const url = resolveDownloadRequestUrl(attachmentId, downloadPath);
  return runGalleryRequest(async () => {
    const response = await apiClient.get<Blob>(url, {
      responseType: 'blob',
      // The fetch adapter enforces the remaining share budget while reading the stream.
      ...(maxBytes === undefined
        ? {}
        : { adapter: 'fetch', maxContentLength: maxBytes }),
      signal,
    });
    return response.data;
  });
}

export function useAlbumMediaQuery(
  params: ListAlbumMediaParams,
  enabled = true,
  admin = false,
) {
  const {
    groupId,
    albumId,
    page = 1,
    limit = 40,
    sort = 'newest',
    search,
    kind,
  } = params;
  const trimmedSearch = search?.trim() || undefined;

  return useQuery({
    queryKey: [
      ...(admin ? ['admin-groups', 'gallery'] : []),
      ...galleryKeys.albumMediaList(groupId, albumId, {
        page,
        limit,
        sort,
        search: trimmedSearch,
        kind,
      }),
    ],
    queryFn: ({ signal }) =>
      getAlbumMedia(
        {
          groupId,
          albumId,
          page,
          limit,
          sort,
          search: trimmedSearch,
          kind,
        },
        signal,
        admin,
      ),
    enabled: enabled && Boolean(groupId) && Boolean(albumId),
    staleTime: (query) =>
      computeSignedUrlStaleMs(
        query.state.data?.album.urlExpiresInSeconds ??
          query.state.data?.items[0]?.urlExpiresInSeconds,
      ),
    // Keep previous page only while paging/filtering inside the same album.
    placeholderData: (previousData) =>
      previousData?.album.id === albumId ? previousData : undefined,
  });
}

export function useGalleryMediaDetailQuery(
  {
    groupId,
    albumId,
    mediaId,
  }: { groupId: string; albumId: string; mediaId: string },
  enabled = true,
  admin = false,
) {
  return useQuery({
    queryKey: [
      ...(admin ? ['admin-groups', 'gallery'] : []),
      ...galleryKeys.mediaDetail(groupId, albumId, mediaId),
    ],
    queryFn: ({ signal }) =>
      getGalleryMedia({ groupId, albumId, mediaId }, signal, admin),
    enabled:
      enabled && Boolean(groupId) && Boolean(albumId) && Boolean(mediaId),
    staleTime: (query) =>
      computeSignedUrlStaleMs(query.state.data?.urlExpiresInSeconds),
  });
}

export function useAddGalleryMedia(groupId: string, albumId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (items: AddGalleryMediaInput['items']) =>
      addGalleryMedia({ groupId, albumId, items }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: galleryKeys.albums(groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: galleryKeys.album(groupId, albumId),
      });
    },
  });
}

export function useUpdateGalleryMedia(groupId: string, albumId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Omit<UpdateGalleryMediaInput, 'groupId' | 'albumId'>) =>
      updateGalleryMedia({ ...input, groupId, albumId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: galleryKeys.albums(groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: galleryKeys.album(groupId, albumId),
      });
    },
  });
}

export function useDeleteGalleryMedia(
  groupId: string,
  albumId: string,
  admin = false,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (mediaId: string) =>
      deleteGalleryMedia({ groupId, albumId, mediaId }, undefined, admin),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [
          ...(admin ? ['admin-groups', 'gallery'] : []),
          ...galleryKeys.albums(groupId),
        ],
      });
      void queryClient.invalidateQueries({
        queryKey: [
          ...(admin ? ['admin-groups', 'gallery'] : []),
          ...galleryKeys.album(groupId, albumId),
        ],
      });
    },
  });
}

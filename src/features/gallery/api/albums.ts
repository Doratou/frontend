import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import {
  computeSignedUrlStaleMs,
  galleryAlbumSchema,
  galleryAlbumsPageSchema,
  parseData,
  parseDeleteResponse,
} from './contracts';
import { runGalleryRequest } from './gallery-error';
import { toPublishMediaPayloadItem } from './mappers';
import { galleryAlbumPath, galleryAlbumsPath } from './paths';
import { galleryKeys } from './query-keys';
import type {
  CreateAlbumInput,
  GalleryAlbum,
  GalleryAlbumsPage,
  ListAlbumsParams,
  UpdateAlbumInput,
} from '../types';

export async function getGalleryAlbums(
  { groupId, page = 1, limit = 20, sort = 'newest', search }: ListAlbumsParams,
  signal?: AbortSignal,
  admin = false,
): Promise<GalleryAlbumsPage> {
  const trimmed = search?.trim();
  const boundedSearch = trimmed
    ? Array.from(trimmed).slice(0, 100).join('')
    : undefined;
  return runGalleryRequest(async () => {
    const response = await apiClient.get<unknown>(
      `${admin ? '/admin' : ''}${galleryAlbumsPath(groupId)}`,
      {
        params: {
          page,
          limit,
          sort,
          ...(boundedSearch ? { search: boundedSearch } : {}),
        },
        signal,
      },
    );
    return parseData(galleryAlbumsPageSchema, response.data);
  });
}

export async function createGalleryAlbum(
  { groupId, title, description, items = [] }: CreateAlbumInput,
  signal?: AbortSignal,
  client = apiClient,
): Promise<GalleryAlbum> {
  return runGalleryRequest(async () => {
    const response = await client.post<unknown>(
      galleryAlbumsPath(groupId),
      {
        title: title.trim(),
        ...(description !== undefined
          ? { description: description.trim() }
          : {}),
        items: items.map(toPublishMediaPayloadItem),
      },
      { signal },
    );
    return parseData(galleryAlbumSchema, response.data);
  });
}

export async function updateGalleryAlbum(
  { groupId, albumId, title, description, coverMediaId }: UpdateAlbumInput,
  signal?: AbortSignal,
): Promise<GalleryAlbum> {
  const payload: Record<string, unknown> = {};
  if (title !== undefined) payload.title = title.trim();
  if (description !== undefined) payload.description = description.trim();
  // Backend contract: cover_media_id=0 restores automatic cover selection (null means omitted).
  if (coverMediaId !== undefined) payload.cover_media_id = coverMediaId;

  return runGalleryRequest(async () => {
    const response = await apiClient.patch<unknown>(
      galleryAlbumPath(groupId, albumId),
      payload,
      { signal },
    );
    return parseData(galleryAlbumSchema, response.data);
  });
}

export async function deleteGalleryAlbum(
  { groupId, albumId }: { groupId: string; albumId: string },
  signal?: AbortSignal,
  admin = false,
): Promise<void> {
  await runGalleryRequest(async () => {
    const response = await apiClient.delete<unknown>(
      `${admin ? '/admin' : ''}${galleryAlbumPath(groupId, albumId)}`,
      { signal },
    );
    parseDeleteResponse(response.status, response.data);
  });
}

export function useGalleryAlbumsQuery(
  params: ListAlbumsParams,
  enabled = true,
  admin = false,
) {
  const { groupId, page = 1, limit = 20, sort = 'newest', search } = params;
  const trimmedSearch = search?.trim() || undefined;

  return useQuery({
    queryKey: [
      ...(admin ? ['admin-groups', 'gallery'] : []),
      ...galleryKeys.albumsList(groupId, {
        page,
        limit,
        sort,
        search: trimmedSearch,
      }),
    ],
    queryFn: ({ signal }) =>
      getGalleryAlbums(
        { groupId, page, limit, sort, search: trimmedSearch },
        signal,
        admin,
      ),
    enabled: enabled && Boolean(groupId),
    staleTime: (query) =>
      computeSignedUrlStaleMs(query.state.data?.items[0]?.urlExpiresInSeconds),
    placeholderData: keepPreviousData,
  });
}

export function useCreateGalleryAlbum(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Omit<CreateAlbumInput, 'groupId'>) =>
      createGalleryAlbum({ ...input, groupId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: galleryKeys.albums(groupId),
      });
    },
  });
}

export function useUpdateGalleryAlbum(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Omit<UpdateAlbumInput, 'groupId'>) =>
      updateGalleryAlbum({ ...input, groupId }),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({
        queryKey: galleryKeys.albums(groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: galleryKeys.album(groupId, updated.id),
      });
    },
  });
}

export function useDeleteGalleryAlbum(groupId: string, admin = false) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (albumId: string) =>
      deleteGalleryAlbum({ groupId, albumId }, undefined, admin),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: admin
          ? ['admin-groups', 'gallery']
          : galleryKeys.group(groupId),
      });
    },
  });
}

import { useCallback, useMemo } from 'react';
import { useGalleryAlbumsQuery } from '@/features/gallery/api/albums';
import {
  useAlbumMediaQuery,
  useGalleryMediaDetailQuery,
} from '@/features/gallery/api/media';
import type {
  GalleryAlbum,
  GalleryCreator,
  GalleryMedia,
  GalleryMediaKind,
  GallerySortOrder,
} from '@/features/gallery/types';
import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import { useAuthStore } from '@/stores/auth-store';

function useCreatorEnricher(groupId: string) {
  const { byUserId, byMemberId } = useGroupMembersCache(groupId);
  const authUserId = useAuthStore((s) => s.user?.id);
  const authAvatarAttachmentId = useAuthStore((s) =>
    s.user?.avatarAttachmentId != null
      ? String(s.user.avatarAttachmentId)
      : null,
  );

  return useCallback(
    (creator: GalleryCreator): GalleryCreator => {
      const member =
        byUserId.get(creator.id) ?? byMemberId.get(creator.memberId);
      const avatarAttachmentId =
        member?.avatarAttachmentId ??
        (creator.id === authUserId ? authAvatarAttachmentId : null);
      const avatarUrl = creator.avatarUrl ?? member?.avatarUrl ?? null;
      const fallbackAvatarUrl =
        member?.fallbackAvatarUrl ??
        (avatarAttachmentId
          ? getAttachmentDownloadUrl(avatarAttachmentId)
          : null);

      return {
        ...creator,
        name: member?.name || creator.name,
        avatarUrl,
        avatarAttachmentId,
        fallbackAvatarUrl,
      };
    },
    [authAvatarAttachmentId, authUserId, byMemberId, byUserId],
  );
}

export function useGalleryAlbums({
  groupId,
  page = 1,
  limit = 20,
  sort = 'newest',
  search,
}: {
  groupId: string;
  page?: number;
  limit?: number;
  sort?: GallerySortOrder;
  search?: string;
}) {
  const query = useGalleryAlbumsQuery({ groupId, page, limit, sort, search }, true, useGroupAdminMode());
  const enrichCreator = useCreatorEnricher(groupId);

  const albums = useMemo<GalleryAlbum[]>(() => {
    if (!query.data) return [];
    return query.data.items.map((album) => ({
      ...album,
      creator: enrichCreator(album.creator),
    }));
  }, [enrichCreator, query.data]);

  return {
    albums,
    summary: query.data?.summary ?? null,
    storage: query.data?.storage ?? null,
    pagination: query.data?.pagination ?? null,
    isFrozen: query.data?.isFrozen ?? false,
    canCreateAlbum: query.data?.canCreateAlbum ?? false,
    isPending: query.isPending,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    isRefetching: query.isRefetching,
    refetch: query.refetch,
  };
}

export function useAlbumDetail({
  groupId,
  albumId,
  page = 1,
  limit = 40,
  sort = 'newest',
  search,
  kind,
}: {
  groupId: string;
  albumId: string;
  page?: number;
  limit?: number;
  sort?: GallerySortOrder;
  search?: string;
  kind?: GalleryMediaKind;
}) {
  const query = useAlbumMediaQuery(
    { groupId, albumId, page, limit, sort, search, kind },
    Boolean(albumId),
    useGroupAdminMode(),
  );
  const enrichCreator = useCreatorEnricher(groupId);

  const album = useMemo<GalleryAlbum | null>(() => {
    if (!query.data) return null;
    return {
      ...query.data.album,
      creator: enrichCreator(query.data.album.creator),
    };
  }, [enrichCreator, query.data]);

  const media = useMemo<GalleryMedia[]>(() => {
    if (!query.data) return [];
    return query.data.items.map((item) => ({
      ...item,
      creator: enrichCreator(item.creator),
    }));
  }, [enrichCreator, query.data]);

  return {
    album,
    media,
    pagination: query.data?.pagination ?? null,
    isPending: query.isPending,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    isRefetching: query.isRefetching,
    refetch: query.refetch,
  };
}

export function useGalleryMediaDetail(
  {
    groupId,
    albumId,
    mediaId,
  }: { groupId: string; albumId: string; mediaId: string },
  enabled = true,
) {
  const query = useGalleryMediaDetailQuery(
    { groupId, albumId, mediaId },
    enabled,
    useGroupAdminMode(),
  );
  const enrichCreator = useCreatorEnricher(groupId);

  const media = useMemo<GalleryMedia | null>(() => {
    if (!query.data) return null;
    return {
      ...query.data,
      creator: enrichCreator(query.data.creator),
    };
  }, [enrichCreator, query.data]);

  return {
    media,
    isPending: query.isPending,
    isError: query.isError,
    error: query.error,
  };
}

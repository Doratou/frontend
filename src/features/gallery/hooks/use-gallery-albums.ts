import { useMemo } from 'react';
import {
  useDeleteGalleryAttachment,
  useGroupGalleryAttachments,
} from '@/features/gallery/api/gallery-attachments';
import { stripFileExtension } from '@/features/gallery/format';
import {
  DEFAULT_GROUP_ALBUM_ID,
  useGalleryStore,
} from '@/features/gallery/stores/gallery-store';
import type {
  GalleryAlbum,
  GalleryCreator,
  GalleryPhoto,
} from '@/features/gallery/types';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import { useAuthStore } from '@/stores/auth-store';

const EMPTY_ALBUMS: GalleryAlbum[] = [];

export function useGalleryAlbums(groupId: string) {
  const localAlbums = useGalleryStore(
    (s) => s.albumsByGroup[groupId] ?? EMPTY_ALBUMS,
  );
  const photoMetaByAttachmentId = useGalleryStore(
    (s) => s.photoMetaByAttachmentId,
  );
  const deleteLocalPhoto = useGalleryStore((s) => s.deletePhoto);
  const deletePhotoMeta = useGalleryStore((s) => s.deletePhotoMeta);

  const {
    data: serverAttachments = [],
    isPending,
    isError,
    error,
    refetch,
    isRefetching,
  } = useGroupGalleryAttachments(groupId);
  const { byUserId: membersByUserId } = useGroupMembersCache(groupId);
  const authUserId = useAuthStore((s) => s.user?.id);
  const authAvatarAttachmentId = useAuthStore((s) =>
    s.user?.avatarAttachmentId != null
      ? String(s.user.avatarAttachmentId)
      : null,
  );
  const deleteAttachment = useDeleteGalleryAttachment(groupId);

  const albums = useMemo<GalleryAlbum[]>(() => {
    const attachmentById = new Map(
      serverAttachments.map((item) => [item.id, item]),
    );
    const assignedIds = new Set<number>();

    const resolveCreator = (
      userId: string | null | undefined,
      fallbackName = 'عضو اکیپ',
      fallbackAvatarUrl?: string | null,
    ): GalleryCreator => {
      const normalizedUserId =
        userId === 'me' && authUserId ? authUserId : userId;
      const member = normalizedUserId
        ? membersByUserId.get(normalizedUserId)
        : undefined;
      const avatarAttachmentId =
        member?.avatarAttachmentId ??
        (normalizedUserId && normalizedUserId === authUserId
          ? authAvatarAttachmentId
          : null);
      return {
        id: normalizedUserId || 'member',
        name: member?.name || fallbackName,
        avatarAttachmentId,
        avatarUrl: member?.avatarUrl ?? fallbackAvatarUrl,
        fallbackAvatarUrl:
          member?.fallbackAvatarUrl ??
          (avatarAttachmentId
            ? getAttachmentDownloadUrl(avatarAttachmentId)
            : undefined),
      };
    };

    const syncedLocal = localAlbums.map((album) => {
      const photos = album.photos
        .filter((photo) => {
          if (!photo.attachmentId) return true;
          if (
            !attachmentById.has(photo.attachmentId) &&
            !isPending &&
            !isError
          ) {
            return false;
          }
          assignedIds.add(photo.attachmentId);
          return true;
        })
        .map((photo) => {
          const fresh = photo.attachmentId
            ? attachmentById.get(photo.attachmentId)
            : undefined;
          const creatorUserId = fresh?.uploaderUserId ?? photo.creator.id;
          const creator = resolveCreator(
            creatorUserId,
            photo.creator.name,
            photo.creator.avatarUrl,
          );
          return fresh
            ? { ...photo, url: fresh.accessUrl, creator }
            : { ...photo, creator };
        });

      return {
        ...album,
        creator: resolveCreator(
          album.creator.id,
          album.creator.name,
          album.creator.avatarUrl,
        ),
        coverUrl: photos[0]?.url ?? null,
        photos,
      };
    });

    const unassignedPhotos: GalleryPhoto[] = serverAttachments
      .filter((item) => !assignedIds.has(item.id))
      .map((item) => {
        const meta = photoMetaByAttachmentId[item.id];
        return {
          id: `att-${item.id}`,
          albumId: DEFAULT_GROUP_ALBUM_ID,
          attachmentId: item.id,
          originalFilename: item.originalFilename,
          title: meta?.title || stripFileExtension(item.originalFilename),
          description: meta?.description,
          url: item.accessUrl,
          creator: resolveCreator(item.uploaderUserId, item.uploaderName),
          createdAt: item.createdAt,
        };
      });

    if (unassignedPhotos.length === 0) return syncedLocal;

    const groupAlbum: GalleryAlbum = {
      id: DEFAULT_GROUP_ALBUM_ID,
      groupId,
      title: 'عکس‌های اکیپ',
      description: 'تمام عکس‌های بارگذاری‌شده در گالری اکیپ',
      coverUrl: unassignedPhotos[0]?.url ?? null,
      creator: unassignedPhotos[0]?.creator ?? { id: 'group', name: 'اکیپ' },
      createdAt: unassignedPhotos[0]?.createdAt ?? 0,
      photos: unassignedPhotos,
    };

    return [groupAlbum, ...syncedLocal];
  }, [
    authAvatarAttachmentId,
    authUserId,
    groupId,
    isError,
    isPending,
    localAlbums,
    membersByUserId,
    photoMetaByAttachmentId,
    serverAttachments,
  ]);

  const deletePhoto = async (albumId: string, photo: GalleryPhoto) => {
    if (photo.attachmentId) {
      await deleteAttachment.mutateAsync(photo.attachmentId);
      deletePhotoMeta(photo.attachmentId);
    }
    if (albumId !== DEFAULT_GROUP_ALBUM_ID) {
      deleteLocalPhoto({ groupId, albumId, photoId: photo.id });
    }
  };

  return {
    albums,
    isPending,
    isError,
    error,
    isRefetching,
    refetch,
    deletePhoto,
  };
}

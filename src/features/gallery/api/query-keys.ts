import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import type { GalleryMediaKind, GallerySortOrder } from '../types';

export interface AlbumListKeyFilters {
  page?: number;
  limit?: number;
  sort?: GallerySortOrder;
  search?: string;
}

export interface AlbumMediaKeyFilters {
  page?: number;
  limit?: number;
  sort?: GallerySortOrder;
  search?: string;
  kind?: GalleryMediaKind;
}

export const galleryKeys = {
  all: ROOT_QUERY_KEYS.gallery,
  group: ROOT_QUERY_KEYS.galleryGroup,
  albums: (groupId: string) =>
    [...ROOT_QUERY_KEYS.galleryGroup(groupId), 'albums'] as const,
  albumsList: (groupId: string, filters: AlbumListKeyFilters) =>
    [...galleryKeys.albums(groupId), filters] as const,
  album: (groupId: string, albumId: string) =>
    [...ROOT_QUERY_KEYS.galleryGroup(groupId), 'album', albumId] as const,
  albumMedia: (groupId: string, albumId: string) =>
    [...galleryKeys.album(groupId, albumId), 'media'] as const,
  albumMediaList: (
    groupId: string,
    albumId: string,
    filters: AlbumMediaKeyFilters,
  ) => [...galleryKeys.albumMedia(groupId, albumId), filters] as const,
  mediaDetail: (groupId: string, albumId: string, mediaId: string) =>
    [...galleryKeys.album(groupId, albumId), 'media-detail', mediaId] as const,
};

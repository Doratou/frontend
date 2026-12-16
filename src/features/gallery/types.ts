import type { Pagination } from '@/lib/api/pagination';

export type GalleryMediaKind = 'IMAGE' | 'VIDEO';
export type GalleryRotation = 0 | 90 | 180 | 270;
export type GallerySortOrder = 'newest' | 'oldest';
export type GalleryMediaFilter = 'ALL' | GalleryMediaKind;

export interface GalleryCreator {
  id: string;
  memberId: string;
  name: string;
  avatarUrl: string | null;
  avatarAttachmentId?: string | null;
  fallbackAvatarUrl?: string | null;
  isFormerMember: boolean;
}

export interface GallerySummary {
  albumCount: number;
  imageCount: number;
  videoCount: number;
  mediaCount: number;
}

export interface GalleryStorage {
  limitBytes: number;
  usedBytes: number;
  availableBytes: number;
  maxImageBytes: number;
  maxVideoBytes: number;
}

export interface GalleryAlbum {
  id: string;
  groupId: string;
  title: string;
  description: string;
  creator: GalleryCreator;
  mediaCount: number;
  imageCount: number;
  videoCount: number;
  coverMediaId: string | null;
  coverUrl: string | null;
  coverKind: GalleryMediaKind | null;
  coverRotation: GalleryRotation;
  urlExpiresInSeconds: number;
  canAddMedia: boolean;
  canEdit: boolean;
  canDelete: boolean;
  isFrozen: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface GalleryMediaNavigation {
  position: number;
  total: number;
  previousMediaId: string | null;
  nextMediaId: string | null;
}

export interface GalleryMedia {
  id: string;
  albumId: string;
  attachmentId: number;
  previewAttachmentId: number | null;
  kind: GalleryMediaKind;
  title: string;
  description: string;
  originalFilename: string | null;
  mimeType: string | null;
  fileSizeBytes: number | null;
  width: number | null;
  height: number | null;
  durationMs: number | null;
  rotation: GalleryRotation;
  accessUrl: string;
  previewUrl: string | null;
  downloadPath: string | null;
  urlExpiresInSeconds: number;
  creator: GalleryCreator;
  canEdit: boolean;
  canDelete: boolean;
  createdAt: number;
  updatedAt: number;
  navigation?: GalleryMediaNavigation;
}

export interface GalleryAlbumsPage {
  groupId: string;
  viewerMemberId: string;
  isFrozen: boolean;
  canCreateAlbum: boolean;
  summary: GallerySummary;
  storage: GalleryStorage;
  items: GalleryAlbum[];
  pagination: Pagination;
}

export interface GalleryAlbumMediaPage {
  album: GalleryAlbum;
  items: GalleryMedia[];
  pagination: Pagination;
}

export interface ListAlbumsParams {
  groupId: string;
  page?: number;
  limit?: number;
  sort?: GallerySortOrder;
  search?: string;
}

export interface ListAlbumMediaParams {
  groupId: string;
  albumId: string;
  page?: number;
  limit?: number;
  sort?: GallerySortOrder;
  search?: string;
  kind?: GalleryMediaKind;
}

export interface GalleryMediaPublishItem {
  attachmentId: number;
  title: string;
  description?: string;
  previewAttachmentId?: number | null;
}

export interface CreateAlbumInput {
  groupId: string;
  title: string;
  description?: string;
  items?: GalleryMediaPublishItem[];
}

export interface UpdateAlbumInput {
  groupId: string;
  albumId: string;
  title?: string;
  description?: string;
  coverMediaId?: number;
}

export interface AddGalleryMediaInput {
  groupId: string;
  albumId: string;
  items: GalleryMediaPublishItem[];
}

export interface UpdateGalleryMediaInput {
  groupId: string;
  albumId: string;
  mediaId: string;
  title?: string;
  description?: string;
  rotation?: GalleryRotation;
}

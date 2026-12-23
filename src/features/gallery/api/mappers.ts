import type {
  GalleryAlbum,
  GalleryAlbumMediaPage,
  GalleryAlbumsPage,
  GalleryCreator,
  GalleryMedia,
  GalleryMediaPublishItem,
} from '../types';
import type {
  AlbumMediaResponseDto,
  GalleryAlbumDto,
  GalleryCreatedByDto,
  GalleryMediaDto,
  ListAlbumsResponseDto,
} from './schemas';

const DEFAULT_URL_EXPIRES_SECONDS = 900;

function parseTimestamp(iso: string): number {
  const parsed = Date.parse(iso);
  return Number.isFinite(parsed) ? parsed : Date.now();
}

function normalizeOptionalString(
  value: string | null | undefined,
): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function toGalleryCreator(dto: GalleryCreatedByDto): GalleryCreator {
  return {
    id: String(dto.user_id),
    memberId: String(dto.member_id),
    name: dto.name.trim() || 'عضو اکیپ',
    avatarUrl: normalizeOptionalString(dto.avatar_url),
    isFormerMember: dto.is_former_member,
  };
}

export function toGalleryAlbum(dto: GalleryAlbumDto): GalleryAlbum {
  return {
    id: String(dto.id),
    groupId: String(dto.group_id),
    title: dto.title,
    description: dto.description ?? '',
    creator: toGalleryCreator(dto.created_by),
    mediaCount: dto.media_count,
    imageCount: dto.image_count,
    videoCount: dto.video_count,
    coverMediaId:
      dto.cover_media_id != null && dto.cover_media_id > 0
        ? String(dto.cover_media_id)
        : null,
    coverUrl: normalizeOptionalString(dto.cover_url),
    coverKind: dto.cover_kind ?? null,
    coverRotation: dto.cover_rotation,
    urlExpiresInSeconds:
      dto.url_expires_in_seconds ?? DEFAULT_URL_EXPIRES_SECONDS,
    canAddMedia: dto.can_add_media,
    canEdit: dto.can_edit,
    canDelete: dto.can_delete,
    isFrozen: dto.is_frozen,
    createdAt: parseTimestamp(dto.created_at),
    updatedAt: parseTimestamp(dto.updated_at),
  };
}

export function toGalleryMedia(dto: GalleryMediaDto): GalleryMedia {
  return {
    id: String(dto.id),
    albumId: String(dto.album_id),
    attachmentId: dto.attachment_id,
    previewAttachmentId:
      dto.preview_attachment_id != null && dto.preview_attachment_id > 0
        ? dto.preview_attachment_id
        : null,
    kind: dto.kind,
    title: dto.title,
    description: dto.description ?? '',
    originalFilename: normalizeOptionalString(dto.original_filename),
    mimeType: normalizeOptionalString(dto.mime_type),
    fileSizeBytes: dto.file_size_bytes ?? null,
    width: dto.width ?? null,
    height: dto.height ?? null,
    durationMs: dto.duration_ms ?? null,
    rotation: dto.rotation,
    accessUrl: normalizeOptionalString(dto.access_url) ?? '',
    previewUrl: normalizeOptionalString(dto.preview_url),
    downloadPath: normalizeOptionalString(dto.download_path),
    urlExpiresInSeconds:
      dto.url_expires_in_seconds ?? DEFAULT_URL_EXPIRES_SECONDS,
    creator: toGalleryCreator(dto.created_by),
    canEdit: dto.can_edit,
    canDelete: dto.can_delete,
    createdAt: parseTimestamp(dto.created_at),
    updatedAt: parseTimestamp(dto.updated_at),
    navigation: dto.navigation
      ? {
          position: dto.navigation.position,
          total: dto.navigation.total,
          previousMediaId:
            dto.navigation.previous_media_id != null &&
            dto.navigation.previous_media_id > 0
              ? String(dto.navigation.previous_media_id)
              : null,
          nextMediaId:
            dto.navigation.next_media_id != null &&
            dto.navigation.next_media_id > 0
              ? String(dto.navigation.next_media_id)
              : null,
        }
      : undefined,
  };
}

export function toGalleryAlbumsPage(
  dto: ListAlbumsResponseDto,
): GalleryAlbumsPage {
  return {
    groupId: String(dto.group_id),
    viewerMemberId: dto.viewer_member_id ? String(dto.viewer_member_id) : '',
    isFrozen: dto.is_frozen,
    canCreateAlbum: dto.can_create_album,
    summary: {
      albumCount: dto.summary.album_count,
      imageCount: dto.summary.image_count,
      videoCount: dto.summary.video_count,
      mediaCount: dto.summary.media_count,
    },
    storage: {
      limitBytes: dto.storage.limit_bytes,
      usedBytes: dto.storage.used_bytes,
      availableBytes: dto.storage.available_bytes,
      maxImageBytes: dto.storage.max_image_bytes,
      maxVideoBytes: dto.storage.max_video_bytes,
    },
    items: dto.items.map(toGalleryAlbum),
    pagination: dto.pagination,
  };
}

export function toGalleryAlbumMediaPage(
  dto: AlbumMediaResponseDto,
): GalleryAlbumMediaPage {
  return {
    album: toGalleryAlbum(dto.album),
    items: dto.items.map(toGalleryMedia),
    pagination: dto.pagination,
  };
}

export function toPublishMediaPayloadItem(item: GalleryMediaPublishItem) {
  return {
    attachment_id: item.attachmentId,
    title: item.title.trim(),
    ...(item.description !== undefined
      ? { description: item.description.trim() }
      : {}),
    ...(item.previewAttachmentId != null
      ? { preview_attachment_id: item.previewAttachmentId }
      : {}),
  };
}

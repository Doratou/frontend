import { z } from 'zod';
import { paginationSchema } from '@/lib/api/pagination';

export const galleryMediaKindSchema = z.enum(['IMAGE', 'VIDEO']);

export const galleryRotationSchema = z.union([
  z.literal(0),
  z.literal(90),
  z.literal(180),
  z.literal(270),
]);

export const galleryCreatedByDtoSchema = z.object({
  member_id: z.coerce.number().int().positive(),
  user_id: z.coerce.number().int().positive(),
  name: z.string(),
  avatar_url: z.string().nullable().optional(),
  is_former_member: z.boolean().optional().default(false),
});

export const galleryAlbumDtoSchema = z.object({
  id: z.coerce.number().int().positive(),
  group_id: z.coerce.number().int().positive(),
  title: z.string(),
  description: z.string().nullable().optional(),
  created_by: galleryCreatedByDtoSchema,
  media_count: z.number().int().nonnegative(),
  image_count: z.number().int().nonnegative(),
  video_count: z.number().int().nonnegative(),
  cover_media_id: z.coerce.number().int().nonnegative().nullable().optional(),
  cover_url: z.string().nullable().optional(),
  cover_kind: galleryMediaKindSchema.nullable().optional(),
  cover_rotation: galleryRotationSchema.optional().default(0),
  url_expires_in_seconds: z.number().int().positive().optional(),
  can_add_media: z.boolean(),
  can_edit: z.boolean(),
  can_delete: z.boolean(),
  is_frozen: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const gallerySummaryDtoSchema = z.object({
  album_count: z.number().int().nonnegative(),
  image_count: z.number().int().nonnegative(),
  video_count: z.number().int().nonnegative(),
  media_count: z.number().int().nonnegative(),
});

export const galleryStorageDtoSchema = z.object({
  limit_bytes: z.number().nonnegative(),
  used_bytes: z.number().nonnegative(),
  available_bytes: z.number().nonnegative(),
  max_image_bytes: z.number().positive(),
  max_video_bytes: z.number().positive(),
});

export const listAlbumsResponseDtoSchema = z.object({
  group_id: z.coerce.number().int().positive(),
  viewer_member_id: z.coerce.number().int().nonnegative().nullish(),
  is_frozen: z.boolean(),
  can_create_album: z.boolean(),
  summary: gallerySummaryDtoSchema,
  storage: galleryStorageDtoSchema,
  items: z.array(galleryAlbumDtoSchema),
  pagination: paginationSchema,
});

export const galleryMediaNavigationDtoSchema = z.object({
  position: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  previous_media_id: z.coerce
    .number()
    .int()
    .nonnegative()
    .nullable()
    .optional(),
  next_media_id: z.coerce.number().int().nonnegative().nullable().optional(),
});

export const galleryMediaDtoSchema = z.object({
  id: z.coerce.number().int().positive(),
  album_id: z.coerce.number().int().positive(),
  attachment_id: z.coerce.number().int().positive(),
  preview_attachment_id: z.coerce
    .number()
    .int()
    .nonnegative()
    .nullable()
    .optional(),
  kind: galleryMediaKindSchema,
  title: z.string(),
  description: z.string().nullable().optional(),
  original_filename: z.string().nullable().optional(),
  mime_type: z.string().nullable().optional(),
  file_size_bytes: z.number().nonnegative().nullable().optional(),
  width: z.number().int().nonnegative().nullable().optional(),
  height: z.number().int().nonnegative().nullable().optional(),
  duration_ms: z.number().int().nonnegative().nullable().optional(),
  rotation: galleryRotationSchema.optional().default(0),
  access_url: z.string().nullable().optional(),
  preview_url: z.string().nullable().optional(),
  download_path: z.string().nullable().optional(),
  url_expires_in_seconds: z.number().int().positive().optional(),
  created_by: galleryCreatedByDtoSchema,
  can_edit: z.boolean(),
  can_delete: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
  navigation: galleryMediaNavigationDtoSchema.optional(),
});

export const albumMediaResponseDtoSchema = z.object({
  album: galleryAlbumDtoSchema,
  items: z.array(galleryMediaDtoSchema),
  pagination: paginationSchema,
});

export const deleteMessageDtoSchema = z
  .object({
    message: z.string().optional(),
  })
  .nullable()
  .optional();

export type GalleryCreatedByDto = z.infer<typeof galleryCreatedByDtoSchema>;
export type GalleryAlbumDto = z.infer<typeof galleryAlbumDtoSchema>;
export type GalleryMediaDto = z.infer<typeof galleryMediaDtoSchema>;
export type ListAlbumsResponseDto = z.infer<typeof listAlbumsResponseDtoSchema>;
export type AlbumMediaResponseDto = z.infer<typeof albumMediaResponseDtoSchema>;

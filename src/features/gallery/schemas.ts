import { z } from 'zod';

export const MAX_ALBUM_TITLE_LENGTH = 200;
export const MAX_ALBUM_DESCRIPTION_LENGTH = 2000;
export const MAX_MEDIA_TITLE_LENGTH = 200;
export const MAX_MEDIA_DESCRIPTION_LENGTH = 2000;
export const MAX_PHOTO_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_FILE_SIZE_BYTES = 50 * 1024 * 1024;
export const MAX_GALLERY_BATCH_ITEMS = 20;

export const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;
export const ACCEPTED_VIDEO_TYPES = ['video/mp4'] as const;

export const createAlbumSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'عنوان آلبوم را وارد کنید')
    .max(MAX_ALBUM_TITLE_LENGTH, 'عنوان آلبوم بیش از حد طولانی است'),
  description: z
    .string()
    .trim()
    .max(MAX_ALBUM_DESCRIPTION_LENGTH, 'توضیحات آلبوم بیش از حد طولانی است')
    .optional(),
});

export type CreateAlbumFormValues = z.infer<typeof createAlbumSchema>;

export const editAlbumSchema = createAlbumSchema;
export type EditAlbumFormValues = CreateAlbumFormValues;

export const mediaMetadataSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'عنوان فایل را وارد کنید')
    .max(MAX_MEDIA_TITLE_LENGTH, 'عنوان فایل بیش از حد طولانی است'),
  description: z
    .string()
    .trim()
    .max(MAX_MEDIA_DESCRIPTION_LENGTH, 'توضیحات فایل بیش از حد طولانی است')
    .optional(),
});

export type MediaMetadataFormValues = z.infer<typeof mediaMetadataSchema>;

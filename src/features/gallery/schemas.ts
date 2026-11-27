import { z } from 'zod';

export const MAX_ALBUM_TITLE_LENGTH = 80;
export const MAX_ALBUM_DESCRIPTION_LENGTH = 300;
export const MAX_PHOTO_TITLE_LENGTH = 80;
export const MAX_PHOTO_DESCRIPTION_LENGTH = 400;
export const MAX_PHOTO_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png'] as const;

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

export const addPhotoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'عنوان عکس را وارد کنید')
    .max(MAX_PHOTO_TITLE_LENGTH, 'عنوان عکس بیش از حد طولانی است'),
  description: z
    .string()
    .trim()
    .max(MAX_PHOTO_DESCRIPTION_LENGTH, 'توضیحات عکس بیش از حد طولانی است')
    .optional(),
});

export type AddPhotoFormValues = z.infer<typeof addPhotoSchema>;

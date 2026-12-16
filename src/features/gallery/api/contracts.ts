import type { z } from 'zod';
import { unwrapEnvelope } from '@/lib/api/envelope';
import {
  toGalleryAlbum,
  toGalleryAlbumMediaPage,
  toGalleryAlbumsPage,
  toGalleryMedia,
} from './mappers';
import {
  albumMediaResponseDtoSchema,
  deleteMessageDtoSchema,
  galleryAlbumDtoSchema,
  galleryMediaDtoSchema,
  listAlbumsResponseDtoSchema,
} from './schemas';

export const galleryAlbumsPageSchema =
  listAlbumsResponseDtoSchema.transform(toGalleryAlbumsPage);

export const galleryAlbumSchema =
  galleryAlbumDtoSchema.transform(toGalleryAlbum);

export const galleryAlbumMediaPageSchema =
  albumMediaResponseDtoSchema.transform(toGalleryAlbumMediaPage);

export const galleryMediaSchema =
  galleryMediaDtoSchema.transform(toGalleryMedia);

export { deleteMessageDtoSchema };

export function parseData<T extends z.ZodType>(
  schema: T,
  body: unknown,
): z.output<T> {
  return unwrapEnvelope(body, schema);
}

const DEFAULT_SIGNED_URL_STALE_MS = 10 * 60 * 1000;
const REFRESH_BUFFER_SECONDS = 60;
const MIN_SIGNED_URL_STALE_MS = 30 * 1000;

export function computeSignedUrlStaleMs(
  urlExpiresInSeconds: number | undefined,
): number {
  if (!urlExpiresInSeconds || !Number.isFinite(urlExpiresInSeconds)) {
    return DEFAULT_SIGNED_URL_STALE_MS;
  }
  return Math.max(
    MIN_SIGNED_URL_STALE_MS,
    (urlExpiresInSeconds - REFRESH_BUFFER_SECONDS) * 1000,
  );
}

export function parseDeleteResponse(status: number, body: unknown): void {
  if (status === 204 || body == null || body === '') return;
  unwrapEnvelope(body, deleteMessageDtoSchema);
}

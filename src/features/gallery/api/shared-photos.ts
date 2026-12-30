import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createApiClient } from '@/lib/api/client';
import { ApiError } from '@/lib/api/error';
import { publishShareBatch } from '@/lib/shared-media';
import { ACCEPTED_IMAGE_TYPES, MAX_PHOTO_FILE_SIZE_BYTES } from '../schemas';
import { createGalleryAlbum } from './albums';
import {
  addGalleryMedia,
  deleteUnboundGalleryAttachment,
  uploadGalleryFile,
} from './media';
import { galleryKeys } from './query-keys';

const imageTypes = new Set<string>(ACCEPTED_IMAGE_TYPES);

interface PublishSharedPhotosInput {
  batch: string;
  ownerId: string;
  groupId: string;
  albumId?: string;
  newAlbumTitle: string;
}

export function usePublishSharedPhotos(
  getAccessToken: () => Promise<string | null>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    networkMode: 'always',
    retry: false,
    mutationFn: (input: PublishSharedPhotosInput) => {
      if (!navigator.onLine)
        throw new Error('برای ارسال عکس‌ها به اینترنت وصل شوید.');
      return publishShareBatch(
        input.batch,
        input.ownerId,
        async (files, assertPresent, isOriginalScope) => {
          const valid = files.filter(
            ({ type, size }) =>
              imageTypes.has(type) &&
              size > 0 &&
              size <= MAX_PHOTO_FILE_SIZE_BYTES,
          );
          if (valid.length !== files.length || !valid.length) {
            throw new Error(
              'فقط تصاویر JPG، PNG و WebP تا حداکثر ۱۰ مگابایت مجاز هستند.',
            );
          }
          const token = await getAccessToken();
          await assertPresent();
          if (!token)
            throw new Error('برای ارسال تصاویر دوباره وارد حساب شوید.');

          // Use the original account for every request, even if another tab changes
          // the active account while uploads are settling.
          const client = createApiClient();
          client.defaults.headers.common.Authorization = `Bearer ${token}`;
          const uploaded = await Promise.allSettled(
            valid.map(async (file) => {
              const attachment = await uploadGalleryFile(
                { file, type: 'GALLERY_IMAGE', groupId: input.groupId },
                undefined,
                client,
              );
              return {
                attachmentId: attachment.id,
                title:
                  Array.from(file.name.replace(/\.[^/.]+$/, ''))
                    .slice(0, 80)
                    .join('') || 'عکس اشتراک‌گذاری‌شده',
                description: '',
              };
            }),
          );

          try {
            const items = uploaded.map((result) => {
              if (result.status === 'rejected') throw result.reason as unknown;
              return result.value;
            });
            await assertPresent();
            const publishToken = await getAccessToken();
            await assertPresent();
            if (!publishToken)
              throw new Error('برای ارسال تصاویر دوباره وارد حساب شوید.');
            client.defaults.headers.common.Authorization = `Bearer ${publishToken}`;
            if (input.albumId) {
              await addGalleryMedia(
                { groupId: input.groupId, albumId: input.albumId, items },
                undefined,
                client,
              );
              return input.albumId;
            }
            const album = await createGalleryAlbum(
              { groupId: input.groupId, title: input.newAlbumTitle, items },
              undefined,
              client,
            );
            return album.id;
          } catch (error) {
            const attachmentIds = uploaded.flatMap((result) =>
              result.status === 'fulfilled' ? [result.value.attachmentId] : [],
            );
            const rollback = (id: number) =>
              deleteUnboundGalleryAttachment(id, undefined, client);
            const cleanup = await Promise.allSettled(
              attachmentIds.map(rollback),
            );
            const unauthorized = cleanup.flatMap((result, index) =>
              result.status === 'rejected' &&
              result.reason instanceof ApiError &&
              result.reason.status === 401
                ? attachmentIds.slice(index, index + 1)
                : [],
            );
            let failedCount = cleanup.filter(
              (result) => result.status === 'rejected',
            ).length;
            if (unauthorized.length) {
              const renewedToken = await (async () => {
                try {
                  if (!isOriginalScope()) return null;
                  const currentToken = await getAccessToken();
                  return isOriginalScope() ? currentToken : null;
                } catch {
                  return null;
                }
              })();
              if (renewedToken && renewedToken !== token) {
                client.defaults.headers.common.Authorization = `Bearer ${renewedToken}`;
                const retries = await Promise.allSettled(
                  unauthorized.map(rollback),
                );
                failedCount -= retries.filter(
                  (result) => result.status === 'fulfilled',
                ).length;
              }
            }
            if (failedCount) {
              throw new Error(
                'ارسال کامل نشد و حذف بعضی فایل‌های موقت تأیید نشد.',
                { cause: error },
              );
            }
            throw error;
          }
        },
      );
    },
    onSuccess: (albumId, { groupId }) =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: galleryKeys.albums(groupId),
        }),
        queryClient.invalidateQueries({
          queryKey: galleryKeys.album(groupId, albumId),
        }),
      ]),
  });
}

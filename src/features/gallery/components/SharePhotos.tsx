import { unwrapApiErrorCause } from '@/lib/api/error';
import { useCallback, useState } from 'react';
import { ShareFiles } from '@/components/custom/share-files';
import { fetchGalleryAttachmentBlob } from '../api/media';
import type { GalleryMedia } from '../types';
import { GalleryThumbnail } from './GalleryThumbnail';

const limit = 25 * 1024 * 1024;
const limitError = 'مجموع عکس‌ها باید حداکثر ۲۵ مگابایت باشد.';
export function SharePhotos({ media }: { media: GalleryMedia[] }) {
  const [ids, setIds] = useState<string[]>([]);
  const reset = useCallback(() => setIds([]), []);
  const photos = media.filter((m) => m.kind === 'IMAGE');
  if (!photos.length) return null;
  const selected = photos.filter((m) => ids.includes(m.id));
  async function prepare(signal: AbortSignal) {
    const files: File[] = [];
    if (
      selected.reduce((sum, photo) => sum + (photo.fileSizeBytes ?? 0), 0) >
      limit
    )
      throw new RangeError(limitError);
    let bytes = 0;
    for (const photo of selected) {
      if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
      if (bytes + (photo.fileSizeBytes ?? 0) > limit)
        throw new RangeError(limitError);
      const blob = await fetchGalleryAttachmentBlob(
        photo.attachmentId,
        signal,
        photo.downloadPath,
        limit - bytes,
      ).catch((error: unknown) => {
        const cause = unwrapApiErrorCause(error);
        if (
          cause instanceof Error &&
          cause.message.startsWith('maxContentLength size of')
        )
          throw new RangeError(limitError);
        throw error;
      });
      bytes += blob.size;
      if (bytes > limit) throw new RangeError(limitError);
      const type = (
        !blob.type || blob.type === 'application/octet-stream'
          ? photo.mimeType
          : blob.type
      )
        ?.split(';')[0]
        ?.toLowerCase();
      if (
        !blob.size ||
        !type ||
        !/^image\/(jpeg|png|webp|gif|avif|heic)$/i.test(type)
      )
        throw new RangeError('فرمت این عکس قابل ارسال نیست.');
      files.push(
        new File(
          [blob],
          'dorato-' + (files.length + 1) + '.' + type.split('/')[1],
          { type },
        ),
      );
    }
    return files;
  }
  return (
    <ShareFiles
      label="اشتراک عکس‌ها"
      onClose={reset}
      prepare={prepare}
      disabled={!selected.length}
    >
      <p className="mb-3 text-caption">
        حداکثر ۱۰ عکس از این صفحه، در مجموع ۲۵ مگابایت
      </p>
      <div className="grid grid-cols-3 gap-2">
        {photos.map((photo) => (
          <label
            key={photo.id}
            className="relative aspect-square overflow-hidden rounded-xl bg-muted"
          >
            <GalleryThumbnail
              src={photo.previewUrl ?? photo.accessUrl}
              fallbackAttachmentIds={[
                photo.previewAttachmentId,
                photo.attachmentId,
              ]}
              rotation={photo.rotation}
              alt={photo.title}
              className="absolute inset-0"
            />
            <input
              type="checkbox"
              className="absolute start-2 top-2 size-5 accent-primary"
              aria-label={photo.title}
              checked={ids.includes(photo.id)}
              disabled={ids.length >= 10 && !ids.includes(photo.id)}
              onChange={(e) =>
                setIds(
                  e.target.checked
                    ? [...ids, photo.id]
                    : ids.filter((id) => id !== photo.id),
                )
              }
            />
          </label>
        ))}
      </div>
    </ShareFiles>
  );
}

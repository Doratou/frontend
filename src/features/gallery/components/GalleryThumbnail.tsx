import { Image as ImageIcon, Play } from 'lucide-react';
import { formatDurationMs } from '@/features/gallery/format';
import { useGalleryMediaSrc } from '@/features/gallery/hooks/use-gallery-media-src';
import type {
  GalleryMediaKind,
  GalleryRotation,
} from '@/features/gallery/types';
import { cn } from '@/lib/utils';

interface GalleryThumbnailProps {
  src: string | null;
  fallbackAttachmentIds?: readonly (number | null | undefined)[];
  alt: string;
  kind?: GalleryMediaKind | null;
  rotation?: GalleryRotation;
  durationMs?: number | null;
  onImageLoad?: (naturalWidth: number, naturalHeight: number) => void;
  onImageError?: () => void;
  disableInternalFallback?: boolean;
  className?: string;
  imgClassName?: string;
  showVideoBadge?: boolean;
}

/**
 * Renders an image or video poster thumbnail with persisted clockwise rotation
 * (0/90/180/270), authenticated blob fallback, and a clean placeholder.
 */
export function GalleryThumbnail({
  src,
  fallbackAttachmentIds,
  alt,
  kind = 'IMAGE',
  rotation = 0,
  durationMs,
  onImageLoad,
  onImageError,
  disableInternalFallback = false,
  className,
  imgClassName,
  showVideoBadge = true,
}: GalleryThumbnailProps) {
  const fallback = useGalleryMediaSrc({
    primaryUrl: src,
    fallbackAttachmentIds: disableInternalFallback ? [] : fallbackAttachmentIds,
  });

  const resolvedSrc = disableInternalFallback ? src : fallback.src;
  const handleError = disableInternalFallback ? onImageError : fallback.onError;
  const isQuarterTurn = rotation === 90 || rotation === 270;

  if (!resolvedSrc) {
    return (
      <div
        className={cn(
          'relative grid size-full place-items-center bg-secondary-10/70 text-secondary-70',
          !disableInternalFallback &&
            fallback.isLoadingFallback &&
            'animate-pulse bg-muted',
          className,
        )}
      >
        {!disableInternalFallback && fallback.isLoadingFallback ? null : (
          <div className="flex flex-col items-center gap-1.5 px-3 text-center">
            <span className="grid size-11 place-items-center rounded-full bg-secondary-20/80 text-secondary-80">
              {kind === 'VIDEO' ? (
                <Play className="size-5 fill-current" />
              ) : (
                <ImageIcon className="size-5" />
              )}
            </span>
            {kind === 'VIDEO' && (
              <span className="text-caption font-medium text-secondary-80">
                {durationMs ? formatDurationMs(durationMs) : 'ویدیو'}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      style={rotation !== 0 ? { containerType: 'size' } : undefined}
      className={cn('relative size-full overflow-hidden bg-muted', className)}
    >
      <img
        src={resolvedSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={handleError}
        onLoad={(event) =>
          onImageLoad?.(
            event.currentTarget.naturalWidth,
            event.currentTarget.naturalHeight,
          )
        }
        style={
          rotation === 0
            ? undefined
            : {
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: isQuarterTurn ? '100cqh' : '100%',
                height: isQuarterTurn ? '100cqw' : '100%',
                transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
              }
        }
        className={cn('size-full object-cover', imgClassName)}
      />

      {showVideoBadge && kind === 'VIDEO' && (
        <span className="pointer-events-none absolute start-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-neutral-80/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
          <Play className="size-3 fill-current" />
          <span>{durationMs ? formatDurationMs(durationMs) : 'ویدیو'}</span>
        </span>
      )}
    </div>
  );
}

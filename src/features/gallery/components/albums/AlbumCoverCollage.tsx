import type {
  GalleryMediaKind,
  GalleryRotation,
} from '@/features/gallery/types';
import { cn } from '@/lib/utils';
import { GalleryThumbnail } from '../GalleryThumbnail';

interface CollageMedia {
  previewUrl: string | null;
  accessUrl: string;
  attachmentId: number;
  previewAttachmentId: number | null;
  kind: GalleryMediaKind;
  rotation: GalleryRotation;
  durationMs?: number | null;
  title?: string;
}

interface AlbumCoverCollageProps {
  media: readonly CollageMedia[];
  fallbackCoverUrl?: string | null;
  fallbackCoverKind?: GalleryMediaKind | null;
  fallbackCoverRotation?: GalleryRotation;
  albumTitle: string;
  onSelectMedia?: (index: number) => void;
  className?: string;
}

function getThumbSrc(item: CollageMedia): string | null {
  return item.previewUrl ?? (item.kind === 'IMAGE' ? item.accessUrl : null);
}

function getFallbackAttachmentIds(item: CollageMedia): number[] {
  const ids: number[] = [];
  if (item.previewAttachmentId) ids.push(item.previewAttachmentId);
  if (item.kind === 'IMAGE' && item.attachmentId) ids.push(item.attachmentId);
  return ids;
}

function CollageSlot({
  src,
  fallbackAttachmentIds,
  alt,
  kind,
  rotation,
  durationMs,
  index,
  onSelectMedia,
  className,
}: {
  src: string | null;
  fallbackAttachmentIds?: number[];
  alt: string;
  kind?: GalleryMediaKind | null;
  rotation?: GalleryRotation;
  durationMs?: number | null;
  index: number;
  onSelectMedia?: (index: number) => void;
  className?: string;
}) {
  if (onSelectMedia) {
    return (
      <button
        type="button"
        onClick={() => onSelectMedia(index)}
        aria-label={alt}
        className={cn(
          'group/slot relative block size-full cursor-pointer overflow-hidden bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70',
          className,
        )}
      >
        <GalleryThumbnail
          src={src}
          fallbackAttachmentIds={fallbackAttachmentIds}
          alt={alt}
          kind={kind}
          rotation={rotation}
          durationMs={durationMs}
          showVideoBadge={false}
          className="absolute inset-0"
          imgClassName="transition-transform duration-300 group-hover/slot:scale-105 motion-reduce:transition-none"
        />
      </button>
    );
  }

  return (
    <div className={cn('relative overflow-hidden bg-muted', className)}>
      <GalleryThumbnail
        src={src}
        fallbackAttachmentIds={fallbackAttachmentIds}
        alt={index === 0 ? alt : ''}
        kind={kind}
        rotation={rotation}
        durationMs={durationMs}
        showVideoBadge={false}
        className="absolute inset-0"
      />
    </div>
  );
}

/**
 * Pinterest-style 3-slot board cover collage (2/3 primary + 2 stacked 1/3 slots),
 * 2-way split for 2 items, or full-bleed single cover for 1 item.
 */
export function AlbumCoverCollage({
  media,
  fallbackCoverUrl,
  fallbackCoverKind,
  fallbackCoverRotation = 0,
  albumTitle,
  onSelectMedia,
  className,
}: AlbumCoverCollageProps) {
  const previewItems = media
    .map((item, originalIndex) => ({
      item,
      src: getThumbSrc(item),
      fallbackIds: getFallbackAttachmentIds(item),
      originalIndex,
    }))
    .filter((entry) => entry.src !== null || entry.fallbackIds.length > 0)
    .slice(0, 3);

  const first = previewItems[0];
  const second = previewItems[1];
  const third = previewItems[2];

  if (!first && !fallbackCoverUrl) return null;

  if (first && second && third) {
    return (
      <div
        className={cn(
          'grid size-full grid-cols-3 grid-rows-2 gap-0.5 bg-card',
          className,
        )}
      >
        <CollageSlot
          src={first.src}
          fallbackAttachmentIds={first.fallbackIds}
          alt={first.item.title ?? albumTitle}
          kind={first.item.kind}
          rotation={first.item.rotation}
          durationMs={first.item.durationMs}
          index={first.originalIndex}
          onSelectMedia={onSelectMedia}
          className="col-span-2 row-span-2"
        />
        <CollageSlot
          src={second.src}
          fallbackAttachmentIds={second.fallbackIds}
          alt={second.item.title ?? albumTitle}
          kind={second.item.kind}
          rotation={second.item.rotation}
          durationMs={second.item.durationMs}
          index={second.originalIndex}
          onSelectMedia={onSelectMedia}
        />
        <CollageSlot
          src={third.src}
          fallbackAttachmentIds={third.fallbackIds}
          alt={third.item.title ?? albumTitle}
          kind={third.item.kind}
          rotation={third.item.rotation}
          durationMs={third.item.durationMs}
          index={third.originalIndex}
          onSelectMedia={onSelectMedia}
        />
      </div>
    );
  }

  if (first && second) {
    return (
      <div
        className={cn('grid size-full grid-cols-2 gap-0.5 bg-card', className)}
      >
        <CollageSlot
          src={first.src}
          fallbackAttachmentIds={first.fallbackIds}
          alt={first.item.title ?? albumTitle}
          kind={first.item.kind}
          rotation={first.item.rotation}
          durationMs={first.item.durationMs}
          index={first.originalIndex}
          onSelectMedia={onSelectMedia}
        />
        <CollageSlot
          src={second.src}
          fallbackAttachmentIds={second.fallbackIds}
          alt={second.item.title ?? albumTitle}
          kind={second.item.kind}
          rotation={second.item.rotation}
          durationMs={second.item.durationMs}
          index={second.originalIndex}
          onSelectMedia={onSelectMedia}
        />
      </div>
    );
  }

  if (first) {
    return (
      <CollageSlot
        src={first.src}
        fallbackAttachmentIds={first.fallbackIds}
        alt={first.item.title ?? albumTitle}
        kind={first.item.kind}
        rotation={first.item.rotation}
        durationMs={first.item.durationMs}
        index={first.originalIndex}
        onSelectMedia={onSelectMedia}
        className={cn('size-full', className)}
      />
    );
  }

  return (
    <CollageSlot
      src={fallbackCoverUrl ?? null}
      alt={albumTitle}
      kind={fallbackCoverKind}
      rotation={fallbackCoverRotation}
      index={0}
      className={cn('size-full', className)}
    />
  );
}

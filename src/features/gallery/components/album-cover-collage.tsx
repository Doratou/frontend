import { cn } from '@/lib/utils';

interface CollagePhoto {
  url: string;
  title?: string;
}

interface AlbumCoverCollageProps {
  photos: readonly CollagePhoto[];
  fallbackCoverUrl?: string | null;
  albumTitle: string;
  onSelectPhoto?: (index: number) => void;
  className?: string;
}

function CollageSlot({
  src,
  alt,
  index,
  onSelectPhoto,
  className,
}: {
  src: string;
  alt: string;
  index: number;
  onSelectPhoto?: (index: number) => void;
  className?: string;
}) {
  if (onSelectPhoto) {
    return (
      <button
        type="button"
        onClick={() => onSelectPhoto(index)}
        aria-label={alt}
        className={cn(
          'group/slot relative block size-full cursor-pointer overflow-hidden bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70',
          className,
        )}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-300 group-hover/slot:scale-105 motion-reduce:transition-none"
        />
      </button>
    );
  }

  return (
    <div className={cn('overflow-hidden bg-muted', className)}>
      <img
        src={src}
        alt={index === 0 ? alt : ''}
        aria-hidden={index === 0 ? undefined : true}
        loading="lazy"
        decoding="async"
        className="size-full object-cover"
      />
    </div>
  );
}

/**
 * Pinterest-style 3-slot board cover collage (2/3 primary + 2 stacked 1/3 slots),
 * 2-way split for 2 photos, or full-bleed single cover for 1 photo.
 */
export function AlbumCoverCollage({
  photos,
  fallbackCoverUrl,
  albumTitle,
  onSelectPhoto,
  className,
}: AlbumCoverCollageProps) {
  const previewPhotos = photos.slice(0, 3);
  const first = previewPhotos[0]?.url ?? fallbackCoverUrl ?? null;
  const second = previewPhotos[1]?.url ?? null;
  const third = previewPhotos[2]?.url ?? null;

  if (!first) return null;

  if (second && third) {
    return (
      <div
        className={cn(
          'grid size-full grid-cols-3 grid-rows-2 gap-0.5 bg-card',
          className,
        )}
      >
        <CollageSlot
          src={first}
          alt={previewPhotos[0]?.title ?? albumTitle}
          index={0}
          onSelectPhoto={onSelectPhoto}
          className="col-span-2 row-span-2"
        />
        <CollageSlot
          src={second}
          alt={previewPhotos[1]?.title ?? albumTitle}
          index={1}
          onSelectPhoto={onSelectPhoto}
        />
        <CollageSlot
          src={third}
          alt={previewPhotos[2]?.title ?? albumTitle}
          index={2}
          onSelectPhoto={onSelectPhoto}
        />
      </div>
    );
  }

  if (second) {
    return (
      <div
        className={cn('grid size-full grid-cols-2 gap-0.5 bg-card', className)}
      >
        <CollageSlot
          src={first}
          alt={previewPhotos[0]?.title ?? albumTitle}
          index={0}
          onSelectPhoto={onSelectPhoto}
        />
        <CollageSlot
          src={second}
          alt={previewPhotos[1]?.title ?? albumTitle}
          index={1}
          onSelectPhoto={onSelectPhoto}
        />
      </div>
    );
  }

  return (
    <CollageSlot
      src={first}
      alt={previewPhotos[0]?.title ?? albumTitle}
      index={0}
      onSelectPhoto={onSelectPhoto}
      className={cn('size-full', className)}
    />
  );
}

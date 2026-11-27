import { useRef, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { Button } from '@/components/ui/button';
import { formatCountLabel } from '@/features/gallery/format';
import { GALLERY_OVERLAY_GRADIENT } from '@/features/gallery/styles';
import type { GalleryAlbum } from '@/features/gallery/types';
import { cn } from '@/lib/utils';

interface AlbumCardProps {
  album: GalleryAlbum;
  onOpen: (albumId: string) => void;
}

export function AlbumCard({ album, onOpen }: AlbumCardProps) {
  const [revealed, setRevealed] = useState(false);
  const isTouchRef = useRef(false);

  const handleCoverClick = () => {
    if (isTouchRef.current && !revealed) {
      setRevealed(true);
      return;
    }
    onOpen(album.id);
  };

  return (
    <article
      onMouseLeave={() => setRevealed(false)}
      className="group relative h-50 overflow-hidden rounded-[20px] border border-primary-20 bg-card shadow-xs transition-shadow hover:shadow-md sm:h-70"
    >
      <button
        type="button"
        aria-label={`باز کردن آلبوم ${album.title}`}
        onPointerDown={(event) => {
          isTouchRef.current = event.pointerType !== 'mouse';
        }}
        onClick={handleCoverClick}
        className="absolute inset-0 z-0 size-full cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70"
      >
        {album.coverUrl ? (
          <img
            src={album.coverUrl}
            alt={album.title}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <span className="grid size-full place-items-center bg-secondary-10 text-secondary-60">
            <ImageIcon className="size-10" />
          </span>
        )}
      </button>

      <span className="pointer-events-none absolute end-3 top-3 z-10 rounded-xl border border-primary-20 bg-white px-2.5 py-0.75 text-caption text-primary-70">
        {formatCountLabel(album.photos.length, 'عکس')}
      </span>

      <div
        className={cn(
          'pointer-events-none absolute inset-0 z-10 flex flex-col justify-end gap-1.5 p-3 text-start opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none sm:gap-2 sm:p-4',
          revealed && 'opacity-100',
        )}
        style={{ backgroundImage: GALLERY_OVERLAY_GRADIENT }}
      >
        <h3 className="truncate text-heading-mobile-6 text-white sm:text-heading-6">
          <bdi>{album.title}</bdi>
        </h3>

        {album.description && (
          <p className="line-clamp-2 text-caption text-neutral-20">
            <bdi>{album.description}</bdi>
          </p>
        )}

        <div className="flex items-center gap-2">
          <UserAvatar
            name={album.creator.name}
            avatarUrl={album.creator.avatarUrl}
            size="xs"
            className="size-6 bg-primary-50 text-white"
          />
          <span className="truncate text-caption text-neutral-30">
            ایجاد شده توسط <bdi>{album.creator.name}</bdi>
          </span>
        </div>

        <Button
          type="button"
          tone="secondary"
          radius="md"
          onClick={() => onOpen(album.id)}
          className="pointer-events-auto relative z-20 mt-1 self-start bg-secondary-70 px-3.5 text-neutral-10 hover:bg-secondary-80"
        >
          مشاهده
        </Button>
      </div>
    </article>
  );
}

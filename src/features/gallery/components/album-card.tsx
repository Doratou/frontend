import { Image as ImageIcon } from 'lucide-react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { formatCountLabel } from '@/features/gallery/format';
import type { GalleryAlbum } from '@/features/gallery/types';
import { cn } from '@/lib/utils';

interface AlbumCardProps {
  album: GalleryAlbum;
  onOpen: (albumId: string) => void;
}

export function AlbumCard({ album, onOpen }: AlbumCardProps) {
  const mainCoverUrl = album.coverUrl ?? album.photos[0]?.url ?? null;

  return (
    <button
      type="button"
      onClick={() => onOpen(album.id)}
      aria-label={`باز کردن آلبوم ${album.title}`}
      className="group relative flex min-h-48 w-full shrink-0 cursor-pointer items-stretch overflow-hidden rounded-[20px] border border-primary-20/80 bg-card text-start shadow-xs transition-all duration-250 hover:-translate-y-0.5 hover:border-secondary-60/80 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70 motion-reduce:transition-none sm:min-h-56 dark:border-border dark:hover:border-secondary-50/80"
    >
      {/* Background cover image (or tinted empty mat when album has 0 photos) */}
      {mainCoverUrl ? (
        <img
          src={mainCoverUrl}
          alt={album.title}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover transition-transform duration-500 group-focus-within:scale-105 group-hover:scale-105 motion-reduce:transition-none"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 grid place-items-center bg-secondary-10/60 text-secondary-70/45 dark:bg-secondary-80/30 dark:text-secondary-30/40"
        >
          <ImageIcon className="size-12" />
        </div>
      )}

      {/* Lightweight bottom scrim so photos stay bright & sharp while lower text remains readable */}
      {mainCoverUrl && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-neutral-80/85 via-neutral-80/25 to-transparent transition-opacity duration-250 motion-reduce:transition-none [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
        />
      )}

      {/* Card Typography & Metadata */}
      <div
        className={cn(
          'relative z-10 flex w-full flex-col gap-2.5 p-4 transition-all duration-250 motion-reduce:transition-none sm:p-5',
          mainCoverUrl
            ? 'justify-end [@media(hover:hover)]:translate-y-1.5 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100'
            : 'justify-between',
        )}
      >
        <div className="flex flex-col gap-0.5">
          <h3
            className={cn(
              'truncate text-heading-mobile-4 sm:text-heading-5',
              mainCoverUrl
                ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]'
                : 'text-foreground',
            )}
          >
            <bdi>{album.title}</bdi>
          </h3>

          {album.description && (
            <p
              className={cn(
                'text-paragraph-sm',
                mainCoverUrl
                  ? 'line-clamp-1 text-neutral-10/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)] sm:line-clamp-2'
                  : 'line-clamp-2 text-muted-foreground',
              )}
            >
              <bdi>{album.description}</bdi>
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex min-w-0 items-center gap-2">
            <UserAvatar
              name={album.creator.name}
              avatarUrl={album.creator.avatarUrl}
              size="xs"
              className={cn(
                'size-6.5 shrink-0 ring-2',
                mainCoverUrl ? 'ring-white/30' : 'ring-background',
              )}
            />
            <span
              className={cn(
                'truncate text-caption',
                mainCoverUrl ? 'text-neutral-20' : 'text-muted-foreground',
              )}
            >
              <bdi>{album.creator.name}</bdi>
            </span>
          </div>

          <span
            className={cn(
              'shrink-0 rounded-lg px-2 py-0.5 text-caption font-medium',
              mainCoverUrl
                ? 'border border-white/20 bg-neutral-80/55 text-white backdrop-blur-xs'
                : 'bg-secondary-10 text-secondary-80 dark:bg-secondary-80/50 dark:text-secondary-20',
            )}
          >
            {formatCountLabel(album.photos.length, 'عکس')}
          </span>
        </div>
      </div>
    </button>
  );
}

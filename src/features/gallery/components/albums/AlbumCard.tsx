import {
  Image as ImageIcon,
  MoreVertical,
  Pencil,
  Play,
  Trash2,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatCountLabel } from '@/features/gallery/format';
import { useAlbumCoverSrc } from '@/features/gallery/hooks/use-gallery-media-src';
import type { GalleryAlbum } from '@/features/gallery/types';
import { cn } from '@/lib/utils';
import { GalleryCreatorAvatar } from '../GalleryCreatorAvatar';
import { GalleryThumbnail } from '../GalleryThumbnail';

interface AlbumCardProps {
  album: GalleryAlbum;
  onOpen: (albumId: string) => void;
  onEdit?: (album: GalleryAlbum) => void;
  onDelete?: (album: GalleryAlbum) => void;
  preview?: boolean;
}

export function AlbumCard({
  album,
  onOpen,
  onEdit,
  onDelete,
  preview = false,
}: AlbumCardProps) {
  const {
    src: coverSrc,
    onError: handleCoverError,
    isLoadingFallback,
  } = useAlbumCoverSrc({
    coverUrl: album.coverUrl,
    coverKind: album.coverKind,
    groupId: album.groupId,
    albumId: album.id,
    coverMediaId: album.coverMediaId,
  });

  const hasCover = Boolean(coverSrc);
  const showActions =
    !preview && ((album.canEdit && onEdit) || (album.canDelete && onDelete));

  const countLabel =
    album.videoCount > 0 && album.imageCount > 0
      ? `${formatCountLabel(album.imageCount, 'عکس')} · ${formatCountLabel(album.videoCount, 'ویدیو')}`
      : album.videoCount > 0 && album.imageCount === 0
        ? formatCountLabel(album.videoCount, 'ویدیو')
        : formatCountLabel(album.mediaCount, 'مورد');

  return (
    <div
      className={cn(
        'group relative flex w-full min-w-0 shrink-0 items-stretch overflow-hidden rounded-[20px] border border-primary-20/80 bg-card text-start shadow-xs transition-all duration-250 hover:-translate-y-0.5 hover:border-secondary-60/80 hover:shadow-md motion-reduce:transition-none',
        preview ? 'aspect-[1.55] rounded-2xl' : 'min-h-48 sm:min-h-56',
      )}
    >
      <button
        type="button"
        onClick={() => onOpen(album.id)}
        aria-label={`باز کردن آلبوم ${album.title}`}
        className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70"
      />

      {hasCover ? (
        <div className="absolute inset-0 overflow-hidden bg-card">
          <GalleryThumbnail
            src={coverSrc}
            alt={album.title}
            kind={album.coverKind}
            rotation={album.coverRotation}
            onImageError={handleCoverError}
            disableInternalFallback
            showVideoBadge={false}
            imgClassName="transition-transform duration-500 group-focus-within:scale-105 group-hover:scale-105 motion-reduce:transition-none"
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className={cn(
            'absolute inset-0 grid place-items-center bg-secondary-10/60 text-secondary-70/45',
            isLoadingFallback && 'animate-pulse bg-muted',
          )}
        >
          {isLoadingFallback ? null : album.coverKind === 'VIDEO' ? (
            <Play className={preview ? 'size-7' : 'size-12'} />
          ) : (
            <ImageIcon className={preview ? 'size-7' : 'size-12'} />
          )}
        </div>
      )}

      {showActions && (
        <div className="absolute end-3 top-3 z-20">
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={`گزینه‌های آلبوم ${album.title}`}
              className={cn(
                'grid size-8.5 cursor-pointer place-items-center rounded-full border shadow-xs backdrop-blur-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70',
                hasCover
                  ? 'border-white/25 bg-neutral-80/60 text-white hover:bg-neutral-80/85'
                  : 'border-border/70 bg-card/90 text-foreground hover:bg-card',
              )}
            >
              <MoreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-44 rounded-2xl border-border p-1.5">
              {album.canEdit && onEdit && (
                <DropdownMenuItem onClick={() => onEdit(album)}>
                  <Pencil className="size-4 text-primary" />
                  <span>ویرایش آلبوم</span>
                </DropdownMenuItem>
              )}
              {album.canDelete && onDelete && (
                <DropdownMenuItem
                  onClick={() => onDelete(album)}
                  className="text-danger-50 data-highlighted:bg-danger-10"
                >
                  <Trash2 className="size-4" />
                  <span>حذف آلبوم</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {hasCover && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 bg-gradient-to-t from-neutral-80/85 via-neutral-80/25 to-transparent',
            preview
              ? 'opacity-65'
              : 'transition-opacity duration-250 motion-reduce:transition-none [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100',
          )}
        />
      )}

      {preview ? (
        <div className="pointer-events-none absolute inset-0 flex min-w-0 flex-col items-start justify-between gap-1 p-2.5">
          <span className="max-w-full truncate rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-primary-80">
            {countLabel}
          </span>
          <h3 className="max-w-full truncate rounded-lg bg-primary-80/90 px-2.5 py-1 text-caption font-bold text-white">
            <bdi>{album.title}</bdi>
          </h3>
        </div>
      ) : (
        <div
          className={cn(
            'pointer-events-none relative z-10 flex w-full flex-col gap-2.5 p-4 transition-all duration-250 motion-reduce:transition-none sm:p-5',
            hasCover
              ? 'justify-end [@media(hover:hover)]:translate-y-1.5 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100'
              : 'justify-between',
          )}
        >
          <div className="flex flex-col gap-0.5 pe-8">
            <h3
              className={cn(
                'truncate text-heading-mobile-4 sm:text-heading-5',
                hasCover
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
                  hasCover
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
              <GalleryCreatorAvatar
                creator={album.creator}
                size="xs"
                className={cn(
                  'size-6.5 shrink-0 ring-2',
                  hasCover ? 'ring-white/30' : 'ring-background',
                )}
              />
              <span
                className={cn(
                  'truncate text-caption',
                  hasCover ? 'text-neutral-20' : 'text-muted-foreground',
                )}
              >
                <bdi>{album.creator.name}</bdi>
              </span>
            </div>

            <span
              className={cn(
                'shrink-0 rounded-lg px-2 py-0.5 text-caption font-medium',
                hasCover
                  ? 'border border-white/20 bg-neutral-80/55 text-white backdrop-blur-xs'
                  : 'bg-secondary-10 text-secondary-80',
              )}
            >
              {countLabel}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

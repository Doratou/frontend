import {
  Calendar,
  ChevronUp,
  Film,
  Image as ImageIcon,
  MoreVertical,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatCountLabel, formatGalleryDate } from '@/features/gallery/format';
import type { GalleryAlbum, GalleryMedia } from '@/features/gallery/types';
import { GalleryCreatorAvatar } from '../GalleryCreatorAvatar';
import { AlbumCoverCollage } from './AlbumCoverCollage';

interface AlbumShowcaseHeaderProps {
  album: GalleryAlbum;
  media: GalleryMedia[];
  onHide: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onSelectMedia: (index: number) => void;
}

export function AlbumShowcaseHeader({
  album,
  media,
  onHide,
  onEdit,
  onDelete,
  onSelectMedia,
}: AlbumShowcaseHeaderProps) {
  const hasHeroMedia =
    Boolean(album.coverUrl) ||
    media.some((item) => item.previewUrl || item.kind === 'IMAGE');

  const orderedCollageMedia = (() => {
    if (!album.coverMediaId) return media;
    const coverItem = media.find((item) => item.id === album.coverMediaId);
    if (!coverItem) return media;
    return [
      coverItem,
      ...media.filter((item) => item.id !== album.coverMediaId),
    ];
  })();

  const contributors = Array.from(
    new Map(
      media.map((item) => [item.creator.id || item.creator.name, item.creator]),
    ).values(),
  ).slice(0, 4);

  return (
    <div className="grid grid-cols-1 items-stretch gap-5 rounded-2xl border border-border/75 bg-muted/20 p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex min-w-0 flex-col justify-between gap-4 py-0.5">
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h2 className="text-heading-mobile-2 text-foreground sm:text-heading-2">
              <bdi>{album.title}</bdi>
            </h2>

            {(album.canEdit || album.canDelete) && (
              <div className="hidden items-center gap-1.5 sm:flex">
                {album.canEdit && onEdit && (
                  <button
                    type="button"
                    aria-label="ویرایش آلبوم"
                    onClick={onEdit}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border/80 bg-card px-2.5 text-caption font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70"
                  >
                    <Pencil className="size-3.5 text-secondary-70" />
                    <span>ویرایش</span>
                  </button>
                )}
                {album.canDelete && onDelete && (
                  <button
                    type="button"
                    aria-label="حذف آلبوم"
                    onClick={onDelete}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-danger-30/60 bg-danger-10/60 px-2.5 text-caption font-medium text-danger-50 transition-colors hover:bg-danger-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger-50"
                  >
                    <Trash2 className="size-3.5" />
                    <span>حذف</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary-10 px-2.5 py-1 text-caption font-medium text-secondary-80">
              <ImageIcon className="size-3.5 shrink-0" />
              <span>{formatCountLabel(album.imageCount, 'عکس')}</span>
            </span>
            {album.videoCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary-10 px-2.5 py-1 text-caption font-medium text-primary-70">
                <Film className="size-3.5 shrink-0" />
                <span>{formatCountLabel(album.videoCount, 'ویدیو')}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-background/80 px-2.5 py-1 text-caption text-muted-foreground">
              <Calendar className="size-3.5 shrink-0" />
              <span>{formatGalleryDate(album.createdAt)}</span>
            </span>
          </div>
        </div>

        {album.description ? (
          <p className="max-w-prose text-paragraph-sm leading-relaxed text-muted-foreground sm:text-paragraph-md">
            <bdi>{album.description}</bdi>
          </p>
        ) : (
          <p className="text-paragraph-sm text-muted-foreground/80">
            آلبوم خاطرات اکیپ — برای مشاهده هر فایل، روی آن کلیک کنید.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <GalleryCreatorAvatar creator={album.creator} size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-caption font-medium text-foreground">
                  <bdi>{album.creator.name}</bdi>
                </p>
                {album.creator.isFormerMember && (
                  <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                    عضو پیشین
                  </span>
                )}
              </div>
              <p className="text-caption text-muted-foreground">
                سازندهٔ آلبوم
              </p>
            </div>
          </div>

          {contributors.length > 1 && (
            <div className="flex items-center gap-2">
              <span className="text-caption text-muted-foreground">
                مشارکت‌کنندگان
              </span>
              <div className="flex items-center -space-x-2">
                {contributors.map((member) => (
                  <GalleryCreatorAvatar
                    key={member.id || member.name}
                    creator={member}
                    size="xs"
                    className="size-6.5 ring-2 ring-background"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="relative order-first aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border/60 bg-muted/40 md:order-last">
        {hasHeroMedia ? (
          <AlbumCoverCollage
            media={orderedCollageMedia}
            fallbackCoverUrl={album.coverUrl}
            fallbackCoverKind={album.coverKind}
            fallbackCoverRotation={album.coverRotation}
            albumTitle={album.title}
            onSelectMedia={(collageIdx) => {
              const target = orderedCollageMedia[collageIdx];
              const actualIdx = target
                ? media.findIndex((item) => item.id === target.id)
                : collageIdx;
              onSelectMedia(actualIdx >= 0 ? actualIdx : collageIdx);
            }}
          />
        ) : (
          <div className="grid size-full place-items-center bg-secondary-10/60 text-secondary-70">
            <div className="flex flex-col items-center gap-1.5 text-center">
              <ImageIcon className="size-8" />
              <span className="text-caption">بدون تصویر</span>
            </div>
          </div>
        )}

        <div className="absolute end-2.5 top-2.5 z-10 flex items-center gap-1.5">
          {((album.canEdit && onEdit) || (album.canDelete && onDelete)) && (
            <DropdownMenu>
              <DropdownMenuTrigger
                type="button"
                aria-label="گزینه‌های آلبوم"
                className="grid size-8.5 cursor-pointer place-items-center rounded-full border border-border/50 bg-card/90 text-foreground shadow-xs backdrop-blur-xs transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70 sm:hidden"
              >
                <MoreVertical className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {album.canEdit && onEdit && (
                  <DropdownMenuItem onClick={onEdit}>
                    <Pencil className="size-3.5 text-secondary-70" />
                    <span>ویرایش</span>
                  </DropdownMenuItem>
                )}
                {album.canDelete && onDelete && (
                  <DropdownMenuItem
                    onClick={onDelete}
                    className="text-danger-50 data-highlighted:bg-danger-10/70"
                  >
                    <Trash2 className="size-3.5" />
                    <span>حذف</span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <button
            type="button"
            aria-label="بستن معرفی آلبوم"
            title="مخفی کردن معرفی آلبوم"
            onClick={onHide}
            className="grid size-8.5 cursor-pointer place-items-center rounded-full border border-border/50 bg-card/90 text-foreground shadow-xs backdrop-blur-xs transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70 sm:size-9"
          >
            <ChevronUp className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

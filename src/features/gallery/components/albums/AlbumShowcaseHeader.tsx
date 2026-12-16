import { Calendar, ChevronUp, Image as ImageIcon, Share2 } from 'lucide-react';
import { formatCountLabel, formatGalleryDate } from '@/features/gallery/format';
import type { GalleryAlbum } from '@/features/gallery/types';
import { GalleryCreatorAvatar } from '../GalleryCreatorAvatar';
import { AlbumCoverCollage } from './AlbumCoverCollage';

interface AlbumShowcaseHeaderProps {
  album: GalleryAlbum;
  onShare: () => void;
  onHide: () => void;
  onSelectPhoto: (index: number) => void;
}

export function AlbumShowcaseHeader({
  album,
  onShare,
  onHide,
  onSelectPhoto,
}: AlbumShowcaseHeaderProps) {
  const heroCoverUrl = album.coverUrl ?? album.photos[0]?.url ?? null;
  const contributors = Array.from(
    new Map(
      album.photos.map((photo) => [
        photo.creator.id || photo.creator.name,
        photo.creator,
      ]),
    ).values(),
  ).slice(0, 4);

  return (
    <div className="grid grid-cols-1 items-stretch gap-5 rounded-2xl border border-border/75 bg-muted/20 p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex min-w-0 flex-col justify-between gap-4 py-0.5">
        <div className="flex flex-col gap-2.5">
          <h2 className="text-heading-mobile-2 text-foreground sm:text-heading-2">
            <bdi>{album.title}</bdi>
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary-10 px-2.5 py-1 text-caption font-medium text-secondary-80">
              <ImageIcon className="size-3.5 shrink-0" />
              <span>{formatCountLabel(album.photos.length, 'عکس')}</span>
            </span>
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
            آلبوم خاطرات اکیپ — برای مشاهده هر عکس، روی آن کلیک کنید.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <GalleryCreatorAvatar creator={album.creator} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-caption font-medium text-foreground">
                <bdi>{album.creator.name}</bdi>
              </p>
              <p className="text-caption text-muted-foreground">سازندهٔ آلبوم</p>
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
        {heroCoverUrl ? (
          <AlbumCoverCollage
            photos={album.photos}
            fallbackCoverUrl={heroCoverUrl}
            albumTitle={album.title}
            onSelectPhoto={onSelectPhoto}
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
          <button
            type="button"
            aria-label="اشتراک‌گذاری آلبوم"
            onClick={onShare}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border/50 bg-card/90 px-3 text-caption font-medium text-foreground shadow-xs backdrop-blur-xs transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70"
          >
            <Share2 className="size-3.5" />
            <span>اشتراک</span>
          </button>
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

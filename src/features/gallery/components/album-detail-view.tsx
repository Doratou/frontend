import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Share2,
} from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { toast } from '@/components/custom/toast';
import { UserAvatar } from '@/components/custom/user-avatar';
import { Button } from '@/components/ui/button';
import { formatCountLabel, formatGalleryDate } from '@/features/gallery/format';
import type {
  GalleryAlbum,
  GalleryPhoto,
} from '@/features/gallery/types';
import { PinterestMasonry } from './pinterest-masonry';

interface AlbumDetailViewProps {
  album: GalleryAlbum;
  onBack: () => void;
  onAddPhoto: () => void;
  onSelectPhoto: (index: number) => void;
  onDownloadPhoto: (photo: GalleryPhoto) => void;
}

export function AlbumDetailView({
  album,
  onBack,
  onAddPhoto,
  onSelectPhoto,
  onDownloadPhoto,
}: AlbumDetailViewProps) {
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  const heroCoverUrl = album.coverUrl ?? album.photos[0]?.url ?? null;
  const contributors = Array.from(
    new Map(
      album.photos.map((photo) => [photo.creator.id || photo.creator.name, photo.creator]),
    ).values(),
  ).slice(0, 4);

  const handleShareAlbum = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('لینک آلبوم در حافظه کپی شد.');
    } catch {
      toast.error('امکان کپی خودکار لینک وجود ندارد.');
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Collapsible Pinterest-style Top Album Showcase */}
      {!isHeaderHidden && (
        <div className="grid grid-cols-1 items-stretch gap-5 rounded-2xl border border-border/75 bg-muted/20 p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_360px] dark:bg-card/70">
          {/* Start Column: Stretches to match cover height with balanced top/middle/footer */}
          <div className="flex min-w-0 flex-col justify-between gap-4 py-0.5">
            <div className="flex flex-col gap-2.5">
              <h2 className="text-heading-mobile-2 text-foreground sm:text-heading-2">
                <bdi>{album.title}</bdi>
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary-10 px-2.5 py-1 text-caption font-medium text-secondary-80 dark:bg-secondary-80/50 dark:text-secondary-20">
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
                <UserAvatar
                  name={album.creator.name}
                  avatarUrl={album.creator.avatarUrl}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="truncate text-caption font-medium text-foreground">
                    <bdi>{album.creator.name}</bdi>
                  </p>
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
                      <UserAvatar
                        key={member.id || member.name}
                        name={member.name}
                        avatarUrl={member.avatarUrl}
                        size="xs"
                        className="size-6.5 ring-2 ring-background"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* End Column: Rounded Cover Showcase + Floating Share & Hide Pills (top on mobile) */}
          <div className="relative order-first aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border/60 bg-muted/40 md:order-last">
            {heroCoverUrl ? (
              <button
                type="button"
                onClick={() => onSelectPhoto(0)}
                aria-label={`نمایش کاور آلبوم ${album.title}`}
                className="group size-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70"
              >
                <img
                  src={heroCoverUrl}
                  alt={album.title}
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                />
              </button>
            ) : (
              <div className="grid size-full place-items-center bg-secondary-10/60 text-secondary-70 dark:bg-secondary-80/30 dark:text-secondary-30">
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
                onClick={() => void handleShareAlbum()}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border/50 bg-card/90 px-3 text-caption font-medium text-foreground shadow-xs backdrop-blur-xs transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70"
              >
                <Share2 className="size-3.5" />
                <span>اشتراک</span>
              </button>
              <button
                type="button"
                aria-label="بستن معرفی آلبوم"
                title="مخفی کردن معرفی آلبوم"
                onClick={() => setIsHeaderHidden(true)}
                className="grid size-8.5 cursor-pointer place-items-center rounded-full border border-border/50 bg-card/90 text-foreground shadow-xs backdrop-blur-xs transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70 sm:size-9"
              >
                <ChevronUp className="size-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toolbar above Photos */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {isHeaderHidden ? (
            <>
              <h2 className="truncate text-heading-mobile-3 text-foreground sm:text-heading-4">
                <bdi>{album.title}</bdi>
              </h2>
              <Button
                type="button"
                variant="outline"
                tone="secondary"
                size="md"
                radius="md"
                startIcon={<ChevronDown className="size-3.5" />}
                onClick={() => setIsHeaderHidden(false)}
                className="h-7.5 shrink-0 gap-1.5 px-2 text-caption sm:h-8 sm:px-2.5 sm:text-button-sm"
              >
                نمایش معرفی
              </Button>
            </>
          ) : (
            <span className="text-button-sm font-medium text-muted-foreground">
              گالری عکس‌ها ({formatCountLabel(album.photos.length, 'عکس')})
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            tone="secondary"
            size="icon-md"
            radius="md"
            aria-label="بازگشت به آلبوم‌ها"
            onClick={onBack}
            className="size-9 border-secondary-70 text-secondary-70 sm:size-10 dark:border-secondary-50 dark:text-secondary-30"
          >
            <ArrowLeft className="size-4.5 sm:size-5" />
          </Button>
        </div>
      </div>

      {/* Full-Width Photos Canvas (Pinterest Masonry) */}
      {album.photos.length === 0 ? (
        <EmptyState
          icon={
            <ImageIcon className="size-8 text-secondary-70 dark:text-secondary-30" />
          }
          title="این آلبوم هنوز عکسی ندارد"
          description="اولین عکس را به این آلبوم اضافه کنید."
          className="border-border/80 bg-muted/25"
          action={
            <Button
              tone="secondary"
              radius="md"
              onClick={onAddPhoto}
              className="bg-secondary-70 text-neutral-10 hover:bg-secondary-80"
            >
              افزودن عکس
            </Button>
          }
        />
      ) : (
        <PinterestMasonry
          photos={album.photos}
          onSelectPhoto={onSelectPhoto}
          onDownloadPhoto={onDownloadPhoto}
        />
      )}
    </div>
  );
}

import { ArrowRight } from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { Button } from '@/components/ui/button';
import { formatCountLabel, formatGalleryDate } from '@/features/gallery/format';
import type {
  GalleryAlbum,
  GalleryPhoto,
  GalleryViewMode,
} from '@/features/gallery/types';
import { cn } from '@/lib/utils';
import { PinterestMasonry } from './pinterest-masonry';

interface AlbumDetailViewProps {
  album: GalleryAlbum;
  viewMode: GalleryViewMode;
  onViewModeChange: (mode: GalleryViewMode) => void;
  onBack: () => void;
  onAddPhoto: () => void;
  onSelectPhoto: (index: number) => void;
  onDownloadPhoto: (photo: GalleryPhoto) => void;
}

export function AlbumDetailView({
  album,
  viewMode,
  onViewModeChange,
  onBack,
  onAddPhoto,
  onSelectPhoto,
  onDownloadPhoto,
}: AlbumDetailViewProps) {
  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-heading-mobile-3 text-primary-80 sm:text-heading-4">
            <bdi>{album.title}</bdi>
          </h2>
          <p className="text-caption text-neutral-60">
            {formatCountLabel(album.photos.length, 'عکس')} · ایجاد شده توسط{' '}
            <bdi>{album.creator.name}</bdi> ·{' '}
            {formatGalleryDate(album.createdAt)}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            role="tablist"
            aria-label="حالت نمایش عکس‌ها"
            className="flex items-center gap-1 rounded-2xl border border-secondary-20 bg-secondary-10 p-1"
          >
            {(
              [
                { value: 'masonry', label: 'چینش آزاد' },
                { value: 'grid', label: 'شبکه‌ای' },
              ] as const
            ).map((option) => {
              const active = viewMode === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onViewModeChange(option.value)}
                  className={cn(
                    'h-8.75 cursor-pointer rounded-[10px] px-2.5 text-button-md transition-colors',
                    active
                      ? 'bg-secondary-70 text-neutral-10'
                      : 'text-secondary-70 hover:bg-secondary-20/50',
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            variant="outline"
            tone="secondary"
            size="icon-lg"
            radius="md"
            aria-label="بازگشت به آلبوم‌ها"
            onClick={onBack}
            className="border-secondary-70 text-secondary-70"
          >
            <ArrowRight className="size-5" />
          </Button>
        </div>
      </div>

      {album.photos.length === 0 ? (
        <EmptyState
          title="این آلبوم هنوز عکسی ندارد"
          description="اولین عکس را به این آلبوم اضافه کنید."
          action={
            <Button tone="secondary" radius="md" onClick={onAddPhoto}>
              افزودن عکس
            </Button>
          }
        />
      ) : viewMode === 'masonry' ? (
        <PinterestMasonry
          photos={album.photos}
          onSelectPhoto={onSelectPhoto}
          onDownloadPhoto={onDownloadPhoto}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {album.photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => onSelectPhoto(index)}
              className="group aspect-square cursor-pointer overflow-hidden rounded-2xl bg-neutral-20/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70"
            >
              <img
                src={photo.url}
                alt={photo.title}
                loading="lazy"
                decoding="async"
                className="size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

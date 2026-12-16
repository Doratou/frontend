import { ChevronDown, ChevronUp } from 'lucide-react';
import { formatGalleryDateTime } from '@/features/gallery/format';
import { GALLERY_OVERLAY_GRADIENT } from '@/features/gallery/styles';
import type { GalleryPhoto } from '@/features/gallery/types';
import { cn } from '@/lib/utils';
import { DARK_ICON_FOCUS_CLASS } from '../add-photo/photo-draft-types';
import { GalleryCreatorAvatar } from '../GalleryCreatorAvatar';

export function PhotoCreatorMeta({
  photo,
  textClassName,
}: {
  photo: GalleryPhoto;
  textClassName?: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <GalleryCreatorAvatar creator={photo.creator} size="md" />
      <span className={cn('text-paragraph-sm text-neutral-20', textClassName)}>
        <bdi>{photo.creator.name}</bdi> ·{' '}
        {formatGalleryDateTime(photo.createdAt)}
      </span>
    </div>
  );
}

export function PhotoViewerExpandedOverlay({
  photo,
  onCollapse,
}: {
  photo: GalleryPhoto;
  onCollapse: () => void;
}) {
  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-between gap-4 bg-neutral-80/55 px-5 pt-16 pb-6 backdrop-blur-[5px] transition-opacity duration-200 motion-reduce:transition-none sm:px-16 sm:pt-28 sm:pb-8">
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto text-start [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden">
        <h3 className="text-heading-mobile-3 text-white sm:text-heading-2">
          <bdi>{photo.title}</bdi>
        </h3>
        {photo.description && (
          <p className="max-w-190 text-paragraph-sm text-neutral-20 sm:text-paragraph-lg">
            <bdi>{photo.description}</bdi>
          </p>
        )}
      </div>

      <div className="hidden items-center justify-between gap-4 pt-4 sm:flex">
        <PhotoCreatorMeta photo={photo} />

        <button
          type="button"
          aria-label="بستن جزئیات"
          onClick={onCollapse}
          className={cn(
            'grid size-10.5 shrink-0 cursor-pointer place-items-center rounded-xl bg-neutral-80/50 text-white transition-colors hover:bg-neutral-80/85',
            DARK_ICON_FOCUS_CLASS,
          )}
        >
          <ChevronDown className="size-5" />
        </button>
      </div>
    </div>
  );
}

export function PhotoViewerCollapsedOverlay({
  photo,
  mobileOverlayVisible,
  onExpand,
}: {
  photo: GalleryPhoto;
  mobileOverlayVisible: boolean;
  onExpand: () => void;
}) {
  return (
    <div className="group/bottom pointer-events-none absolute inset-x-0 bottom-0 z-10 sm:pointer-events-auto sm:pt-12">
      <div
        className={cn(
          'pointer-events-none flex items-end justify-between gap-4 px-4 pt-16 pb-4 transition-opacity duration-200 motion-reduce:transition-none sm:p-8 sm:pt-24 sm:opacity-0 sm:group-focus-within/bottom:opacity-100 sm:group-hover/bottom:opacity-100',
          !mobileOverlayVisible && 'max-sm:opacity-0',
        )}
        style={{ backgroundImage: GALLERY_OVERLAY_GRADIENT }}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 text-start sm:gap-2">
          <h3 className="text-heading-mobile-4 text-white sm:text-heading-4">
            <bdi>{photo.title}</bdi>
          </h3>

          {photo.description && (
            <p className="line-clamp-2 max-w-160 text-paragraph-sm text-neutral-20 sm:text-paragraph-md">
              <bdi>{photo.description}</bdi>
            </p>
          )}

          <div className="hidden sm:flex">
            <PhotoCreatorMeta photo={photo} />
          </div>
        </div>

        <button
          type="button"
          aria-label="نمایش جزئیات کامل"
          onClick={onExpand}
          className={cn(
            'pointer-events-auto hidden size-9 shrink-0 cursor-pointer place-items-center rounded-[10px] bg-neutral-80/50 text-white backdrop-blur-xs transition-colors hover:bg-neutral-80/85 sm:grid',
            DARK_ICON_FOCUS_CLASS,
          )}
        >
          <ChevronUp className="size-5" />
        </button>
      </div>
    </div>
  );
}

export function PhotoViewerMobileFooter({
  photo,
  visible,
  detailsExpanded,
  onToggleDetails,
}: {
  photo: GalleryPhoto;
  visible: boolean;
  detailsExpanded: boolean;
  onToggleDetails: () => void;
}) {
  return (
    <div className="z-20 flex shrink-0 items-center justify-between gap-3 bg-neutral-80 px-4 py-3 sm:hidden">
      {visible || detailsExpanded ? (
        <>
          <PhotoCreatorMeta photo={photo} textClassName="truncate" />
          <button
            type="button"
            aria-label={detailsExpanded ? 'بستن جزئیات' : 'نمایش جزئیات کامل'}
            onClick={onToggleDetails}
            className={cn(
              'grid size-9 shrink-0 cursor-pointer place-items-center rounded-[10px] bg-white/10 text-white transition-colors hover:bg-white/20',
              DARK_ICON_FOCUS_CLASS,
            )}
          >
            {detailsExpanded ? (
              <ChevronDown className="size-5" />
            ) : (
              <ChevronUp className="size-5" />
            )}
          </button>
        </>
      ) : (
        <div className="h-9" />
      )}
    </div>
  );
}

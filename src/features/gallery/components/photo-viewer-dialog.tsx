import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  MoreHorizontal,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { toast } from '@/components/custom/toast';
import { UserAvatar } from '@/components/custom/user-avatar';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatGalleryDateTime } from '@/features/gallery/format';
import { GALLERY_OVERLAY_GRADIENT } from '@/features/gallery/styles';
import type { GalleryPhoto } from '@/features/gallery/types';
import { getApiErrorMessage } from '@/lib/api/error';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';

interface PhotoViewerDialogProps {
  photos: GalleryPhoto[];
  currentIndex: number | null;
  onIndexChange: (index: number | null) => void;
  onDeletePhoto: (photo: GalleryPhoto) => Promise<void> | void;
  onDownloadPhoto: (photo: GalleryPhoto) => void;
}

const DARK_ICON_FOCUS_CLASS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

function PhotoCreatorMeta({
  photo,
  textClassName,
}: {
  photo: GalleryPhoto;
  textClassName?: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <UserAvatar
        name={photo.creator.name}
        avatarUrl={photo.creator.avatarUrl}
        size="md"
      />
      <span className={cn('text-paragraph-sm text-neutral-20', textClassName)}>
        <bdi>{photo.creator.name}</bdi> ·{' '}
        {formatGalleryDateTime(photo.createdAt)}
      </span>
    </div>
  );
}

export function PhotoViewerDialog({
  photos,
  currentIndex,
  onIndexChange,
  onDeletePhoto,
  onDownloadPhoto,
}: PhotoViewerDialogProps) {
  const [mobileOverlayVisible, setMobileOverlayVisible] = useState(true);
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const stageRef = useRef<HTMLDivElement>(null);

  const open = currentIndex !== null && photos[currentIndex] !== undefined;
  const photo = open ? photos[currentIndex] : null;
  const isQuarterTurn = rotation % 180 !== 0;

  const resetViewState = useCallback(() => {
    setRotation(0);
    setDetailsExpanded(false);
    setMobileOverlayVisible(true);
  }, []);

  useEffect(() => {
    const node = stageRef.current;
    if (!open || !node) return;
    const update = () => {
      setStageSize({ width: node.clientWidth, height: node.clientHeight });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [open]);

  const goPrev = useCallback(() => {
    if (currentIndex === null || photos.length <= 1) return;
    resetViewState();
    onIndexChange((currentIndex - 1 + photos.length) % photos.length);
  }, [currentIndex, onIndexChange, photos.length, resetViewState]);

  const goNext = useCallback(() => {
    if (currentIndex === null || photos.length <= 1) return;
    resetViewState();
    onIndexChange((currentIndex + 1) % photos.length);
  }, [currentIndex, onIndexChange, photos.length, resetViewState]);

  useEffect(() => {
    if (!open || confirmDeleteOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') goNext();
      else if (event.key === 'ArrowRight') goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, confirmDeleteOpen, goNext, goPrev]);

  const handleClose = (nextOpen: boolean) => {
    if (isDeleting) return;
    if (!nextOpen) {
      resetViewState();
      onIndexChange(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!photo || currentIndex === null) return;
    setIsDeleting(true);
    try {
      await onDeletePhoto(photo);
      const remainingCount = photos.length - 1;
      setConfirmDeleteOpen(false);
      resetViewState();
      toast.success('عکس حذف شد.');

      if (remainingCount <= 0) {
        onIndexChange(null);
      } else if (currentIndex >= remainingCount) {
        onIndexChange(remainingCount - 1);
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="overflow-hidden border-0 bg-neutral-80 p-0 shadow-2xl max-sm:inset-0 max-sm:h-dvh max-sm:max-h-dvh max-sm:w-screen max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none sm:h-[min(880px,94dvh)] sm:w-[calc(100%-2rem)] sm:max-w-[1400px] sm:rounded-3xl">
          <DialogTitle className="sr-only">
            {photo?.title ?? 'نمایش عکس'}
          </DialogTitle>

          {photo && currentIndex !== null && (
            <div className="relative flex size-full flex-col overflow-hidden select-none">
              {/* Top Bar: solid bar on mobile, floating overlay on desktop */}
              <div className="z-20 flex shrink-0 items-center justify-between bg-neutral-80 px-4 py-3 sm:pointer-events-none sm:absolute sm:inset-x-0 sm:top-0 sm:bg-transparent sm:p-5">
                <div className="flex items-center gap-2 sm:pointer-events-auto">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      aria-label="گزینه‌های بیشتر"
                      className={cn(
                        'grid size-9 cursor-pointer place-items-center rounded-[10px] bg-neutral-80/60 text-white backdrop-blur-xs transition-colors hover:bg-neutral-80/85',
                        DARK_ICON_FOCUS_CLASS,
                      )}
                    >
                      <MoreHorizontal className="size-5" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-52 rounded-2xl border-border p-2">
                      <DropdownMenuItem onClick={() => onDownloadPhoto(photo)}>
                        <Download className="size-4.5 text-primary" />
                        <span>دانلود عکس</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setRotation((r) => (r + 90) % 360)}
                      >
                        <RotateCw className="size-4.5 text-primary" />
                        <span>چرخش عکس</span>
                      </DropdownMenuItem>
                      <div className="my-1 h-px bg-border" />
                      <DropdownMenuItem
                        onClick={() => setConfirmDeleteOpen(true)}
                        className="text-danger-50 data-highlighted:bg-danger-10 dark:text-danger-30 dark:data-highlighted:bg-danger-60/30"
                      >
                        <Trash2 className="size-4.5" />
                        <span>حذف عکس</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <span className="rounded-xl border border-white/15 bg-neutral-80/85 px-3 py-1 text-caption text-white backdrop-blur-xs">
                    {formatNumber(currentIndex + 1)} از{' '}
                    {formatNumber(photos.length)}
                  </span>
                </div>

                <button
                  type="button"
                  aria-label="بستن"
                  onClick={() => handleClose(false)}
                  className={cn(
                    'grid size-9 cursor-pointer place-items-center rounded-[10px] bg-neutral-80/60 text-white backdrop-blur-xs transition-colors hover:bg-neutral-80/85 sm:pointer-events-auto',
                    DARK_ICON_FOCUS_CLASS,
                  )}
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* Photo Stage */}
              <div
                ref={stageRef}
                className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden"
              >
                {/* Subtle ambient blurred backdrop on desktop only (avoids 40px GPU blur on low-end mobile) */}
                <img
                  src={photo.url}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 hidden size-full scale-110 object-cover opacity-20 blur-2xl sm:block"
                />
                <img
                  src={photo.url}
                  alt={photo.title}
                  onClick={() => setMobileOverlayVisible((prev) => !prev)}
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    width:
                      isQuarterTurn && stageSize.height > 0
                        ? `${stageSize.height}px`
                        : '100%',
                    height:
                      isQuarterTurn && stageSize.width > 0
                        ? `${stageSize.width}px`
                        : '100%',
                  }}
                  className="relative z-1 cursor-pointer object-contain transition-transform duration-200 motion-reduce:transition-none"
                />

                {/* Expanded Overlay (Desktop & Mobile) */}
                {detailsExpanded && (
                  <div className="absolute inset-0 z-10 flex flex-col justify-between bg-neutral-80/55 px-5 pt-16 pb-6 backdrop-blur-[5px] transition-opacity duration-200 motion-reduce:transition-none sm:px-16 sm:pt-28 sm:pb-8">
                    <div className="flex flex-col gap-3 overflow-y-auto text-start sm:gap-4">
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
                        onClick={() => setDetailsExpanded(false)}
                        className={cn(
                          'grid size-10.5 shrink-0 cursor-pointer place-items-center rounded-xl bg-neutral-80/50 text-white transition-colors hover:bg-neutral-80/85',
                          DARK_ICON_FOCUS_CLASS,
                        )}
                      >
                        <ChevronDown className="size-5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Collapsed Details Bar: visible by default on mobile (toggled by tap), bottom-zone hover on desktop */}
                {!detailsExpanded && (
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
                        onClick={() => setDetailsExpanded(true)}
                        className={cn(
                          'pointer-events-auto hidden size-9 shrink-0 cursor-pointer place-items-center rounded-[10px] bg-neutral-80/50 text-white backdrop-blur-xs transition-colors hover:bg-neutral-80/85 sm:grid',
                          DARK_ICON_FOCUS_CLASS,
                        )}
                      >
                        <ChevronUp className="size-5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Prev / Next Controls */}
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="عکس قبلی"
                      onClick={goPrev}
                      className={cn(
                        'absolute start-3 top-1/2 z-20 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-[10px] bg-neutral-80/60 text-white backdrop-blur-xs transition-colors hover:bg-neutral-80/85 sm:start-5 sm:size-10.5 sm:rounded-xl',
                        DARK_ICON_FOCUS_CLASS,
                      )}
                    >
                      <ChevronRight className="size-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="عکس بعدی"
                      onClick={goNext}
                      className={cn(
                        'absolute end-3 top-1/2 z-20 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-[10px] bg-neutral-80/60 text-white backdrop-blur-xs transition-colors hover:bg-neutral-80/85 sm:end-5 sm:size-10.5 sm:rounded-xl',
                        DARK_ICON_FOCUS_CLASS,
                      )}
                    >
                      <ChevronLeft className="size-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Mobile Bottom Bar (solid dark bar below photo, matching Figma Mobile states) */}
              <div className="z-20 flex shrink-0 items-center justify-between gap-3 bg-neutral-80 px-4 py-3 sm:hidden">
                {mobileOverlayVisible || detailsExpanded ? (
                  <>
                    <PhotoCreatorMeta photo={photo} textClassName="truncate" />

                    <button
                      type="button"
                      aria-label={
                        detailsExpanded ? 'بستن جزئیات' : 'نمایش جزئیات کامل'
                      }
                      onClick={() => setDetailsExpanded((prev) => !prev)}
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
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title="حذف عکس"
        description="آیا از حذف این عکس مطمئن هستید؟ این عملیات قابل بازگشت نیست."
        confirmLabel="حذف عکس"
        loadingText="در حال حذف..."
        isLoading={isDeleting}
        tone="danger"
        onConfirm={() => void handleConfirmDelete()}
      />
    </>
  );
}

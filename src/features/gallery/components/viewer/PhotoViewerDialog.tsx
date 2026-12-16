import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { toast } from '@/components/custom/toast';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import type { GalleryPhoto } from '@/features/gallery/types';
import { getApiErrorMessage } from '@/lib/api/error';
import { cn } from '@/lib/utils';
import { DARK_ICON_FOCUS_CLASS } from '../add-photo/photo-draft-types';
import {
  PhotoViewerCollapsedOverlay,
  PhotoViewerExpandedOverlay,
  PhotoViewerMobileFooter,
} from './PhotoViewerOverlays';
import { PhotoViewerTopBar } from './PhotoViewerTopBar';

interface PhotoViewerDialogProps {
  photos: GalleryPhoto[];
  currentIndex: number | null;
  onIndexChange: (index: number | null) => void;
  onDeletePhoto: (photo: GalleryPhoto) => Promise<void> | void;
  onDownloadPhoto: (photo: GalleryPhoto) => void;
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
              <PhotoViewerTopBar
                currentIndex={currentIndex}
                totalPhotos={photos.length}
                onDownload={() => onDownloadPhoto(photo)}
                onRotate={() => setRotation((r) => (r + 90) % 360)}
                onRequestDelete={() => setConfirmDeleteOpen(true)}
                onClose={() => handleClose(false)}
              />

              <div
                ref={stageRef}
                className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden"
              >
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

                {detailsExpanded ? (
                  <PhotoViewerExpandedOverlay
                    photo={photo}
                    onCollapse={() => setDetailsExpanded(false)}
                  />
                ) : (
                  <PhotoViewerCollapsedOverlay
                    photo={photo}
                    mobileOverlayVisible={mobileOverlayVisible}
                    onExpand={() => setDetailsExpanded(true)}
                  />
                )}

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

              <PhotoViewerMobileFooter
                photo={photo}
                visible={mobileOverlayVisible}
                detailsExpanded={detailsExpanded}
                onToggleDetails={() => setDetailsExpanded((prev) => !prev)}
              />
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

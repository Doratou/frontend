import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { toast } from '@/components/custom/toast';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { useUpdateGalleryAlbum } from '@/features/gallery/api/albums';
import { getGalleryErrorMessage } from '@/features/gallery/api/gallery-error';
import { useUpdateGalleryMedia } from '@/features/gallery/api/media';
import { useGalleryMediaDetail } from '@/features/gallery/hooks/use-gallery-albums';
import { useGalleryMediaSrc } from '@/features/gallery/hooks/use-gallery-media-src';
import type {
  GalleryAlbum,
  GalleryMedia,
  GalleryRotation,
} from '@/features/gallery/types';
import {
  GroupAdminModeration,
  useGroupAdminMode,
} from '@/hooks/use-group-admin-mode';
import { cn } from '@/lib/utils';
import { DARK_ICON_FOCUS_CLASS } from '../add-photo/photo-draft-types';
import { EditMediaDialog } from './EditMediaDialog';
import {
  PhotoViewerCollapsedOverlay,
  PhotoViewerExpandedOverlay,
  PhotoViewerMobileFooter,
} from './PhotoViewerOverlays';
import { PhotoViewerTopBar } from './PhotoViewerTopBar';

interface PhotoViewerDialogProps {
  groupId: string;
  album: GalleryAlbum;
  mediaList: GalleryMedia[];
  currentIndex: number | null;
  useServerNavigation?: boolean;
  onIndexChange: (index: number | null) => void;
  onDeleteMedia: (media: GalleryMedia) => Promise<void> | void;
  onDownloadMedia: (media: GalleryMedia) => void;
}

const ROTATION_STEPS: readonly GalleryRotation[] = [0, 90, 180, 270];

function nextQuarterRotation(current: GalleryRotation): GalleryRotation {
  const idx = ROTATION_STEPS.indexOf(current);
  return ROTATION_STEPS[(idx + 1) % ROTATION_STEPS.length] ?? 0;
}

export function PhotoViewerDialog({
  groupId,
  album,
  mediaList,
  currentIndex,
  useServerNavigation = false,
  onIndexChange,
  onDeleteMedia,
  onDownloadMedia,
}: PhotoViewerDialogProps) {
  const admin = useGroupAdminMode();
  const canModerate = useContext(GroupAdminModeration);
  const [mobileOverlayVisible, setMobileOverlayVisible] = useState(true);
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [localRotations, setLocalRotations] = useState<
    Record<string, GalleryRotation>
  >({});
  const [overrideMediaId, setOverrideMediaId] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [editMediaOpen, setEditMediaOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const stageRef = useRef<HTMLDivElement>(null);

  const listItem =
    currentIndex !== null ? (mediaList[currentIndex] ?? null) : null;
  const targetMediaId = overrideMediaId ?? listItem?.id ?? '';
  const open = currentIndex !== null && Boolean(targetMediaId);

  const { media: fetchedDetail } = useGalleryMediaDetail(
    {
      groupId,
      albumId: album.id,
      mediaId: targetMediaId,
    },
    open && Boolean(targetMediaId),
  );

  const activeMedia =
    fetchedDetail && fetchedDetail.id === targetMediaId
      ? fetchedDetail
      : overrideMediaId
        ? (mediaList.find((m) => m.id === overrideMediaId) ?? null)
        : listItem;

  const updateMedia = useUpdateGalleryMedia(groupId, album.id);
  const updateAlbum = useUpdateGalleryAlbum(groupId);

  const {
    src: resolvedMediaSrc,
    onError: handleMediaSrcError,
    isLoadingFallback: isLoadingMediaFallback,
  } = useGalleryMediaSrc({
    primaryUrl: activeMedia?.accessUrl ?? null,
    fallbackAttachmentIds: activeMedia
      ? activeMedia.kind === 'VIDEO'
        ? [activeMedia.attachmentId]
        : [activeMedia.attachmentId, activeMedia.previewAttachmentId]
      : [],
  });

  const { src: resolvedPosterSrc } = useGalleryMediaSrc({
    primaryUrl: activeMedia?.previewUrl ?? null,
    fallbackAttachmentIds: activeMedia?.previewAttachmentId
      ? [activeMedia.previewAttachmentId]
      : [],
  });

  const rotation: GalleryRotation = activeMedia
    ? (localRotations[activeMedia.id] ?? activeMedia.rotation)
    : 0;
  const isQuarterTurn = rotation % 180 !== 0;

  const resetViewState = useCallback(() => {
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

  const serverNav = useServerNavigation ? activeMedia?.navigation : undefined;
  const displayTotal = serverNav ? serverNav.total : mediaList.length;
  const displayIndex = serverNav
    ? Math.max(0, serverNav.position - 1)
    : (currentIndex ?? 0);

  const navigateToTargetId = useCallback(
    (mediaId: string | null) => {
      if (!mediaId) return;
      resetViewState();
      const idxInPage = mediaList.findIndex((item) => item.id === mediaId);
      if (idxInPage >= 0) {
        setOverrideMediaId(null);
        onIndexChange(idxInPage);
      } else {
        setOverrideMediaId(mediaId);
      }
    },
    [mediaList, onIndexChange, resetViewState],
  );

  const canGoPrev = serverNav
    ? Boolean(serverNav.previousMediaId)
    : mediaList.length > 1;
  const canGoNext = serverNav
    ? Boolean(serverNav.nextMediaId)
    : mediaList.length > 1;

  const goPrev = useCallback(() => {
    if (currentIndex === null) return;
    if (serverNav) {
      navigateToTargetId(serverNav.previousMediaId);
      return;
    }
    if (mediaList.length <= 1) return;
    resetViewState();
    setOverrideMediaId(null);
    onIndexChange((currentIndex - 1 + mediaList.length) % mediaList.length);
  }, [
    currentIndex,
    mediaList.length,
    navigateToTargetId,
    onIndexChange,
    resetViewState,
    serverNav,
  ]);

  const goNext = useCallback(() => {
    if (currentIndex === null) return;
    if (serverNav) {
      navigateToTargetId(serverNav.nextMediaId);
      return;
    }
    if (mediaList.length <= 1) return;
    resetViewState();
    setOverrideMediaId(null);
    onIndexChange((currentIndex + 1) % mediaList.length);
  }, [
    currentIndex,
    mediaList.length,
    navigateToTargetId,
    onIndexChange,
    resetViewState,
    serverNav,
  ]);

  useEffect(() => {
    if (!open || confirmDeleteOpen || editMediaOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' && canGoNext) goNext();
      else if (event.key === 'ArrowRight' && canGoPrev) goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    open,
    confirmDeleteOpen,
    editMediaOpen,
    canGoNext,
    canGoPrev,
    goNext,
    goPrev,
  ]);

  const handleClose = (nextOpen: boolean) => {
    if (isDeleting) return;
    if (!nextOpen) {
      resetViewState();
      setLocalRotations({});
      setOverrideMediaId(null);
      onIndexChange(null);
    }
  };

  const handleRotate = async () => {
    if (!activeMedia) return;
    const nextAngle = nextQuarterRotation(rotation);

    setLocalRotations((prev) => ({
      ...prev,
      [activeMedia.id]: nextAngle,
    }));

    if (admin || !activeMedia.canEdit) return;

    try {
      await updateMedia.mutateAsync({
        mediaId: activeMedia.id,
        rotation: nextAngle,
      });
    } catch (err) {
      setLocalRotations((prev) => ({
        ...prev,
        [activeMedia.id]: activeMedia.rotation,
      }));
      toast.error(getGalleryErrorMessage(err));
    }
  };

  const handleSetAsCover = async () => {
    if (admin || !activeMedia || !album.canEdit) return;
    try {
      await updateAlbum.mutateAsync({
        albumId: album.id,
        coverMediaId: Number(activeMedia.id),
      });
      toast.success('تصویر کاور آلبوم تغییر کرد.');
    } catch (err) {
      toast.error(getGalleryErrorMessage(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!activeMedia || currentIndex === null) return;
    setIsDeleting(true);
    try {
      const nextNavId = serverNav?.nextMediaId ?? serverNav?.previousMediaId;
      await onDeleteMedia(activeMedia);
      setConfirmDeleteOpen(false);
      resetViewState();
      toast.success(
        activeMedia.kind === 'VIDEO' ? 'ویدیو حذف شد.' : 'عکس حذف شد.',
      );

      if (overrideMediaId) {
        if (nextNavId) {
          navigateToTargetId(nextNavId);
        } else {
          setOverrideMediaId(null);
          onIndexChange(null);
        }
        return;
      }

      const remainingCount = mediaList.length - 1;
      if (remainingCount <= 0) {
        onIndexChange(null);
      } else {
        onIndexChange(Math.min(currentIndex, remainingCount - 1));
      }
    } catch (err) {
      toast.error(getGalleryErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  const isVideo = activeMedia?.kind === 'VIDEO';
  const canSetAsCover = Boolean(
    !admin &&
    album.canEdit &&
    activeMedia &&
    album.coverMediaId !== activeMedia.id,
  );

  return (
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="overflow-hidden border-0 bg-neutral-80 p-0 shadow-2xl max-sm:inset-0 max-sm:h-dvh max-sm:max-h-dvh max-sm:w-screen max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none sm:h-[min(880px,94dvh)] sm:w-[calc(100%-2rem)] sm:max-w-[1400px] sm:rounded-3xl">
          <DialogTitle className="sr-only">
            {activeMedia?.title ?? 'نمایش فایل'}
          </DialogTitle>

          {activeMedia && currentIndex !== null && (
            <div className="relative flex size-full flex-col overflow-hidden select-none">
              <PhotoViewerTopBar
                currentIndex={displayIndex}
                totalItems={displayTotal}
                isVideo={isVideo}
                canEdit={!admin && activeMedia.canEdit}
                canDelete={
                  admin
                    ? canModerate && activeMedia.canDelete
                    : activeMedia.canDelete
                }
                canSetAsCover={canSetAsCover}
                isRotating={updateMedia.isPending}
                onDownload={() => onDownloadMedia(activeMedia)}
                onRotate={() => void handleRotate()}
                onRequestEdit={() => setEditMediaOpen(true)}
                onSetAsCover={() => void handleSetAsCover()}
                onRequestDelete={() => setConfirmDeleteOpen(true)}
                onClose={() => handleClose(false)}
              />

              <div
                ref={stageRef}
                style={{
                  viewTransitionName: isVideo ? 'none' : 'dorato-photo',
                }}
                className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden"
              >
                {!isVideo && resolvedMediaSrc && (
                  <img
                    src={resolvedMediaSrc}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 hidden size-full scale-110 object-cover opacity-20 blur-2xl sm:block"
                  />
                )}

                {isLoadingMediaFallback && !resolvedMediaSrc ? (
                  <div className="relative z-1 flex flex-col items-center gap-2 text-white/80">
                    <Spinner className="size-8" />
                    <span className="text-caption">در حال دریافت فایل...</span>
                  </div>
                ) : isVideo ? (
                  resolvedMediaSrc ? (
                    <video
                      key={`${activeMedia.id}-${resolvedMediaSrc}`}
                      src={resolvedMediaSrc}
                      poster={resolvedPosterSrc ?? undefined}
                      onError={handleMediaSrcError}
                      controls
                      playsInline
                      preload="metadata"
                      style={{
                        transform:
                          rotation === 0 ? undefined : `rotate(${rotation}deg)`,
                        width:
                          isQuarterTurn && stageSize.height > 0
                            ? `${stageSize.height}px`
                            : '100%',
                        height:
                          isQuarterTurn && stageSize.width > 0
                            ? `${stageSize.width}px`
                            : '100%',
                      }}
                      className="relative z-1 max-h-full max-w-full object-contain transition-transform duration-200 motion-reduce:transition-none"
                    >
                      <track kind="captions" />
                    </video>
                  ) : null
                ) : resolvedMediaSrc ? (
                  <>
                    <img
                      src={resolvedMediaSrc}
                      alt={activeMedia.title}
                      onError={handleMediaSrcError}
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
                      className="relative z-1 object-contain transition-transform duration-200 motion-reduce:transition-none"
                    />
                    <button
                      type="button"
                      aria-label="نمایش یا مخفی‌کردن جزئیات"
                      onClick={() => setMobileOverlayVisible((prev) => !prev)}
                      className="absolute inset-0 z-1 cursor-pointer bg-transparent sm:hidden"
                    />
                  </>
                ) : null}

                {detailsExpanded ? (
                  <PhotoViewerExpandedOverlay
                    media={activeMedia}
                    onCollapse={() => setDetailsExpanded(false)}
                  />
                ) : (
                  <PhotoViewerCollapsedOverlay
                    media={activeMedia}
                    mobileOverlayVisible={mobileOverlayVisible}
                    onExpand={() => setDetailsExpanded(true)}
                  />
                )}

                {canGoPrev && (
                  <button
                    type="button"
                    aria-label="فایل قبلی"
                    onClick={goPrev}
                    className={cn(
                      'absolute start-3 top-1/2 z-20 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-[10px] bg-neutral-80/60 text-white backdrop-blur-xs transition-colors hover:bg-neutral-80/85 sm:start-5 sm:size-10.5 sm:rounded-xl',
                      DARK_ICON_FOCUS_CLASS,
                    )}
                  >
                    <ChevronRight className="size-5" />
                  </button>
                )}

                {canGoNext && (
                  <button
                    type="button"
                    aria-label="فایل بعدی"
                    onClick={goNext}
                    className={cn(
                      'absolute end-3 top-1/2 z-20 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-[10px] bg-neutral-80/60 text-white backdrop-blur-xs transition-colors hover:bg-neutral-80/85 sm:end-5 sm:size-10.5 sm:rounded-xl',
                      DARK_ICON_FOCUS_CLASS,
                    )}
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                )}
              </div>

              <PhotoViewerMobileFooter
                media={activeMedia}
                visible={mobileOverlayVisible}
                detailsExpanded={detailsExpanded}
                onToggleDetails={() => setDetailsExpanded((prev) => !prev)}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

      <EditMediaDialog
        groupId={groupId}
        albumId={album.id}
        media={activeMedia}
        open={editMediaOpen}
        onOpenChange={setEditMediaOpen}
      />

      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title={isVideo ? 'حذف ویدیو' : 'حذف عکس'}
        description="آیا از حذف این فایل مطمئن هستید؟ این عملیات قابل بازگشت نیست."
        confirmLabel={isVideo ? 'حذف ویدیو' : 'حذف عکس'}
        loadingText="در حال حذف..."
        isLoading={isDeleting}
        tone="danger"
        onConfirm={() => void handleConfirmDelete()}
      />
    </>
  );
}

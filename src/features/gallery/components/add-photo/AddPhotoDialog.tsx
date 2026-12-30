import { useRef, useState } from 'react';
import { CheckCircle2, Image as ImageIcon, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { usePhotoDrafts } from '@/features/gallery/hooks/use-photo-drafts';
import {
  ACCEPTED_IMAGE_TYPES,
  ACCEPTED_VIDEO_TYPES,
} from '@/features/gallery/schemas';
import { formatNumber } from '@/utils/format';
import { PhotoDraftEditor } from './PhotoDraftEditor';
import { PhotoDraftsRail } from './PhotoDraftsRail';
import { PhotoUploadDropzone } from './PhotoUploadDropzone';

interface AddPhotoDialogProps {
  groupId: string;
  albumId: string;
  albumTitle: string;
  availableBytes?: number;
  maxImageBytes?: number;
  maxVideoBytes?: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const FILE_INPUT_ACCEPT = [
  ...ACCEPTED_IMAGE_TYPES,
  ...ACCEPTED_VIDEO_TYPES,
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.mp4',
].join(',');

export function AddPhotoDialog({
  groupId,
  albumId,
  albumTitle,
  availableBytes,
  maxImageBytes,
  maxVideoBytes,
  open,
  onOpenChange,
}: AddPhotoDialogProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const {
    drafts,
    activeDraft,
    activeDraftId,
    isPublishing,
    publishedCount,
    remainingDraftsCount,
    setActiveDraftId,
    addFilesAsDrafts,
    updateActiveDraft,
    removeDraft,
    publishActiveDraft,
    publishAllDrafts,
    resetDrafts,
  } = usePhotoDrafts({
    groupId,
    albumId,
    availableBytes,
    maxImageBytes,
    maxVideoBytes,
  });

  const hasDrafts = drafts.length > 0;
  const allPublished = hasDrafts && remainingDraftsCount === 0;

  const handleClose = (nextOpen: boolean) => {
    if (isPublishing) return;
    if (!nextOpen) {
      resetDrafts();
      setIsDragging(false);
    }
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="h-[min(90dvh,560px)] max-w-4xl border border-border">
        <input
          ref={fileInputRef}
          type="file"
          accept={FILE_INPUT_ACCEPT}
          multiple
          disabled={isPublishing}
          className="sr-only"
          onChange={(event) => {
            addFilesAsDrafts(event.target.files);
            event.target.value = '';
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(',')}
          capture="environment"
          disabled={isPublishing}
          className="sr-only"
          onChange={(event) => {
            addFilesAsDrafts(event.target.files);
            event.target.value = '';
          }}
        />

        <header className="flex items-center justify-between gap-3 border-b border-secondary-70/25 bg-secondary-10/70 px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary-70 text-white"
            >
              <ImageIcon className="size-5" />
            </span>
            <div className="flex min-w-0 flex-col">
              <div className="flex items-center gap-2">
                <DialogTitle className="truncate text-heading-mobile-4 text-secondary-80 sm:text-heading-5">
                  افزودن عکس و ویدیو
                </DialogTitle>
                <span className="hidden rounded-md bg-secondary-20/70 px-2 py-0.5 text-[11px] font-medium text-secondary-80 sm:inline-block">
                  <bdi>{albumTitle}</bdi>
                </span>
              </div>
              <DialogDescription className="truncate text-caption text-muted-foreground">
                {hasDrafts
                  ? `${formatNumber(publishedCount)} از ${formatNumber(drafts.length)} فایل منتشر شده`
                  : 'چند عکس یا ویدیو انتخاب کنید و عنوان هر کدام را مشخص کنید'}
              </DialogDescription>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            tone={null}
            size="icon-md"
            radius="md"
            aria-label="بستن"
            disabled={isPublishing}
            onClick={() => handleClose(false)}
            className="size-9 shrink-0 rounded-xl border-neutral-20 bg-white text-neutral-70 hover:bg-neutral-10 active:bg-neutral-20"
          >
            <X className="size-4.5" />
          </Button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <PhotoDraftsRail
            drafts={drafts}
            activeDraftId={activeDraftId}
            isPublishing={isPublishing}
            remainingDraftsCount={remainingDraftsCount}
            onAddMoreClick={() => fileInputRef.current?.click()}
            onSelectDraft={setActiveDraftId}
            onRemoveDraft={removeDraft}
            onPublishAll={() => void publishAllDrafts()}
          />

          {!hasDrafts ? (
            <PhotoUploadDropzone
              isDragging={isDragging}
              disabled={isPublishing}
              onDraggingChange={setIsDragging}
              onDropFiles={addFilesAsDrafts}
              onSelectClick={() => fileInputRef.current?.click()}
              onCameraClick={() => cameraInputRef.current?.click()}
            />
          ) : allPublished ? (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-6 py-8 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-secondary-10 text-secondary-70">
                <CheckCircle2 className="size-8" />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="text-heading-mobile-3 text-foreground sm:text-heading-5">
                  همه فایل‌ها منتشر شدند
                </h3>
                <p className="text-paragraph-sm text-muted-foreground">
                  {formatNumber(publishedCount)} فایل با موفقیت به آلبوم اضافه
                  شد.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  tone="secondary"
                  radius="md"
                  startIcon={<Plus className="size-4" />}
                  onClick={() => fileInputRef.current?.click()}
                >
                  افزودن فایل بیشتر
                </Button>
                <Button
                  type="button"
                  tone="secondary"
                  radius="md"
                  onClick={() => handleClose(false)}
                  className="bg-secondary-70 text-neutral-10 hover:bg-secondary-80"
                >
                  بستن و مشاهده آلبوم
                </Button>
              </div>
            </div>
          ) : activeDraft ? (
            <PhotoDraftEditor
              draft={activeDraft}
              remainingDraftsCount={remainingDraftsCount}
              isPublishing={isPublishing}
              onUpdate={updateActiveDraft}
              onRemove={removeDraft}
              onPublish={() => void publishActiveDraft()}
            />
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

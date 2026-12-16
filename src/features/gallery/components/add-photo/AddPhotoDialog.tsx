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
import { ACCEPTED_IMAGE_TYPES } from '@/features/gallery/schemas';
import { formatNumber } from '@/utils/format';
import { PhotoDraftEditor } from './PhotoDraftEditor';
import { PhotoDraftsRail } from './PhotoDraftsRail';
import { PhotoUploadDropzone } from './PhotoUploadDropzone';

interface AddPhotoDialogProps {
  groupId: string;
  albumId: string;
  albumTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddPhotoDialog({
  groupId,
  albumId,
  albumTitle,
  open,
  onOpenChange,
}: AddPhotoDialogProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    resetDrafts,
  } = usePhotoDrafts({ groupId, albumId });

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
      <DialogContent className="h-[min(90dvh,540px)] max-w-4xl border border-border">
        <input
          ref={fileInputRef}
          type="file"
          accept={`${ACCEPTED_IMAGE_TYPES.join(',')},.jpg,.jpeg,.png`}
          multiple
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
                  افزودن عکس
                </DialogTitle>
                <span className="hidden rounded-md bg-secondary-20/70 px-2 py-0.5 text-[11px] font-medium text-secondary-80 sm:inline-block">
                  <bdi>{albumTitle}</bdi>
                </span>
              </div>
              <DialogDescription className="truncate text-caption text-muted-foreground">
                {hasDrafts
                  ? `${formatNumber(publishedCount)} از ${formatNumber(drafts.length)} عکس منتشر شده`
                  : 'چند عکس انتخاب کنید و هر کدام را جداگانه منتشر کنید'}
              </DialogDescription>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-md"
            radius="md"
            aria-label="بستن"
            disabled={isPublishing}
            onClick={() => handleClose(false)}
            className="size-9 shrink-0 rounded-xl border-border bg-card text-foreground"
          >
            <X className="size-4.5" />
          </Button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <PhotoDraftsRail
            drafts={drafts}
            activeDraftId={activeDraftId}
            isPublishing={isPublishing}
            onAddMoreClick={() => fileInputRef.current?.click()}
            onSelectDraft={setActiveDraftId}
            onRemoveDraft={removeDraft}
          />

          {!hasDrafts ? (
            <PhotoUploadDropzone
              isDragging={isDragging}
              disabled={isPublishing}
              onDraggingChange={setIsDragging}
              onDropFiles={addFilesAsDrafts}
              onSelectClick={() => fileInputRef.current?.click()}
            />
          ) : allPublished ? (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-6 py-8 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-secondary-10 text-secondary-70">
                <CheckCircle2 className="size-8" />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="text-heading-mobile-3 text-foreground sm:text-heading-4">
                  همهٔ عکس‌ها منتشر شدند
                </h3>
                <p className="text-paragraph-sm text-muted-foreground">
                  {formatNumber(publishedCount)} عکس با موفقیت به آلبوم «
                  {albumTitle}» اضافه شد.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <Button
                  type="button"
                  tone="secondary"
                  radius="md"
                  startIcon={<Plus className="size-4" />}
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-secondary-70 text-neutral-10 hover:bg-secondary-80"
                >
                  افزودن عکس‌های بیشتر
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  tone="primary"
                  radius="md"
                  onClick={() => handleClose(false)}
                >
                  بستن
                </Button>
              </div>
            </div>
          ) : (
            activeDraft && (
              <PhotoDraftEditor
                draft={activeDraft}
                remainingDraftsCount={remainingDraftsCount}
                isPublishing={isPublishing}
                onUpdate={updateActiveDraft}
                onRemove={removeDraft}
                onPublish={() => void publishActiveDraft()}
              />
            )
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

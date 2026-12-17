import { Send, Trash2 } from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { TextField } from '@/components/custom/text-field';
import { TextareaField } from '@/components/custom/textarea-field';
import { formatFileSizeMb } from '@/features/gallery/format';
import {
  MAX_MEDIA_DESCRIPTION_LENGTH,
  MAX_MEDIA_TITLE_LENGTH,
} from '@/features/gallery/schemas';
import { formatNumber } from '@/utils/format';
import type { PhotoDraft } from './photo-draft-types';

interface PhotoDraftEditorProps {
  draft: PhotoDraft;
  remainingDraftsCount: number;
  isPublishing: boolean;
  onUpdate: (
    patch: Partial<
      Pick<
        PhotoDraft,
        'title' | 'description' | 'titleError' | 'descriptionError'
      >
    >,
  ) => void;
  onRemove: (draftId: string) => void;
  onPublish: () => void;
}

export function PhotoDraftEditor({
  draft,
  remainingDraftsCount,
  isPublishing,
  onUpdate,
  onRemove,
  onPublish,
}: PhotoDraftEditorProps) {
  const canPublish = draft.status === 'draft' && !isPublishing;
  const isVideo = draft.kind === 'VIDEO';
  const isBusy = draft.status === 'publishing';

  return (
    <form
      key={draft.id}
      onSubmit={(event) => {
        event.preventDefault();
        onPublish();
      }}
      noValidate
      className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4 sm:p-5"
    >
      <div className="grid flex-1 grid-cols-1 items-center gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="overflow-hidden rounded-2xl border border-border/85 bg-neutral-10/60">
          <div className="relative flex aspect-[4/3] w-full items-center justify-center bg-neutral-10/80">
            {isVideo ? (
              <video
                src={draft.previewUrl}
                controls
                playsInline
                preload="metadata"
                className="size-full object-contain"
              >
                <track kind="captions" />
              </video>
            ) : (
              <img
                src={draft.previewUrl}
                alt={draft.title || draft.file.name}
                className="size-full object-contain"
              />
            )}
            <button
              type="button"
              disabled={isPublishing}
              aria-label="حذف این پیش‌نویس"
              onClick={() => onRemove(draft.id)}
              className="absolute end-2.5 top-2.5 grid size-8 cursor-pointer place-items-center rounded-full border border-border/70 bg-card/95 text-danger-50 shadow-xs transition-colors hover:bg-danger-10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-border/70 bg-card px-3 py-2 text-[11px] text-muted-foreground">
            <span dir="ltr" className="min-w-0 truncate">
              {draft.file.name}
            </span>
            <span className="shrink-0 font-medium">
              {formatFileSizeMb(draft.file.size)}
            </span>
          </div>
          {isBusy && draft.uploadProgress !== undefined && (
            <div className="h-1 w-full bg-border/60">
              <div
                style={{ width: `${draft.uploadProgress}%` }}
                className="h-full bg-secondary-70 transition-all duration-150"
              />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <TextField
            label={isVideo ? 'عنوان ویدیو *' : 'عنوان عکس *'}
            fieldSize="lg"
            autoComplete="off"
            placeholder={
              isVideo ? 'مثلاً: لحظات سفر' : 'مثلاً: غروب کنار دریاچه'
            }
            maxLength={MAX_MEDIA_TITLE_LENGTH}
            disabled={isPublishing}
            value={draft.title}
            error={draft.titleError}
            onChange={(event) =>
              onUpdate({
                title: event.target.value,
                titleError: undefined,
              })
            }
          />

          <TextareaField
            label="توضیحات"
            fieldSize="lg"
            rows={4}
            dir="rtl"
            placeholder="توضیح کوتاهی بنویسید..."
            maxLength={MAX_MEDIA_DESCRIPTION_LENGTH}
            disabled={isPublishing}
            value={draft.description}
            error={draft.descriptionError}
            className="resize-none"
            onChange={(event) =>
              onUpdate({
                description: event.target.value,
                descriptionError: undefined,
              })
            }
          />

          <div className="flex items-center gap-2.5 pt-1">
            <LoadingButton
              type="submit"
              tone="secondary"
              size="lg"
              radius="md"
              isLoading={isPublishing}
              loadingText={
                isBusy && draft.uploadProgress !== undefined
                  ? `در حال آپلود (${formatNumber(draft.uploadProgress)}٪)...`
                  : 'در حال انتشار...'
              }
              disabled={!canPublish}
              endIcon={<Send className="size-4" />}
              className="flex-1 bg-secondary-70 text-neutral-10 hover:bg-secondary-80"
            >
              {remainingDraftsCount > 1
                ? `انتشار و بعدی (${formatNumber(remainingDraftsCount - 1)} باقی‌مانده)`
                : isVideo
                  ? 'انتشار ویدیو'
                  : 'انتشار عکس'}
            </LoadingButton>
          </div>
        </div>
      </div>
    </form>
  );
}

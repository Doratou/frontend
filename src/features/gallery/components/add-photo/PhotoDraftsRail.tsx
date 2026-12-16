import {
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Loader2,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { Button } from '@/components/ui/button';
import { formatFileSizeMb } from '@/features/gallery/format';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import type { PhotoDraft } from './photo-draft-types';

interface PhotoDraftsRailProps {
  drafts: PhotoDraft[];
  activeDraftId: string | null;
  isPublishing: boolean;
  remainingDraftsCount: number;
  onAddMoreClick: () => void;
  onSelectDraft: (draftId: string) => void;
  onRemoveDraft: (draftId: string) => void;
  onPublishAll: () => void;
}

export function PhotoDraftsRail({
  drafts,
  activeDraftId,
  isPublishing,
  remainingDraftsCount,
  onAddMoreClick,
  onSelectDraft,
  onRemoveDraft,
  onPublishAll,
}: PhotoDraftsRailProps) {
  return (
    <aside className="flex shrink-0 flex-col border-b border-border bg-muted/20 lg:w-64 lg:border-e lg:border-b-0">
      <div className="flex items-center justify-between gap-2 border-b border-border/70 px-3.5 py-2.5">
        <span className="text-caption font-bold text-foreground">
          پیش‌نویس‌ها ({formatNumber(drafts.length)})
        </span>
        <Button
          type="button"
          variant="outline"
          tone="secondary"
          size="md"
          radius="md"
          disabled={isPublishing}
          startIcon={<Plus className="size-3.5" />}
          onClick={onAddMoreClick}
          className="h-7.5 px-2.5 text-caption"
        >
          افزودن
        </Button>
      </div>

      {drafts.length === 0 ? (
        <div className="hidden flex-1 flex-col items-center justify-center gap-2 p-5 text-center lg:flex">
          <span className="grid size-10 place-items-center rounded-xl bg-secondary-10 text-secondary-70">
            <ImageIcon className="size-5" />
          </span>
          <p className="text-caption text-muted-foreground">
            پس از انتخاب فایل‌ها، لیست پیش‌نویس‌ها اینجا قرار می‌گیرد.
          </p>
        </div>
      ) : (
        <>
          <ul className="flex gap-2 overflow-x-auto p-2.5 lg:flex-1 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto">
            {drafts.map((draft) => {
              const isActive = draft.id === activeDraftId;
              const isDone = draft.status === 'published';
              const isBusy = draft.status === 'publishing';

              return (
                <li key={draft.id} className="shrink-0">
                  <div
                    className={cn(
                      'group flex items-center gap-2 rounded-xl border p-1.5 transition-colors',
                      isActive
                        ? 'border-secondary-60 bg-secondary-10/75'
                        : isDone
                          ? 'border-border/60 bg-card/60 opacity-80'
                          : 'border-border/75 bg-card hover:border-secondary-40',
                    )}
                  >
                    <button
                      type="button"
                      disabled={isDone || isPublishing}
                      onClick={() => onSelectDraft(draft.id)}
                      className={cn(
                        'flex min-w-0 flex-1 items-center gap-2.5 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70',
                        !isDone && !isPublishing && 'cursor-pointer',
                      )}
                    >
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {draft.kind === 'VIDEO' ? (
                          <div className="grid size-full place-items-center bg-secondary-10 text-secondary-80">
                            <Film className="size-5" />
                          </div>
                        ) : (
                          <img
                            src={draft.previewUrl}
                            alt={draft.title || draft.file.name}
                            className="size-full object-cover"
                          />
                        )}
                        {isDone && (
                          <span className="absolute inset-0 grid place-items-center bg-secondary-80/60 text-white">
                            <CheckCircle2 className="size-5" />
                          </span>
                        )}
                        {isBusy && (
                          <span className="absolute inset-0 grid place-items-center bg-neutral-80/55 text-white">
                            <Loader2 className="size-4.5 animate-spin" />
                          </span>
                        )}
                      </div>

                      <div className="hidden min-w-0 flex-1 flex-col gap-0.5 lg:flex">
                        <span className="truncate text-caption font-bold text-foreground">
                          <bdi>{draft.title || draft.file.name}</bdi>
                        </span>
                        <span
                          className={cn(
                            'text-[11px]',
                            isDone
                              ? 'font-medium text-secondary-70'
                              : isBusy
                                ? 'text-secondary-60'
                                : 'text-muted-foreground',
                          )}
                        >
                          {isDone
                            ? 'منتشر شد'
                            : isBusy
                              ? draft.uploadProgress !== undefined
                                ? `در حال آپلود (${formatNumber(draft.uploadProgress)}٪)`
                                : 'در حال انتشار...'
                              : formatFileSizeMb(draft.file.size)}
                        </span>
                      </div>
                    </button>

                    {!isDone && (
                      <button
                        type="button"
                        disabled={isPublishing}
                        aria-label={`حذف ${draft.title || draft.file.name}`}
                        onClick={() => onRemoveDraft(draft.id)}
                        className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-danger-10 hover:text-danger-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {remainingDraftsCount > 1 && (
            <div className="border-t border-border/70 p-2.5">
              <LoadingButton
                type="button"
                variant="outline"
                tone="secondary"
                size="md"
                radius="md"
                isLoading={isPublishing}
                loadingText="در حال انتشار..."
                startIcon={<Send className="size-3.5" />}
                onClick={onPublishAll}
                className="w-full"
              >
                انتشار همه ({formatNumber(remainingDraftsCount)} مورد)
              </LoadingButton>
            </div>
          )}
        </>
      )}
    </aside>
  );
}

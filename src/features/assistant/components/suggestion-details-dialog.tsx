import { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckSquare,
  Loader2,
  Plus,
  User,
  Users,
  X,
} from 'lucide-react';
import { ErrorState } from '@/components/custom/error-state';
import { LoadingButton } from '@/components/custom/loading-button';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { extractApiErrorCode, getApiErrorMessage } from '@/lib/api/error';
import { cn } from '@/lib/utils';
import { toPersianDigits } from '@/utils/format';
import { formatSuggestionErrorMessage } from '../format';
import {
  isSuggestionInProgress,
  useAddChecklistItems,
} from '../hooks/use-trip-suggestions';
import type {
  ChecklistItemScope,
  SuggestedItem,
  TripSuggestion,
} from '../types';
import {
  formatJalaliCreatedAtWithTime,
  formatJalaliShortRange,
} from '../utils';

interface SuggestionDetailsDialogProps {
  groupId: string;
  suggestion: TripSuggestion | null;
  isLoading?: boolean;
  isError?: boolean;
  error?: unknown;
  onRetry?: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type ScopeFilter = 'ALL' | ChecklistItemScope;

function priorityRank(priority: string): number {
  const normalized = priority.trim();
  if (normalized === 'ضروری') return 0;
  if (normalized === 'پیشنهادی') return 1;
  if (normalized === 'اختیاری') return 2;
  return 3;
}

function priorityBadgeClass(priority: string): string {
  if (priority === 'ضروری') {
    return 'border-danger-30/70 bg-danger-10 text-danger-50';
  }
  if (priority === 'پیشنهادی') {
    return 'border-warning-30/70 bg-warning-10 text-warning-60';
  }
  return 'border-neutral-30 bg-neutral-10 text-neutral-60';
}

function getItemScope(item: SuggestedItem): ChecklistItemScope {
  return item.scope ?? 'GROUP';
}

export function SuggestionDetailsDialog({
  groupId,
  suggestion,
  isLoading = false,
  isError = false,
  error,
  onRetry,
  open,
  onOpenChange,
}: SuggestionDetailsDialogProps) {
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('ALL');
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  const addMutation = useAddChecklistItems(groupId);

  if (!open && !suggestion) return null;

  const items = suggestion?.items ?? [];
  const indexedItems = items
    .map((item, idx) => ({
      item,
      idx,
      scope: getItemScope(item),
    }))
    .sort(
      (a, b) =>
        priorityRank(a.item.priority) - priorityRank(b.item.priority) ||
        a.idx - b.idx,
    );

  const groupItems = indexedItems.filter((entry) => entry.scope === 'GROUP');
  const personalItems = indexedItems.filter(
    (entry) => entry.scope === 'PERSONAL',
  );

  const visibleGroupItems =
    scopeFilter === 'ALL' || scopeFilter === 'GROUP' ? groupItems : [];
  const visiblePersonalItems =
    scopeFilter === 'ALL' || scopeFilter === 'PERSONAL' ? personalItems : [];

  const allSelected =
    items.length > 0 && selectedIndices.length === items.length;

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIndices([]);
    } else {
      setSelectedIndices(items.map((_, idx) => idx));
    }
  };

  const toggleItem = (idx: number) => {
    setSelectedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
    );
  };

  const handleAddSelected = () => {
    if (!suggestion) return;
    const selectedItems = selectedIndices
      .map((idx) => suggestion.items[idx])
      .filter((item): item is SuggestedItem => Boolean(item?.name))
      .map((item) => ({
        title: item.name,
        type: getItemScope(item),
      }));
    if (selectedItems.length === 0) return;

    addMutation.mutate(selectedItems, {
      onSuccess: () => {
        toast.success(
          `${toPersianDigits(selectedItems.length)} مورد به چک‌لیست اکیپ اضافه شد.`,
        );
        onOpenChange(false);
      },
      onError: (err) => {
        const code = extractApiErrorCode(err);
        const codeMessage =
          code === 'CHECKLIST_GROUP_INACTIVE'
            ? 'اکیپ غیرفعال است و چک‌لیست قابل تغییر نیست.'
            : code === 'CHECKLIST_FORBIDDEN'
              ? 'فقط اعضای فعال اکیپ به چک‌لیست دسترسی دارند.'
              : null;
        toast.error(
          codeMessage ??
            getApiErrorMessage(err, {
              fallback: 'افزودن آیتم‌ها به چک‌لیست ناموفق بود.',
            }),
        );
      },
    });
  };

  const rangeLabel = suggestion
    ? formatJalaliShortRange(suggestion.startDate, suggestion.endDate)
    : '';

  const renderItemRow = (entry: {
    item: SuggestedItem;
    idx: number;
    scope: ChecklistItemScope;
  }) => {
    const { item, idx, scope } = entry;
    const isChecked = selectedIndices.includes(idx);
    const isPersonal = scope === 'PERSONAL';

    return (
      <li key={`${item.name}-${idx}`}>
        <button
          type="button"
          onClick={() => toggleItem(idx)}
          className={cn(
            'flex w-full items-center justify-between gap-2.5 rounded-xl border border-r-3 px-3 py-2 text-right transition-colors',
            isPersonal ? 'border-r-primary-50' : 'border-r-secondary-60',
            isChecked
              ? isPersonal
                ? 'border-primary-40/60 bg-primary-10/55'
                : 'border-secondary-60/60 bg-secondary-10/50'
              : 'border-neutral-20 bg-white hover:border-neutral-30',
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={cn(
                'grid size-4.5 shrink-0 place-items-center rounded-md border transition-colors',
                isChecked
                  ? isPersonal
                    ? 'border-primary-60 bg-primary-60 text-white'
                    : 'border-secondary-70 bg-secondary-70 text-white'
                  : 'border-neutral-30 bg-white',
              )}
            >
              {isChecked && <Check className="size-3" />}
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-caption font-bold text-foreground sm:text-paragraph-sm">
                {item.name}
              </span>
              {item.reason && (
                <span className="line-clamp-1 text-label-md text-neutral-50 sm:line-clamp-none sm:text-caption">
                  {item.reason}
                </span>
              )}
            </div>
          </div>

          <span
            className={cn(
              'shrink-0 rounded-full border px-2 py-0.5 text-label-md font-medium',
              priorityBadgeClass(item.priority),
            )}
          >
            {item.priority}
          </span>
        </button>
      </li>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] max-w-2xl flex-col overflow-hidden p-0">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-secondary-20/70 bg-secondary-10/75 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3 text-right">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-secondary-70 text-white sm:size-10"
            >
              <CheckSquare className="size-4.5 sm:size-5" />
            </span>
            <div className="flex min-w-0 flex-col">
              <DialogTitle className="text-paragraph-md font-bold text-secondary-80 sm:text-heading-6">
                جزئیات پیشنهاد سفر
              </DialogTitle>
              {suggestion && (
                <p className="truncate text-label-md text-neutral-50 sm:text-caption">
                  {suggestion.cityName} · {rangeLabel}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            aria-label="بستن"
            onClick={() => onOpenChange(false)}
            className="grid size-9 shrink-0 place-items-center rounded-xl border border-primary-20 bg-white text-primary-70 transition-colors hover:bg-primary-10 sm:size-10"
          >
            <X className="size-4" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-3 p-4 sm:gap-3.5 sm:p-6">
          {/* Compact 4 Summary Pills */}
          {suggestion && (
            <div className="grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-xl border border-secondary-20/70 bg-secondary-10/55 px-2.5 py-1.5 text-center">
                <div className="text-label-sm text-neutral-50 sm:text-label-md">
                  مقصد
                </div>
                <div className="truncate text-caption font-bold text-foreground">
                  {suggestion.cityName}
                </div>
              </div>
              <div className="rounded-xl border border-secondary-20/70 bg-secondary-10/55 px-2.5 py-1.5 text-center">
                <div className="text-label-sm text-neutral-50 sm:text-label-md">
                  بازه‌ی سفر
                </div>
                <div className="truncate text-caption font-bold text-foreground">
                  {rangeLabel}
                </div>
              </div>
              <div className="rounded-xl border border-secondary-20/70 bg-secondary-10/55 px-2.5 py-1.5 text-center">
                <div className="text-label-sm text-neutral-50 sm:text-label-md">
                  تعداد نفرات
                </div>
                <div className="text-caption font-bold text-foreground">
                  {toPersianDigits(suggestion.peopleCount)} نفر
                </div>
              </div>
              <div className="rounded-xl border border-secondary-20/70 bg-secondary-10/55 px-2.5 py-1.5 text-center">
                <div className="text-label-sm text-neutral-50 sm:text-label-md">
                  ایجاد شده
                </div>
                <div className="truncate text-caption font-bold text-foreground">
                  {formatJalaliCreatedAtWithTime(suggestion.createdAt)}
                </div>
              </div>
            </div>
          )}

          {/* Body: Loading / Error / Status / Items */}
          {isLoading && items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 py-12 text-secondary-70">
              <Loader2 className="size-6 animate-spin" />
              <span className="text-caption">
                در حال دریافت جزئیات پیشنهاد...
              </span>
            </div>
          ) : isError && items.length === 0 ? (
            <ErrorState
              error={error}
              title="خطا در دریافت جزئیات پیشنهاد"
              onRetry={onRetry}
            />
          ) : suggestion?.status === 'FAILED' ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-danger-30/70 bg-danger-10/70 px-4 py-3 text-caption text-danger-50">
              <AlertCircle className="mt-0.5 size-4.5 shrink-0" />
              <span>
                {formatSuggestionErrorMessage(suggestion.errorMessage)}
              </span>
            </div>
          ) : suggestion && isSuggestionInProgress(suggestion.status) ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 py-12 text-secondary-70">
              <Loader2 className="size-6 animate-spin" />
              <span className="text-caption font-medium">
                {suggestion.status === 'PROCESSING'
                  ? 'همیار در حال آماده‌سازی این پیشنهاد است...'
                  : 'این درخواست در صف پردازش قرار دارد...'}
              </span>
            </div>
          ) : (
            <>
              {suggestion?.summary ? (
                <div className="shrink-0 rounded-xl border border-primary-20/60 bg-primary-10/60 px-3 py-2">
                  <p className="line-clamp-2 text-caption leading-relaxed text-foreground sm:line-clamp-none">
                    <span className="ml-1.5 font-bold text-primary-60">
                      خلاصه:
                    </span>
                    {suggestion.summary}
                  </p>
                </div>
              ) : null}

              {/* Selection Controls + Scope Segmented Filter */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
                <div
                  role="tablist"
                  aria-label="فیلتر نوع آیتم‌ها"
                  className="inline-flex items-center gap-1 rounded-xl border border-neutral-20 bg-neutral-10 p-0.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={scopeFilter === 'ALL'}
                    onClick={() => setScopeFilter('ALL')}
                    className={cn(
                      'rounded-lg px-2.5 py-1 text-label-md font-medium transition-colors',
                      scopeFilter === 'ALL'
                        ? 'bg-secondary-70 text-white'
                        : 'text-neutral-60 hover:text-foreground',
                    )}
                  >
                    همه ({toPersianDigits(indexedItems.length)})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={scopeFilter === 'GROUP'}
                    onClick={() => setScopeFilter('GROUP')}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-label-md font-medium transition-colors',
                      scopeFilter === 'GROUP'
                        ? 'bg-secondary-70 text-white'
                        : 'text-neutral-60 hover:text-foreground',
                    )}
                  >
                    <Users className="size-3" />
                    گروهی ({toPersianDigits(groupItems.length)})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={scopeFilter === 'PERSONAL'}
                    onClick={() => setScopeFilter('PERSONAL')}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-label-md font-medium transition-colors',
                      scopeFilter === 'PERSONAL'
                        ? 'bg-primary-60 text-white'
                        : 'text-neutral-60 hover:text-foreground',
                    )}
                  >
                    <User className="size-3" />
                    شخصی ({toPersianDigits(personalItems.length)})
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={toggleAll}
                    className="inline-flex items-center gap-1.5 text-caption font-medium text-neutral-60 transition-colors hover:text-foreground"
                  >
                    <span
                      className={cn(
                        'grid size-4 place-items-center rounded border transition-colors',
                        allSelected
                          ? 'border-secondary-70 bg-secondary-70 text-white'
                          : 'border-neutral-30 bg-white',
                      )}
                    >
                      {allSelected && <Check className="size-3" />}
                    </span>
                    انتخاب همه ({toPersianDigits(items.length)})
                  </button>
                  <span className="rounded-full border border-secondary-20 bg-secondary-10 px-2 py-0.5 text-label-md font-medium text-secondary-70">
                    {toPersianDigits(selectedIndices.length)} انتخاب
                  </span>
                </div>
              </div>

              {/* Full-Height Scrollable Categorized Items List */}
              <div className="flex min-h-48 flex-1 flex-col gap-3 overflow-y-auto pe-1">
                {visibleGroupItems.length > 0 && (
                  <section
                    aria-label="وسایل گروهی"
                    className="flex flex-col gap-1.5"
                  >
                    <div className="flex items-center gap-2 py-0.5">
                      <span className="inline-flex items-center gap-1.5 text-caption font-bold text-secondary-70">
                        <Users className="size-3.5" />
                        وسایل گروهی
                      </span>
                      <span className="text-label-sm text-neutral-50">
                        (یک نفر برای اکیپ)
                      </span>
                      <div className="h-px flex-1 bg-secondary-20/70" />
                    </div>

                    <ul className="flex flex-col gap-1.5">
                      {visibleGroupItems.map(renderItemRow)}
                    </ul>
                  </section>
                )}

                {visiblePersonalItems.length > 0 && (
                  <section
                    aria-label="وسایل شخصی"
                    className="flex flex-col gap-1.5"
                  >
                    <div className="flex items-center gap-2 py-0.5">
                      <span className="inline-flex items-center gap-1.5 text-caption font-bold text-primary-60">
                        <User className="size-3.5" />
                        وسایل شخصی
                      </span>
                      <span className="text-label-sm text-neutral-50">
                        (یادآوری فردی)
                      </span>
                      <div className="h-px flex-1 bg-primary-20/70" />
                    </div>

                    <ul className="flex flex-col gap-1.5">
                      {visiblePersonalItems.map(renderItemRow)}
                    </ul>
                  </section>
                )}
              </div>
            </>
          )}

          {/* Footer Actions */}
          <div className="flex shrink-0 items-center justify-between gap-2.5 pt-1">
            {suggestion?.status === 'COMPLETED' && (
              <LoadingButton
                type="button"
                tone="secondary"
                size="md"
                radius="lg"
                isLoading={addMutation.isPending}
                loadingText="در حال افزودن..."
                disabled={selectedIndices.length === 0}
                onClick={handleAddSelected}
                endIcon={<Plus />}
                className="flex-1 bg-secondary-70 text-button-sm text-white hover:bg-secondary-80 [&_svg]:size-4"
              >
                افزودن {toPersianDigits(selectedIndices.length)} مورد به چک‌لیست
              </LoadingButton>
            )}

            <Button
              type="button"
              variant="outline"
              tone="secondary"
              size="md"
              radius="lg"
              onClick={() => onOpenChange(false)}
              className={cn(
                'px-4 text-button-sm',
                suggestion?.status !== 'COMPLETED' && 'flex-1',
              )}
            >
              {suggestion?.status === 'COMPLETED' ? 'انصراف' : 'بستن'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

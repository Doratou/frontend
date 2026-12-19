import {
  Calendar,
  Clock,
  Crown,
  ListOrdered,
  LoaderPinwheel,
  Scale,
  Trophy,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { formatPersianClock, formatPersianLongDate } from '@/lib/persian-date';
import { formatChance } from '@/features/lottery/format';
import { formatNumber } from '@/utils/format';
import { useBottomSheetDrag } from '@/hooks/use-bottom-sheet-drag';
import { OptionAvatar } from '@/features/lottery/components/option-avatar';
import type { Lottery, LotteryHistoryEntry } from '@/features/lottery/types';
import { getOptionChance } from '@/features/lottery/utils';

interface LotteryDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // The history row: everything above the option list is known from it.
  entry: LotteryHistoryEntry | null;
  // The full lottery with its candidates; loaded when the dialog opens.
  lottery: Lottery | null;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

function InfoTile({
  icon: Icon,
  iconClassName,
  label,
  value,
}: {
  icon: LucideIcon;
  iconClassName?: string;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-neutral-10 bg-neutral-10/40 px-1.5 py-2 text-center">
      <Icon
        className={cn('size-3.5 shrink-0 text-neutral-60', iconClassName)}
        aria-hidden="true"
      />
      <span className="text-[10px] whitespace-nowrap text-neutral-60">
        {label}
      </span>
      <span className="truncate text-[11px] font-bold text-neutral-80 tabular-nums sm:text-xs">
        {value}
      </span>
    </div>
  );
}

export function LotteryDetailsDialog({
  open,
  onOpenChange,
  entry,
  lottery,
  isLoading,
  isError,
  onRetry,
}: LotteryDetailsDialogProps) {
  const winnerId = lottery?.result?.optionId ?? null;
  const { popupRef, backdropRef, headerRef, dragHandlers } = useBottomSheetDrag(
    {
      open,
      onClose: () => onOpenChange(false),
    },
  );

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        ref={popupRef}
        backdropRef={backdropRef}
        className="top-auto right-0 bottom-0 left-0 flex max-h-[92dvh] w-full max-w-none translate-x-0 translate-y-0 flex-col overflow-hidden rounded-t-3xl rounded-b-none bg-white data-ending-style:translate-y-full data-ending-style:scale-100 data-ending-style:opacity-100 data-starting-style:translate-y-full data-starting-style:scale-100 data-starting-style:opacity-100 md:top-1/2 md:right-auto md:bottom-auto md:left-1/2 md:max-h-[calc(100dvh-2rem)] md:w-[calc(100%-2rem)] md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl md:data-ending-style:-translate-y-1/2 md:data-ending-style:scale-95 md:data-ending-style:opacity-0 md:data-starting-style:-translate-y-1/2 md:data-starting-style:scale-95 md:data-starting-style:opacity-0"
      >
        <div
          ref={headerRef}
          {...dragHandlers}
          className="cursor-grab touch-none select-none active:cursor-grabbing"
        >
          <div
            aria-hidden="true"
            className="mx-auto mt-2.5 mb-0.5 h-1.5 w-10 shrink-0 rounded-full bg-neutral-30 md:hidden"
          />
          <header className="flex shrink-0 items-start justify-between gap-3 border-b border-neutral-20 bg-white px-4 py-3 md:px-5 md:py-3.5">
            <div className="flex min-w-0 items-start gap-2.5 md:gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 grid size-9 shrink-0 place-items-center text-secondary-70 md:size-10"
              >
                <LoaderPinwheel className="size-5" />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <DialogTitle className="text-sm font-bold text-neutral-80 md:text-heading-5">
                  جزئیات قرعه‌کشی
                </DialogTitle>
                {entry?.title && (
                  <DialogDescription className="text-xs leading-relaxed break-words text-neutral-60">
                    موضوع: {entry.title}
                  </DialogDescription>
                )}
              </div>
            </div>
            <button
              type="button"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => handleOpenChange(false)}
              aria-label="بستن"
              className="relative z-10 flex size-10 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-neutral-20 bg-white text-neutral-60 transition-colors after:absolute after:-inset-2 after:content-[''] hover:bg-neutral-10 focus-visible:outline-2 focus-visible:outline-secondary-60"
            >
              <X className="size-5" />
            </button>
          </header>
        </div>

        {entry && (
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-5 md:py-4">
            {/* Status Pill */}
            <div className="flex justify-center">
              <span className="inline-flex items-center rounded-full bg-neutral-10 px-3 py-1 text-[11px] font-medium text-neutral-60">
                قرعه‌کشی انجام شد • پایان‌یافته
              </span>
            </div>

            {/* 4-Column Compact Metadata Strip */}
            <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-neutral-20/80 bg-white p-2">
              <InfoTile
                icon={Scale}
                iconClassName="text-primary-60"
                label="نوع قرعه‌کشی"
                value={entry.mode === 'weighted' ? 'وزن‌دار' : 'شانس برابر'}
              />
              <InfoTile
                icon={ListOrdered}
                iconClassName="text-secondary-70"
                label="تعداد گزینه‌ها"
                value={formatNumber(entry.optionCount)}
              />
              <InfoTile
                icon={Calendar}
                label="تاریخ"
                value={formatPersianLongDate(entry.drawnAt)}
              />
              <InfoTile
                icon={Clock}
                label="ساعت"
                value={formatPersianClock(entry.drawnAt)}
              />
            </div>

            {/* Winner Hero Card */}
            <div className="relative mt-2 flex flex-col items-center rounded-2xl border border-accent-30 bg-accent-10/60 px-4 pt-6 pb-4 text-center">
              <span className="absolute -top-3 inline-flex items-center gap-1 rounded-full border border-accent-30 bg-accent-10 px-3 py-0.5 text-[11px] font-bold text-accent-80">
                <Trophy className="size-3 text-accent-60" aria-hidden="true" />
                گزینه‌ی انتخاب‌شده
              </span>

              <div className="relative mt-2 mb-2">
                <Crown
                  aria-hidden="true"
                  className="absolute -top-3.5 left-1/2 size-5 -translate-x-1/2 fill-accent-40 text-accent-50"
                />
                {entry.winner.member ? (
                  <OptionAvatar
                    member={entry.winner.member}
                    size="lg"
                    className="size-16 ring-2 ring-accent-30/60"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="grid size-16 place-items-center rounded-full bg-accent-40 text-white"
                  >
                    <Trophy className="size-7" />
                  </span>
                )}
              </div>

              <span className="text-neutral-90 text-base font-bold">
                {entry.winner.label}
              </span>
              <span className="mt-1.5 inline-flex items-center rounded-full bg-accent-20/60 px-3 py-0.5 text-xs font-bold text-accent-80 tabular-nums">
                {formatChance(entry.winnerChance)} شانس برد
              </span>

              <div className="mt-3 flex w-full items-center gap-2">
                <div
                  aria-hidden="true"
                  className="h-2 flex-1 overflow-hidden rounded-full bg-accent-20/50"
                >
                  <div
                    className="h-full rounded-full bg-accent-40 transition-all duration-300"
                    style={{ width: `${Math.min(100, entry.winnerChance)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* All Options List */}
            <section className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-neutral-80 md:text-heading-mobile-5">
                  همه‌ی گزینه‌ها و شانس‌شان
                </h3>
                <span className="rounded-full bg-neutral-10 px-2.5 py-0.5 text-[11px] font-medium text-neutral-60 tabular-nums">
                  {formatNumber(entry.optionCount)} گزینه
                </span>
              </div>

              {isLoading && (
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-12 rounded-2xl" />
                  <Skeleton className="h-12 rounded-2xl" />
                  <Skeleton className="h-12 rounded-2xl" />
                </div>
              )}

              {isError && !lottery && (
                <div
                  role="alert"
                  className="flex items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-paragraph-sm text-destructive"
                >
                  دریافت گزینه‌ها انجام نشد.
                  <Button variant="outline" onClick={onRetry}>
                    تلاش دوباره
                  </Button>
                </div>
              )}

              {lottery && (
                <ul className="flex flex-col gap-2">
                  {lottery.options.map((option) => {
                    const chance = getOptionChance(lottery, option);
                    const isWinner =
                      winnerId !== null
                        ? option.id === winnerId
                        : option.label === entry.winner.label;
                    return (
                      <li
                        key={option.id}
                        className={cn(
                          'flex items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 transition-colors',
                          isWinner
                            ? 'border-accent-40 bg-accent-10/60'
                            : 'border-neutral-20/80 bg-white',
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {option.member && (
                            <OptionAvatar
                              member={option.member}
                              size="sm"
                              className="size-9 shrink-0"
                            />
                          )}
                          <span
                            className={cn(
                              'truncate text-xs sm:text-sm',
                              isWinner
                                ? 'font-bold text-neutral-80'
                                : 'font-medium text-neutral-70',
                            )}
                          >
                            {option.label}
                          </span>
                        </div>
                        <span
                          className={cn(
                            'inline-flex shrink-0 items-center justify-center rounded-full px-3 py-1 text-xs font-bold tabular-nums',
                            isWinner
                              ? 'bg-accent-40 text-accent-80'
                              : 'bg-neutral-10 text-neutral-70',
                          )}
                        >
                          {formatChance(chance)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

import type { UIEvent } from 'react';
import {
  Award,
  Calendar,
  Clock,
  Crown,
  Dices,
  Plus,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPersianClock, formatPersianLongDate } from '@/lib/persian-date';
import { formatNumber } from '@/utils/format';
import { LotteryFrame } from '@/features/lottery/components/lottery-frame';
import { OptionAvatar } from '@/features/lottery/components/option-avatar';
import type {
  LotteryHistoryEntry,
  LotteryWinner,
} from '@/features/lottery/types';

interface LotteryHistoryProps {
  // Every loaded completed draw, newest first.
  entries: LotteryHistoryEntry[];
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
  onShowDetails: (lotteryId: string) => void;
  onCreateAgain: (lotteryId: string) => void;
  // The lottery whose copy is being prepared right now.
  creatingAgainId: string | null;
  // Creating is not possible at the moment (for example a lottery is waiting).
  createAgainDisabled: boolean;
  createAgainDisabledReason?: string;
}

const HEADERS = ['گزینه‌ی انتخاب‌شده', 'عنوان قرعه‌کشی', 'تاریخ', 'ساعت'];

// The next page is requested this close to the end of the scroll area.
const LOAD_MORE_THRESHOLD_PX = 160;

// Rounded "row" look: every cell draws its own borders, the first and last
// cells round the corners.
const CELL =
  'border-y bg-card px-3 py-2.5 text-paragraph-sm first:rounded-s-xl first:border-s last:rounded-e-xl last:border-e';

const META_CLASS = 'flex items-center gap-1.5 text-muted-foreground';

function Winner({ winner }: { winner: LotteryWinner }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      {winner.member && <OptionAvatar member={winner.member} size="xs" />}
      <span className="truncate text-heading-mobile-6">{winner.label}</span>
    </span>
  );
}

interface RowActionsProps {
  entry: LotteryHistoryEntry;
  onShowDetails: (lotteryId: string) => void;
  onCreateAgain: (lotteryId: string) => void;
  creatingAgainId: string | null;
  createAgainDisabled: boolean;
  createAgainDisabledReason?: string;
  // Buttons share the row equally (mobile card) instead of hugging their text.
  stretch?: boolean;
}

function RowActions({
  entry,
  onShowDetails,
  onCreateAgain,
  creatingAgainId,
  createAgainDisabled,
  createAgainDisabledReason,
  stretch = false,
}: RowActionsProps) {
  const isPreparing = creatingAgainId === entry.id;
  const isDisabled = createAgainDisabled || creatingAgainId !== null;
  const buttonClass = stretch ? 'w-full' : undefined;

  return (
    <div
      className={stretch ? 'grid grid-cols-2 gap-2' : 'flex justify-end gap-2'}
    >
      {stretch ? (
        <>
          <button
            type="button"
            disabled={isDisabled}
            title={createAgainDisabled ? createAgainDisabledReason : undefined}
            onClick={() => onCreateAgain(entry.id)}
            className="inline-flex h-9.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-secondary-60 bg-white px-3 text-[13px] font-bold text-secondary-70 transition-colors hover:bg-secondary-10/40 focus-visible:outline-2 focus-visible:outline-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="size-4 shrink-0" aria-hidden="true" />
            <span>{isPreparing ? 'در حال آماده‌سازی…' : 'تکرار قرعه‌کشی'}</span>
          </button>
          <button
            type="button"
            onClick={() => onShowDetails(entry.id)}
            className="text-neutral-95 inline-flex h-9.5 w-full cursor-pointer items-center justify-center rounded-lg bg-[#edf5f4] px-3 text-[13px] font-bold transition-colors hover:bg-[#e2efed] focus-visible:outline-2 focus-visible:outline-ring active:scale-97"
          >
            <span>مشاهده جزئیات</span>
          </button>
        </>
      ) : (
        <>
          <Button
            variant="outline"
            tone="secondary"
            radius="md"
            className={buttonClass}
            onClick={() => onShowDetails(entry.id)}
          >
            جزئیات
          </Button>
          <Button
            variant="outline"
            radius="md"
            className={buttonClass}
            disabled={isDisabled}
            title={createAgainDisabled ? createAgainDisabledReason : undefined}
            onClick={() => onCreateAgain(entry.id)}
            endIcon={<Plus className="size-4" />}
          >
            {isPreparing ? 'در حال آماده‌سازی…' : 'ساخت دوباره'}
          </Button>
        </>
      )}
    </div>
  );
}

export function LotteryHistory({
  entries,
  hasMore,
  isLoadingMore,
  onLoadMore,
  onShowDetails,
  onCreateAgain,
  creatingAgainId,
  createAgainDisabled,
  createAgainDisabledReason,
}: LotteryHistoryProps) {
  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const area = event.currentTarget;
    const remaining = area.scrollHeight - area.scrollTop - area.clientHeight;
    if (hasMore && !isLoadingMore && remaining < LOAD_MORE_THRESHOLD_PX) {
      onLoadMore();
    }
  };

  const actions = {
    onShowDetails,
    onCreateAgain,
    creatingAgainId,
    createAgainDisabled,
    createAgainDisabledReason,
  };

  return (
    // The frame is a size container, so the table/cards switch follows the width
    // it really gets (it changes with the sidebar), not the viewport.
    <LotteryFrame className="@container min-h-0 flex-1 gap-4">
      <h2 className="flex shrink-0 items-center gap-2 text-heading-6 text-primary-80">
        <span aria-hidden="true" className="size-2 rounded-full bg-accent-50" />
        تاریخچه‌ی قرعه‌کشی
      </h2>
      {entries.length === 0 ? (
        <p className="rounded-xl border border-dashed p-4 text-center text-paragraph-sm text-muted-foreground">
          هنوز قرعه‌ای انجام نشده است.
        </p>
      ) : (
        // A short history takes only the height it needs; a long one scrolls
        // inside the card and loads older draws when the end comes near.
        <div
          role="region"
          aria-label="فهرست قرعه‌کشی‌های انجام‌شده"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Scrollable region must be keyboard-focusable.
          tabIndex={0}
          onScroll={handleScroll}
          className="min-h-0 w-full min-w-0 flex-1 [scrollbar-width:thin] overflow-y-auto pe-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring @4xl:max-h-[32rem]"
        >
          {/* Four columns and two buttons need roughly 56rem; narrower cards
              use the card list. */}
          <table className="hidden w-full border-separate border-spacing-y-2 @4xl:table">
            <thead>
              <tr>
                {HEADERS.map((header) => (
                  <th
                    key={header}
                    scope="col"
                    className="sticky top-0 z-10 bg-card px-3 pb-1 text-start text-caption font-normal whitespace-nowrap text-muted-foreground"
                  >
                    {header}
                  </th>
                ))}
                <th
                  scope="col"
                  className="sticky top-0 z-10 w-px bg-card px-3 pb-1"
                >
                  <span className="sr-only">عملیات</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td className={CELL}>
                    <Winner winner={entry.winner} />
                  </td>
                  <td className={CELL}>{entry.title}</td>
                  <td className={`${CELL} whitespace-nowrap`}>
                    <span className={META_CLASS}>
                      <Calendar
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                      {formatPersianLongDate(entry.drawnAt)}
                    </span>
                  </td>
                  <td className={`${CELL} whitespace-nowrap`}>
                    <span className={META_CLASS}>
                      <Clock className="size-4 shrink-0" aria-hidden="true" />
                      {formatPersianClock(entry.drawnAt)}
                    </span>
                  </td>
                  <td className={`${CELL} w-px whitespace-nowrap`}>
                    <RowActions entry={entry} {...actions} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="grid w-full min-w-0 gap-3 @xl:grid-cols-2 @4xl:hidden">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="flex w-full min-w-0 flex-col gap-3 overflow-hidden rounded-2xl border border-neutral-20/80 bg-white p-3.5 shadow-2xs"
              >
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <Dices
                      className="size-4.5 shrink-0 text-secondary-70"
                      aria-hidden="true"
                    />
                    <span className="truncate text-sm font-bold text-primary-80">
                      {entry.title}
                    </span>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium whitespace-nowrap text-neutral-60 tabular-nums">
                    {formatPersianLongDate(entry.drawnAt)} • ساعت{' '}
                    {formatPersianClock(entry.drawnAt)}
                  </span>
                </div>

                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-accent-30/80 bg-linear-to-l from-accent-10/75 via-accent-10/40 to-accent-10/15 px-3 py-2.5">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    {entry.winner.member ? (
                      <OptionAvatar
                        member={entry.winner.member}
                        size="sm"
                        className="shrink-0 ring-2 ring-accent-40"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-20 text-accent-80"
                      >
                        <Crown className="size-4" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <span className="block truncate text-xs font-bold text-primary-80">
                        {entry.winner.label}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-accent-80">
                        <Trophy
                          className="size-3 shrink-0"
                          aria-hidden="true"
                        />
                        <span>برنده قرعه‌کشی</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1 text-end">
                    <Award
                      className="size-4.5 text-accent-60"
                      aria-hidden="true"
                    />
                    <span className="text-[10px] font-medium whitespace-nowrap text-neutral-60 tabular-nums">
                      {formatNumber(entry.optionCount)} شرکت‌کننده • شانس{' '}
                      {formatNumber(Math.round(entry.winnerChance))}٪
                    </span>
                  </div>
                </div>

                <RowActions entry={entry} stretch {...actions} />
              </li>
            ))}
          </ul>

          {isLoadingMore && (
            <p
              role="status"
              className="py-3 text-center text-caption text-muted-foreground"
            >
              در حال دریافت قرعه‌کشی‌های قبلی…
            </p>
          )}
          {/* Fallback for keyboard users and for areas that do not overflow. */}
          {hasMore && !isLoadingMore && (
            <div className="flex justify-center py-2">
              <Button variant="ghost" size="md" onClick={onLoadMore}>
                نمایش قرعه‌کشی‌های قبلی
              </Button>
            </div>
          )}
        </div>
      )}
    </LotteryFrame>
  );
}

import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';

function formatCountdown(remainingSeconds: number): string {
  const safe = Math.max(0, remainingSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${formatNumber(minutes)}:${String(seconds)
    .padStart(2, '0')
    .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)] ?? d)}`;
}

export interface TelegramLinkStatusBarProps {
  isExpired: boolean;
  isFetching: boolean;
  remainingSeconds: number;
  progressPercent: number;
  onRecheck: () => void;
  onRequestNewToken: () => void;
}

export function TelegramLinkStatusBar({
  isExpired,
  isFetching,
  remainingSeconds,
  progressPercent,
  onRecheck,
  onRequestNewToken,
}: TelegramLinkStatusBarProps) {
  return (
    <div className="shrink-0 border-t border-neutral-20/80 bg-white px-4 py-3 sm:border-t-0 sm:bg-transparent sm:px-5 sm:pt-0 sm:pb-5">
      <div className="flex flex-col gap-2 rounded-xl border border-[#cce2f2] bg-[#f1f7fc] px-3.5 py-2.5">
        {isExpired ? (
          <div className="flex items-center justify-between gap-2">
            <span className="text-caption font-medium text-danger-60">
              اعتبار این کد به پایان رسیده است.
            </span>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onRequestNewToken}
              startIcon={<RefreshCw className="size-3.5" />}
              className="h-8 shrink-0 rounded-md border-neutral-30 bg-white text-caption font-semibold text-neutral-80 hover:bg-neutral-10"
            >
              دریافت کد جدید
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2 text-caption font-medium text-neutral-80">
                <RefreshCw
                  aria-hidden="true"
                  className="size-4 shrink-0 animate-spin text-[#2a7ab8]"
                />
                <span className="truncate">
                  در حال بررسی اتصال…{' '}
                  <span className="text-neutral-90 font-bold tabular-nums">
                    ({formatCountdown(remainingSeconds)})
                  </span>
                </span>
              </div>

              <button
                type="button"
                onClick={onRecheck}
                disabled={isFetching}
                className="hover:text-neutral-90 inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-neutral-20 bg-white px-2.5 py-1 text-caption font-semibold text-neutral-70 transition-colors hover:bg-neutral-10 disabled:opacity-60"
              >
                <RefreshCw
                  aria-hidden="true"
                  className={cn('size-3.5', isFetching && 'animate-spin')}
                />
                <span>بررسی مجدد</span>
              </button>
            </div>

            <div
              aria-hidden="true"
              className="h-1 w-full overflow-hidden rounded-full bg-neutral-20/80"
            >
              <div
                className="h-full rounded-full bg-[#2a7ab8] transition-all duration-1000 ease-linear"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

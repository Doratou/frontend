import { useId } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { formatItemCount, formatPercent } from '@/features/checklist/format';
import type { ChecklistSummary } from '@/features/checklist/types';

function StatBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-xl border border-neutral-20 px-3 py-2">
      <span className="text-caption text-neutral-60">{label}</span>
      <span className="text-heading-5 text-primary-80">
        {formatNumber(value)}
      </span>
    </div>
  );
}

const RING_RADIUS = 27;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function ChecklistStatusCard({
  summary,
  compact = false,
  hidePersonal = false,
}: {
  summary: ChecklistSummary;
  compact?: boolean;
  hidePersonal?: boolean;
}) {
  const titleId = useId();
  const hasGroupItems = summary.groupItemCount > 0;
  const clampedPercent = Math.max(0, Math.min(100, summary.progressPercent));
  const strokeDashoffset =
    RING_CIRCUMFERENCE - (clampedPercent / 100) * RING_CIRCUMFERENCE;

  return (
    <>
      {/* Mobile Compact Status Card (< sm) */}
      {!compact && (
        <section
          aria-label="وضعیت چک‌لیست"
          className="grid w-full min-w-0 grid-cols-[0.95fr_1.15fr] items-center rounded-2xl border border-neutral-20/80 bg-background p-3.5 shadow-2xs sm:hidden"
        >
          <div className="flex min-w-0 flex-col divide-y divide-neutral-20/70 border-e border-neutral-20/80 pe-3">
            {(
              [
                { label: 'کل آیتم‌ها:', value: summary.totalItems },
                { label: 'برداشته‌شده:', value: summary.claimedItemCount },
                { label: 'منتظر برداشت:', value: summary.unclaimedItemCount },
              ] as const
            ).map((stat) => (
              <div
                key={stat.label}
                className="flex items-center justify-between gap-2 py-2 first:pt-0.5 last:pb-0.5"
              >
                <span className="text-[11px] font-medium whitespace-nowrap text-neutral-60">
                  {stat.label}
                </span>
                <span className="text-xs font-extrabold text-primary-80 tabular-nums">
                  {formatNumber(stat.value)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex min-w-0 items-center justify-center gap-2.5 ps-3">
            <div
              role="progressbar"
              aria-label="درصد پیشرفت چک‌لیست"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={clampedPercent}
              className="relative flex size-16 shrink-0 items-center justify-center rounded-full bg-secondary-10/20"
            >
              <svg
                viewBox="0 0 64 64"
                className="size-full -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="32"
                  cy="32"
                  r={RING_RADIUS}
                  fill="none"
                  strokeWidth="5.5"
                  className="stroke-neutral-20/90"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={RING_RADIUS}
                  fill="none"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                  className="stroke-secondary-70 transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none"
                />
              </svg>
              <span className="absolute text-sm font-extrabold text-secondary-80 tabular-nums">
                {formatPercent(summary.progressPercent)}
              </span>
            </div>

            <div className="min-w-0 text-start">
              {hasGroupItems ? (
                <>
                  <span className="block text-sm font-extrabold text-primary-80 tabular-nums">
                    {formatNumber(summary.claimedItemCount)} از{' '}
                    {formatNumber(summary.groupItemCount)}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug font-medium text-neutral-60">
                    آیتم گروهی
                    <br />
                    برداشته شده
                  </span>
                </>
              ) : (
                <span className="block text-[11px] leading-snug font-medium text-neutral-60">
                  هنوز آیتم گروهی‌ای اضافه نشده
                </span>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Desktop Status Card (>= sm) */}
      <section
        aria-labelledby={compact ? undefined : titleId}
        aria-label={compact ? 'وضعیت چک‌لیست' : undefined}
        className={cn(
          'flex-col gap-3 rounded-2xl border border-neutral-20 bg-background p-3',
          compact ? 'flex gap-2' : 'hidden sm:flex',
        )}
      >
        {!compact && (
          <header className="flex items-center justify-between gap-2">
            <h2
              id={titleId}
              className="flex items-center gap-2 text-heading-6 text-primary-80"
            >
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-secondary-50"
              />
              وضعیت چک‌لیست
            </h2>
            <span className="rounded-full bg-neutral-20/50 px-2 py-0.5 text-caption whitespace-nowrap text-neutral-70">
              {formatItemCount(summary.totalItems)}
            </span>
          </header>
        )}

        <div className="flex items-center justify-between gap-2">
          <p className="text-caption font-bold text-primary-80">
            {hasGroupItems
              ? `${formatNumber(summary.claimedItemCount)} از ${formatNumber(summary.groupItemCount)} آیتم گروهی برداشته شده`
              : 'هنوز آیتم گروهی‌ای اضافه نشده'}
          </p>
          <span className="rounded-full bg-secondary-10 px-2 py-0.5 text-caption font-bold text-secondary-80">
            {formatPercent(summary.progressPercent)}
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="پیشرفت برداشت آیتم‌های گروهی"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={summary.progressPercent}
          className="h-2 overflow-hidden rounded-full bg-neutral-20"
        >
          <div
            className="h-full rounded-full bg-secondary-60 transition-[width] motion-reduce:transition-none"
            style={{ width: `${summary.progressPercent}%` }}
          />
        </div>

        {!compact && (
          <div className="grid grid-cols-2 gap-2">
            <StatBox label="برداشته‌شده" value={summary.claimedItemCount} />
            <StatBox label="منتظر برداشت" value={summary.unclaimedItemCount} />
          </div>
        )}

        {!compact && !hidePersonal && (
          <p className="flex items-center gap-2 rounded-xl border border-secondary-60/40 bg-secondary-10 px-3 py-2 text-caption text-secondary-80">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            {summary.myClaimedItemCount > 0
              ? `${formatItemCount(summary.myClaimedItemCount)} را شما برداشته‌اید`
              : 'شما هنوز آیتمی برنداشته‌اید'}
          </p>
        )}
      </section>
    </>
  );
}

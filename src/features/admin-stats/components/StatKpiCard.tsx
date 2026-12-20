import { ArrowUp, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toPersianDigits } from '@/utils/format';

export interface StatKpiCardProps {
  label: string;
  value: string;
  sublabel: string;
  tone?: 'primary' | 'accent' | 'danger' | 'warning';
  icon?: LucideIcon;
  labelIcon?: LucideIcon;
  trendBadge?: string;
  progressPct?: number;
  ringPct?: number;
  ringTone?: 'primary' | 'secondary';
  className?: string;
}

const TONE_CLASSES = {
  primary:
    'border-primary-20/80 bg-gradient-to-bl from-primary-10/90 via-primary-10/50 to-white shadow-[0_2px_10px_-4px_rgba(86,80,176,0.12)] hover:border-primary-30 hover:shadow-[0_6px_16px_-6px_rgba(86,80,176,0.18)]',
  accent:
    'border-accent-20/90 bg-gradient-to-bl from-accent-10/95 via-accent-10/55 to-white shadow-[0_2px_10px_-4px_rgba(208,144,29,0.12)] hover:border-accent-30 hover:shadow-[0_6px_16px_-6px_rgba(208,144,29,0.20)]',
  danger:
    'border-danger-20/80 bg-gradient-to-bl from-danger-10/85 via-danger-10/40 to-white shadow-[0_2px_10px_-4px_rgba(217,58,63,0.10)] hover:border-danger-30/70 hover:shadow-[0_6px_16px_-6px_rgba(217,58,63,0.16)]',
  warning:
    'border-warning-20/85 bg-gradient-to-bl from-warning-10/85 via-warning-10/40 to-white shadow-[0_2px_10px_-4px_rgba(217,115,13,0.10)] hover:border-warning-30/80 hover:shadow-[0_6px_16px_-6px_rgba(217,115,13,0.16)]',
} as const;

const ACCENT_PILL_CLASSES = {
  primary: 'bg-primary-40/85',
  accent: 'bg-accent-40/90',
  danger: 'bg-danger-30/85',
  warning: 'bg-warning-40/85',
} as const;

const GLOW_CLASSES = {
  primary: 'bg-primary-20/50',
  accent: 'bg-accent-20/55',
  danger: 'bg-danger-20/40',
  warning: 'bg-warning-20/45',
} as const;

const ICON_TONE_CLASSES = {
  primary:
    'border border-primary-20/70 bg-white text-primary-60 shadow-[0_2px_6px_-2px_rgba(86,80,176,0.16)]',
  accent:
    'border border-accent-20/80 bg-white text-accent-60 shadow-[0_2px_6px_-2px_rgba(208,144,29,0.18)]',
  danger:
    'border border-danger-20/70 bg-white text-danger-40 shadow-[0_2px_6px_-2px_rgba(217,58,63,0.14)]',
  warning:
    'border border-warning-20/80 bg-white text-warning-50 shadow-[0_2px_6px_-2px_rgba(217,115,13,0.14)]',
} as const;

const RING_STROKE_CLASSES = {
  primary: 'stroke-primary-50',
  secondary: 'stroke-secondary-60',
} as const;

const RING_TRACK_CLASSES = {
  primary: 'stroke-primary-20/60',
  secondary: 'stroke-secondary-20/70',
} as const;

function MiniRing({
  pct,
  ringTone = 'primary',
}: {
  pct: number;
  ringTone?: 'primary' | 'secondary';
}) {
  const clamped = Math.max(0, Math.min(100, pct));
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className="relative flex size-11.5 shrink-0 items-center justify-center sm:size-14">
      <svg
        viewBox="0 0 48 48"
        className="size-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          strokeWidth="4.5"
          className={RING_TRACK_CLASSES[ringTone]}
        />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className={RING_STROKE_CLASSES[ringTone]}
        />
      </svg>
      <span className="absolute text-[11px] font-bold text-primary-80 tabular-nums sm:text-xs">
        {toPersianDigits(clamped)}٪
      </span>
    </div>
  );
}

export function StatKpiCard({
  label,
  value,
  sublabel,
  tone = 'primary',
  icon: Icon,
  labelIcon: LabelIcon,
  trendBadge,
  progressPct,
  ringPct,
  ringTone = 'primary',
  className,
}: StatKpiCardProps) {
  return (
    <div
      className={cn(
        'group relative flex flex-col justify-between overflow-hidden rounded-2xl border px-3 py-2.5 text-right transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:px-3.5 sm:py-3',
        TONE_CLASSES[tone],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -top-6 -left-6 size-20 rounded-full opacity-55 blur-2xl transition-opacity duration-200 group-hover:opacity-80',
          GLOW_CLASSES[tone],
        )}
      />

      {/* Top row: full-width label on mobile so titles never collide with icons/rings */}
      <div className="relative z-1 flex w-full items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            aria-hidden="true"
            className={cn(
              'h-3.5 w-1 shrink-0 rounded-full',
              ACCENT_PILL_CLASSES[tone],
            )}
          />
          {LabelIcon ? (
            <LabelIcon
              aria-hidden="true"
              className="size-3.5 shrink-0 text-secondary-60"
              strokeWidth={2.2}
            />
          ) : null}
          <span className="text-xs font-semibold text-neutral-70">{label}</span>
        </div>
        {Icon && ringPct === undefined ? (
          <span
            aria-hidden="true"
            className={cn(
              'hidden size-8 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none sm:flex',
              ICON_TONE_CLASSES[tone],
            )}
          >
            <Icon className="size-4" strokeWidth={1.9} />
          </span>
        ) : null}
      </div>

      {/* Bottom row: value + sublabel on right, ring (or mobile icon) on left */}
      <div className="relative z-1 mt-1.5 flex w-full items-end justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[15px] font-bold tracking-tight text-primary-80 tabular-nums md:text-[17px]">
              {value}
            </span>
            {trendBadge ? (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-success-40/50 bg-success-20/65 px-2 py-0.5 text-[11px] font-bold text-success-60 tabular-nums">
                <ArrowUp className="size-3" strokeWidth={2.5} />
                {trendBadge}
              </span>
            ) : null}
          </div>

          <span className="mt-0.5 block text-[11px] font-medium text-neutral-50">
            {sublabel}
          </span>
        </div>

        {ringPct !== undefined ? (
          <MiniRing pct={ringPct} ringTone={ringTone} />
        ) : Icon ? (
          <span
            aria-hidden="true"
            className={cn(
              'flex size-7 shrink-0 items-center justify-center rounded-xl sm:hidden',
              ICON_TONE_CLASSES[tone],
            )}
          >
            <Icon className="size-3.5" strokeWidth={1.9} />
          </span>
        ) : null}
      </div>

      {progressPct !== undefined ? (
        <div
          aria-hidden="true"
          className="relative z-1 mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-primary-20/70"
        >
          <div
            className="h-full rounded-full bg-primary-50"
            style={{ width: `${Math.max(0, Math.min(100, progressPct))}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}

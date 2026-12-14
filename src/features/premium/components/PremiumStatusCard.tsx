import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface PremiumStatusCardProps {
  title: string;
  subtitle: string;
  icon: ReactNode;
  primaryValue: string;
  secondaryValue: string;
  progressPercent: number;
  progressLabel: string;
  footnote: string;
  variant?: 'default' | 'exhausted';
  action?: ReactNode;
}

export function PremiumStatusCard({
  title,
  subtitle,
  icon,
  primaryValue,
  secondaryValue,
  progressPercent,
  progressLabel,
  footnote,
  variant = 'default',
  action,
}: PremiumStatusCardProps) {
  const isExhausted = variant === 'exhausted';
  const clampedPercent = Math.max(0, Math.min(100, progressPercent));

  return (
    <div
      className={cn(
        'flex flex-1 flex-col gap-2.5 rounded-2xl border p-4 sm:gap-3.5 sm:p-5',
        isExhausted
          ? 'border-danger-20 bg-danger-10'
          : 'border-neutral-20 bg-white',
      )}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-xl border sm:size-11',
            isExhausted
              ? 'border-danger-20 bg-white text-danger-50'
              : 'border-accent-30 bg-accent-10 text-accent-70',
          )}
        >
          {icon}
        </span>
        <div className="min-w-0 flex-1 text-right">
          <p
            className={cn(
              'text-heading-6',
              isExhausted ? 'text-danger-60' : 'text-primary-80',
            )}
          >
            {title}
          </p>
          <p
            className={cn(
              'text-caption',
              isExhausted ? 'text-danger-50' : 'text-neutral-70',
            )}
          >
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-baseline justify-start gap-2 text-right">
        <span
          className={cn(
            'text-heading-2 font-bold tabular-nums sm:text-heading-1 sm:leading-12',
            isExhausted ? 'text-danger-60' : 'text-primary-80',
          )}
        >
          {primaryValue}
        </span>
        <span
          className={cn(
            'text-button-sm tabular-nums',
            isExhausted ? 'text-danger-50' : 'text-neutral-70',
          )}
        >
          {secondaryValue}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label={progressLabel}
        aria-valuenow={clampedPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn(
          'relative h-2 w-full overflow-hidden rounded-full',
          isExhausted ? 'bg-danger-20' : 'bg-accent-20/70',
        )}
      >
        <div
          style={{ width: `${clampedPercent}%` }}
          className={cn(
            'h-full rounded-full transition-[width] duration-300',
            isExhausted ? 'bg-danger-40' : 'bg-accent-50',
          )}
        />
      </div>

      <p
        className={cn(
          'text-right text-caption',
          isExhausted ? 'text-danger-50' : 'text-neutral-70',
        )}
      >
        {footnote}
      </p>

      {action && <div className="mt-auto pt-1">{action}</div>}
    </div>
  );
}

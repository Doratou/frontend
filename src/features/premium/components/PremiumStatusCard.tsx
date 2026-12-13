import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface PremiumStatusCardProps {
  title: string;
  subtitle: string;
  icon: ReactNode;
  primaryValue: string;
  secondaryValue: string;
  progressPercent: number;
  footnote: string;
  variant?: 'default' | 'exhausted';
  actionLabel?: string;
  actionIcon?: ReactNode;
  onAction?: () => void;
  showAction?: boolean;
}

export function PremiumStatusCard({
  title,
  subtitle,
  icon,
  primaryValue,
  secondaryValue,
  progressPercent,
  footnote,
  variant = 'default',
  actionLabel,
  actionIcon,
  onAction,
  showAction = false,
}: PremiumStatusCardProps) {
  const isExhausted = variant === 'exhausted';
  const clampedPercent = Math.max(0, Math.min(100, progressPercent));

  return (
    <div
      className={cn(
        'flex flex-1 flex-col gap-4 rounded-2xl border p-5',
        isExhausted
          ? 'border-danger-20 bg-danger-10'
          : 'border-accent-30 bg-accent-10',
      )}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-accent-30 bg-white text-accent-60"
        >
          {icon}
        </span>
        <div className="min-w-0 flex-1 text-right">
          <p className="text-heading-6 text-accent-80">{title}</p>
          <p className="text-caption text-accent-60">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-baseline justify-start gap-2 text-right">
        <span className="text-heading-1 leading-12 font-bold text-primary-80">
          {primaryValue}
        </span>
        <span className="text-button-sm text-accent-70">{secondaryValue}</span>
      </div>

      <div className="relative h-2 w-full overflow-hidden rounded-sm bg-accent-20">
        <div
          style={{ width: `${clampedPercent}%` }}
          className={cn(
            'h-full rounded-sm transition-[width] duration-300',
            isExhausted ? 'bg-danger-40' : 'bg-accent-50',
          )}
        />
      </div>

      <p
        className={cn(
          'text-right text-caption',
          isExhausted ? 'text-danger-50' : 'text-accent-70',
        )}
      >
        {footnote}
      </p>

      {showAction && actionLabel && onAction && (
        <Button
          type="button"
          variant={isExhausted ? 'default' : 'outline'}
          tone="accent"
          size="md"
          radius="md"
          onClick={onAction}
          startIcon={actionIcon}
          className={cn(
            'mt-auto w-full',
            isExhausted
              ? 'text-primary-80 hover:text-primary-80'
              : 'text-accent-70 hover:bg-accent-20/55 hover:text-accent-80',
          )}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

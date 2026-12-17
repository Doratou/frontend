import type { ReactNode } from 'react';
import { Scale } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LOTTERY_MODE_LABEL } from '@/features/lottery/format';
import type { LotteryMode } from '@/features/lottery/types';

export function ModeBadge({
  mode,
  className,
}: {
  mode: LotteryMode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-caption font-medium whitespace-nowrap',
        mode === 'equal'
          ? 'border-secondary-30 bg-secondary-10/70 text-secondary-70'
          : 'border-primary-30/60 bg-primary-10/60 text-primary-70',
        className,
      )}
    >
      <Scale className="size-3.5 shrink-0" aria-hidden="true" />
      {LOTTERY_MODE_LABEL[mode]}
    </span>
  );
}

// Small neutral pill for counts, chances and similar short values.
export function ValueChip({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-md bg-muted px-2 py-0.5 text-caption whitespace-nowrap text-muted-foreground',
        className,
      )}
    >
      {children}
    </span>
  );
}

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

// The same frame as the content of the poll page.
export function LotteryFrame({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col gap-4 md:gap-8 md:rounded-3xl md:border md:border-secondary-60 md:p-6',
        className,
      )}
    >
      {children}
    </div>
  );
}

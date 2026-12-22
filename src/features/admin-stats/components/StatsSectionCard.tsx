import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StatsSectionCardProps {
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function StatsSectionCard({
  title,
  subtitle,
  icon: Icon,
  action,
  children,
  className,
}: StatsSectionCardProps) {
  return (
    <section
      className={cn(
        'rounded-2xl border border-primary-20/75 bg-white p-3.5 shadow-[0_2px_10px_-3px_rgba(35,31,94,0.06)] md:rounded-3xl md:p-4',
        className,
      )}
    >
      <header className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            aria-hidden="true"
            className="flex size-9.5 shrink-0 items-center justify-center rounded-xl bg-secondary-10 text-secondary-70"
          >
            <Icon className="size-5" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-primary-80 md:text-base">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs font-medium text-neutral-50 md:text-[11px]">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {action ? (
          <div className="w-full shrink-0 md:w-auto">{action}</div>
        ) : null}
      </header>
      {children}
    </section>
  );
}

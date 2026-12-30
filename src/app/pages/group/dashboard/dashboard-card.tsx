import { canTransition } from '@/lib/view-transition';
import { ArrowLeft, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export function DashboardCard({
  title,
  icon: Icon,
  iconClassName,
  to,
  linkLabel,
  children,
}: {
  title: string;
  icon: LucideIcon;
  iconClassName: string;
  to: string;
  linkLabel: string;
  children: ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-[20px] border border-primary-20/80 bg-card p-3.5 shadow-2xs sm:p-4">
      <header className="flex items-center justify-between gap-2">
        <h2 className="flex min-w-0 items-center gap-2 text-base font-bold text-primary-80">
          <span
            aria-hidden="true"
            className={`grid size-9 shrink-0 place-items-center rounded-xl ${iconClassName}`}
          >
            <Icon className="size-5" />
          </span>
          {title}
        </h2>
        <Button
          asChild
          variant="link"
          endIcon={<ArrowLeft className="size-4" />}
          className="gap-1 px-0 text-[11px] font-bold text-primary-60 sm:text-xs"
        >
          <Link
            viewTransition={canTransition()}
            to={to}
            aria-label={`${linkLabel}، ${title}`}
          >
            {linkLabel}
          </Link>
        </Button>
      </header>
      {children}
    </section>
  );
}

export function DashboardMessage({
  pending,
  retry,
  children,
}: {
  pending?: boolean;
  retry?: () => void;
  children: ReactNode;
}) {
  if (pending) {
    return (
      <Skeleton
        aria-busy="true"
        aria-label="در حال بارگذاری"
        className="h-24 w-full rounded-xl bg-primary-10"
      />
    );
  }
  return (
    <div className="flex min-h-16 flex-wrap items-center justify-center gap-2 rounded-xl bg-primary-10 px-3 py-2 text-center text-caption text-neutral-70">
      {children}
      {retry && (
        <Button variant="link" onClick={retry}>
          تلاش مجدد
        </Button>
      )}
    </div>
  );
}

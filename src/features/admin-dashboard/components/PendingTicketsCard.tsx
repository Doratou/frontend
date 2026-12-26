import { Link } from 'react-router';
import { CheckCircle2, Flag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toPersianDigits } from '@/utils/format';
import type { PendingTicketItem } from '../types';
import { AdminSectionCard } from '@/components/custom/admin-section-card';

export interface PendingTicketsCardProps {
  tickets: readonly PendingTicketItem[];
  totalPending: number;
  className?: string;
}

export function PendingTicketsCard({
  tickets,
  totalPending,
  className,
}: PendingTicketsCardProps) {
  const subtitle =
    totalPending > 0
      ? `${toPersianDigits(tickets.length)} مورد آخر از ${toPersianDigits(totalPending)}`
      : 'تیکت در انتظاری وجود ندارد';

  return (
    <AdminSectionCard
      title="تیکت‌های در انتظار پاسخ"
      subtitle={subtitle}
      icon={Flag}
      className={className}
    >
      <div className="flex flex-col gap-2.5">
        {tickets.length === 0 ? (
          <div className="flex min-h-[168px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary-20 bg-primary-10/30 p-4 text-center">
            <CheckCircle2
              className="size-7 text-secondary-60"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <p className="text-sm font-bold text-primary-80">
              همه تیکت‌ها بررسی شده‌اند
            </p>
            <p className="text-xs font-medium text-neutral-50">
              در حال حاضر تیکت بی‌پاسخی وجود ندارد.
            </p>
          </div>
        ) : (
          tickets.map((ticket) => (
            <Link
              key={ticket.id}
              to="/admin/tickets"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-primary-20/70 bg-primary-10/50 px-3 py-3 transition-[border-color,background-color,box-shadow] duration-200 hover:border-primary-30 hover:bg-primary-10/85 hover:shadow-[0_4px_12px_-6px_rgba(86,80,176,0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60 md:px-3.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-10 text-accent-50 ring-1 ring-accent-20/70 transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none"
                >
                  <Flag className="size-4.5" strokeWidth={2} />
                </span>
                <div className="min-w-0 text-right">
                  <p className="truncate text-sm font-bold text-primary-80">
                    {ticket.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-medium text-neutral-50">
                    {ticket.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-center gap-1.5">
                <span className="text-[11px] font-medium text-neutral-50 tabular-nums">
                  {ticket.time}
                </span>
                <span className="inline-flex items-center rounded-full border border-accent-40 bg-accent-10/80 px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-accent-60">
                  {ticket.statusLabel}
                </span>
              </div>
            </Link>
          ))
        )}

        <Button
          asChild
          variant="outline"
          tone="primary"
          size="lg"
          className="mt-1 w-full rounded-xl border-primary-40 text-sm font-bold text-primary-70 hover:bg-primary-10/70"
        >
          <Link to="/admin/tickets">مشاهده همه تیکت‌ها</Link>
        </Button>
      </div>
    </AdminSectionCard>
  );
}

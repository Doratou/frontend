import { Link } from 'react-router';
import { Bell, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { DashboardNotificationPreview } from '../types';
import { formatRelativeTimeFa } from '../utils';

export interface DashboardNotificationsCardProps {
  notifications: DashboardNotificationPreview[];
  hasUnread: boolean;
  isLoading?: boolean;
  isError?: boolean;
  isMarkingAllRead?: boolean;
  onRetry?: () => void;
  onMarkAllRead?: () => void;
  viewAllHref?: string;
}

export function DashboardNotificationsCard({
  notifications,
  hasUnread,
  isLoading = false,
  isError = false,
  isMarkingAllRead = false,
  onRetry,
  onMarkAllRead,
  viewAllHref = '/home/notification',
}: DashboardNotificationsCardProps) {
  return (
    <section
      aria-label="اعلانات اخیر"
      className="flex h-full flex-col gap-3 rounded-[20px] border border-primary-20/80 bg-white p-4 shadow-[0_4px_18px_rgba(58,53,135,0.05)] sm:p-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Bell
            aria-hidden="true"
            className="size-5 shrink-0 text-primary-70"
          />
          <h2 className="truncate text-heading-5 font-bold text-primary-80">
            اعلانات اخیر
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {hasUnread && onMarkAllRead && (
            <button
              type="button"
              disabled={isMarkingAllRead}
              onClick={onMarkAllRead}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[10px] border border-primary-20 bg-white px-2.5 text-caption font-semibold whitespace-nowrap text-primary-70 transition-colors hover:border-primary-30 hover:bg-primary-10/60 hover:text-primary-80 disabled:pointer-events-none disabled:opacity-50"
            >
              <CheckCheck className="size-3.5" aria-hidden="true" />
              <span>علامت‌گذاری همه به‌عنوان خوانده‌شده</span>
            </button>
          )}

          <Link
            to={viewAllHref}
            className="shrink-0 text-caption font-bold text-primary-70 transition-colors hover:text-primary-80 hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60 sm:text-button-sm"
          >
            مشاهده همه
          </Link>
        </div>
      </div>

      {/* Body */}
      {isLoading ? (
        <div className="flex flex-col divide-y divide-neutral-20/60">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex items-start justify-between py-3">
              <div className="flex items-start gap-2.5">
                <Skeleton className="mt-1.5 size-2.5 rounded-full" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3.5 w-52" />
                </div>
              </div>
              <Skeleton className="h-3.5 w-16" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-2 rounded-xl bg-danger-10/50 p-3"
        >
          <p className="text-caption text-danger-50">
            دریافت اعلانات انجام نشد.
          </p>
          {onRetry && (
            <Button
              type="button"
              variant="link"
              onClick={onRetry}
              className="h-auto px-0 text-caption font-bold text-danger-50"
            >
              تلاش دوباره
            </Button>
          )}
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5 rounded-2xl bg-primary-10/45 px-4 py-8 text-center">
          <span
            aria-hidden="true"
            className="flex size-10 items-center justify-center rounded-full bg-white text-primary-50 shadow-2xs"
          >
            <Bell className="size-5" />
          </span>
          <p className="text-paragraph-sm font-semibold text-primary-80">
            اعلان تازه‌ای نیست
          </p>
          <p className="text-caption text-neutral-60">
            خبرهای مهم اکیپ‌ها، دنگ و دوستان اینجا نمایش داده می‌شوند.
          </p>
        </div>
      ) : (
        <div className="flex flex-col">
          <ul className="flex flex-col divide-y divide-neutral-20/75">
            {notifications.map((item) => {
              const relativeTime = formatRelativeTimeFa(item.createdAt);
              return (
                <li key={item.id}>
                  <Link
                    to={item.href}
                    className="-mx-2 flex items-start justify-between gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-primary-10/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'mt-2 size-2 shrink-0 rounded-full',
                          item.unread ? 'bg-danger-40' : 'bg-neutral-30',
                        )}
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span
                          className={cn(
                            'truncate text-paragraph-sm',
                            item.unread
                              ? 'font-bold text-primary-80'
                              : 'font-semibold text-neutral-80',
                          )}
                        >
                          {item.title}
                        </span>
                        <p className="truncate text-caption text-neutral-60">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    {relativeTime && (
                      <span className="shrink-0 pt-0.5 text-[11px] font-medium whitespace-nowrap text-neutral-50 tabular-nums">
                        {relativeTime}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

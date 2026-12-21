import { Link } from 'react-router';
import { Check, UserPlus, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { LoadingButton } from '@/components/custom/loading-button';
import { UserAvatar } from '@/components/custom/user-avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import type { DashboardFriendRequestPreview } from '../types';

export interface DashboardFriendRequestsCardProps {
  requests: DashboardFriendRequestPreview[];
  total: number;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  viewAllHref?: string;
}

export function DashboardFriendRequestsCard({
  requests,
  total,
  isLoading = false,
  isError = false,
  onRetry,
  onAccept,
  onReject,
  viewAllHref = '/home/friends',
}: DashboardFriendRequestsCardProps) {
  const reducedMotion = useReducedMotion();

  return (
    <section
      aria-label="درخواست‌های دوستی"
      className="flex h-full flex-col gap-3 rounded-[20px] border border-primary-20/80 bg-white p-4 shadow-[0_4px_18px_rgba(58,53,135,0.05)] sm:p-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="truncate text-heading-6 font-bold text-primary-80">
          درخواست‌های دوستی
        </h2>
        <Link
          to={viewAllHref}
          className="shrink-0 text-caption font-bold text-primary-70 tabular-nums transition-colors hover:text-primary-80 hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60"
        >
          {total > 0 ? `مشاهده همه (${formatNumber(total)})` : 'مشاهده همه'}
        </Link>
      </div>

      {/* Body */}
      {isLoading ? (
        <div className="flex flex-col divide-y divide-neutral-20/60">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-28" />
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <Skeleton className="h-8 w-14 rounded-lg" />
                <Skeleton className="h-8 w-11 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-2 rounded-xl bg-danger-10/50 p-3"
        >
          <p className="text-caption text-danger-50">
            دریافت درخواست‌های دوستی انجام نشد.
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
      ) : requests.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5 rounded-2xl bg-primary-10/45 px-4 py-8 text-center">
          <span
            aria-hidden="true"
            className="flex size-10 items-center justify-center rounded-full bg-white text-primary-50 shadow-2xs"
          >
            <UserPlus className="size-5" />
          </span>
          <p className="text-paragraph-sm font-semibold text-primary-80">
            درخواست جدیدی نداری
          </p>
          <p className="text-caption text-neutral-60">
            هر وقت دوستی درخواست بفرستد اینجا نمایش داده می‌شود.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-neutral-20/75">
          <AnimatePresence initial={false}>
            {requests.map((request) => {
              const isBusy =
                request.busyAction !== null || request.settledAction !== null;
              return (
                <motion.li
                  key={request.id}
                  layout={reducedMotion ? false : 'position'}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, height: 0, overflow: 'hidden' }
                  }
                  transition={{ duration: 0.22 }}
                  className={cn(
                    'flex items-center justify-between gap-2.5 py-3 first:pt-1 last:pb-1',
                    request.settledAction === 'accept' && 'bg-success-10/60',
                    request.settledAction === 'reject' && 'bg-danger-10/60',
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <UserAvatar
                      name={request.name}
                      avatarUrl={request.avatarUrl}
                      fallbackAvatarUrl={request.fallbackAvatarUrl}
                      size="lg"
                      className="size-10 shrink-0 bg-[#6e64d1] text-sm font-bold text-white"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-button-sm font-bold text-primary-80">
                        <bdi>{request.name}</bdi>
                      </span>
                      <span className="truncate text-[11px] text-neutral-60 tabular-nums">
                        {request.dateLabel}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {request.settledAction === 'accept' ? (
                      <span className="inline-flex h-8 items-center gap-1 rounded-[10px] bg-success-10 px-2.5 text-caption font-bold text-success-60">
                        <Check className="size-3.5" aria-hidden="true" />
                        تایید شد
                      </span>
                    ) : request.settledAction === 'reject' ? (
                      <span className="inline-flex h-8 items-center gap-1 rounded-[10px] bg-danger-10 px-2.5 text-caption font-bold text-danger-50">
                        <X className="size-3.5" aria-hidden="true" />
                        رد شد
                      </span>
                    ) : (
                      <>
                        <LoadingButton
                          type="button"
                          size="md"
                          radius="md"
                          isLoading={request.busyAction === 'accept'}
                          loadingText=""
                          disabled={isBusy}
                          aria-label={`تایید درخواست ${request.name}`}
                          onClick={() => onAccept(request.id)}
                          className="h-8 rounded-[10px] bg-[#22b07d] px-4 text-caption font-bold text-white hover:bg-[#1a966a]"
                        >
                          تایید
                        </LoadingButton>
                        <LoadingButton
                          type="button"
                          variant="ghost"
                          size="md"
                          radius="md"
                          isLoading={request.busyAction === 'reject'}
                          loadingText=""
                          disabled={isBusy}
                          aria-label={`رد درخواست ${request.name}`}
                          onClick={() => onReject(request.id)}
                          className="h-8 rounded-[10px] bg-[#fdeaea] px-3.5 text-caption font-bold text-danger-40 hover:bg-[#fbd5d5] hover:text-danger-50"
                        >
                          رد
                        </LoadingButton>
                      </>
                    )}
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}

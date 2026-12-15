import { useId, useState } from 'react';
import { ChevronDown, Inbox, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useFriendRequests } from '@/features/friends/api/get-friend-requests';
import { REQUESTS_PREVIEW_LIMIT } from '@/features/friends/config';
import { useFriendRequestActions } from '@/features/friends/hooks/use-friend-request-actions';
import type { FriendRequestDirection } from '@/features/friends/types';
import { getApiErrorMessage } from '@/lib/api/error';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { FriendRequestList } from './friend-request-list';

const TITLES: Record<FriendRequestDirection, string> = {
  incoming: 'درخواست‌های دریافتی',
  outgoing: 'درخواست‌های ارسالی',
};

const EMPTY_TEXTS: Record<FriendRequestDirection, string> = {
  incoming: 'درخواست دریافتی‌ای ندارید.',
  outgoing: 'درخواست ارسالی‌ای ندارید.',
};

const ICON_TONES: Record<FriendRequestDirection, string> = {
  incoming: 'bg-primary-20 text-primary-70',
  outgoing: 'bg-secondary-20 text-secondary-80',
};

/** Desktop side card: first few pending requests with an animated "view all". */
export function FriendRequestsCard({
  direction,
}: {
  direction: FriendRequestDirection;
}) {
  const titleId = useId();
  const [expanded, setExpanded] = useState(false);
  const actions = useFriendRequestActions();
  const { data, isPending, isError, error, refetch, isRefetching } =
    useFriendRequests(direction);

  const total = data?.length ?? 0;
  const preview = data?.slice(0, REQUESTS_PREVIEW_LIMIT) ?? [];
  const extra = data?.slice(REQUESTS_PREVIEW_LIMIT) ?? [];
  const Icon = direction === 'incoming' ? Inbox : Send;

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-1 rounded-2xl border border-primary-20 bg-card p-3 shadow-xs transition-shadow hover:shadow-sm"
    >
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={cn(
              'grid size-7 place-items-center rounded-lg',
              ICON_TONES[direction],
            )}
          >
            <Icon
              className={cn(
                'size-4',
                direction === 'outgoing' && 'rtl:-scale-x-100',
              )}
            />
          </span>
          <h2 id={titleId} className="text-button-sm text-primary-80">
            {TITLES[direction]}
          </h2>
        </div>
        {extra.length > 0 && (
          <Button
            type="button"
            variant="link"
            aria-expanded={expanded}
            endIcon={
              <ChevronDown
                className={cn(
                  'size-4 transition-transform duration-300 motion-reduce:transition-none',
                  expanded && 'rotate-180',
                )}
              />
            }
            onClick={() => setExpanded((value) => !value)}
            className="h-auto gap-1 px-0 text-caption"
          >
            {expanded ? 'نمایش کمتر' : `مشاهده همه (${formatNumber(total)})`}
          </Button>
        )}
      </header>

      {isPending ? (
        <div className="flex flex-col gap-2 pt-1">
          <p role="status" className="sr-only">
            در حال بارگذاری…
          </p>
          <Skeleton className="h-10 rounded-lg" />
          <Skeleton className="h-10 rounded-lg" />
        </div>
      ) : isError ? (
        <div role="alert" className="flex flex-col items-start gap-1 pt-1">
          <p className="text-caption text-destructive">
            {getApiErrorMessage(error)}
          </p>
          <Button
            type="button"
            variant="link"
            disabled={isRefetching}
            onClick={() => void refetch()}
            className="h-auto px-0 text-caption"
          >
            تلاش دوباره
          </Button>
        </div>
      ) : total === 0 ? (
        <p className="py-2 text-caption text-neutral-60">
          {EMPTY_TEXTS[direction]}
        </p>
      ) : (
        <div>
          <FriendRequestList
            requests={preview}
            direction={direction}
            actions={actions}
          />
          {extra.length > 0 && (
            // Rows beyond the preview slide open; `inert` keeps hidden rows
            // out of the tab order and away from screen readers.
            <div
              inert={!expanded}
              className={cn(
                'grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none',
                expanded
                  ? 'grid-rows-[1fr] opacity-100'
                  : 'grid-rows-[0fr] opacity-0',
              )}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="border-t border-neutral-20">
                  <FriendRequestList
                    requests={extra}
                    direction={direction}
                    actions={actions}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

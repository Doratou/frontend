import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { REQUESTS_PREVIEW_LIMIT } from '@/features/friends/config';
import { useFriendRequests } from '@/features/friends/api/get-friend-requests';
import type { FriendRequestDirection } from '@/features/friends/types';
import { getApiErrorMessage } from '@/lib/api/error';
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

/** Desktop side card: first few pending requests with a "view all" toggle. */
export function FriendRequestsCard({
  direction,
}: {
  direction: FriendRequestDirection;
}) {
  const titleId = useId();
  const [expanded, setExpanded] = useState(false);
  const { data, isPending, isError, error, refetch, isRefetching } =
    useFriendRequests(direction);

  const total = data?.length ?? 0;
  const canToggle = total > REQUESTS_PREVIEW_LIMIT;
  const visible = expanded ? data : data?.slice(0, REQUESTS_PREVIEW_LIMIT);

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-1 rounded-2xl border border-primary-20 bg-card p-3"
    >
      <header className="flex items-center justify-between gap-2">
        <h2 id={titleId} className="text-button-sm text-primary-80">
          {TITLES[direction]}
        </h2>
        {canToggle && (
          <Button
            type="button"
            variant="link"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
            className="h-auto px-0 text-caption"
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
        <FriendRequestList requests={visible ?? []} direction={direction} />
      )}
    </section>
  );
}

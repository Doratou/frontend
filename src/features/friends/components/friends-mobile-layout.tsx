import { useId, useState, type ReactNode } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';
import { Plus, UserMinus, Users } from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { ErrorState } from '@/components/custom/error-state';
import { Button } from '@/components/ui/button';
import { useFriendRequests } from '@/features/friends/api/get-friend-requests';
import { useFriends } from '@/features/friends/api/get-friends';
import { FRIENDS_PAGE_SIZE } from '@/features/friends/config';
import { formatFriendshipDate } from '@/features/friends/format';
import { useFriendRequestActions } from '@/features/friends/hooks/use-friend-request-actions';
import type { Friend } from '@/features/friends/types';
import { paginate } from '@/features/friends/utils';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { FriendAvatar } from './friend-avatar';
import { FriendCodeCard } from './friend-code-card';
import { FriendListSkeleton } from './friend-list-skeleton';
import { FriendRequestList } from './friend-request-list';
import { FriendsPagination } from './friends-pagination';
import { DANGER_OUTLINE_CLASS } from './friend-styles';

type FriendsTab = 'friends' | 'outgoing' | 'incoming';

const TABS: { id: FriendsTab; label: string }[] = [
  { id: 'friends', label: 'دوستان' },
  { id: 'outgoing', label: 'ارسالی' },
  { id: 'incoming', label: 'دریافتی' },
];

const COUNT_LABELS: Record<FriendsTab, string> = {
  friends: 'دوست',
  outgoing: 'درخواست ارسالی',
  incoming: 'درخواست دریافتی',
};

interface ListPanelProps<T> {
  query: UseQueryResult<T[]>;
  page: number;
  onPageChange: (page: number) => void;
  emptyTitle: string;
  emptyDescription: string;
  /** Renders the items of the current page. */
  children: (items: T[]) => ReactNode;
}

function ListPanel<T>({
  query,
  page,
  onPageChange,
  emptyTitle,
  emptyDescription,
  children,
}: ListPanelProps<T>) {
  const { data, isPending, isError, error, refetch, isRefetching } = query;

  if (isPending) return <FriendListSkeleton rows={5} />;
  if (isError) {
    return (
      <ErrorState
        error={error}
        onRetry={() => void refetch()}
        isRetrying={isRefetching}
      />
    );
  }
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  const slice = paginate(data, page, FRIENDS_PAGE_SIZE);
  return (
    <>
      <div className="rounded-2xl border border-primary-20 bg-card px-3">
        {children(slice.items)}
      </div>
      <FriendsPagination
        page={slice.page}
        pageCount={slice.pageCount}
        from={slice.from}
        to={slice.to}
        total={slice.total}
        onPageChange={onPageChange}
      />
    </>
  );
}

function MobileFriendRow({
  friend,
  onShowSharedGroups,
  onRemove,
}: {
  friend: Friend;
  onShowSharedGroups: (friend: Friend) => void;
  onRemove: (friend: Friend) => void;
}) {
  const since = friend.friendsSince
    ? `دوست از ${formatFriendshipDate(friend.friendsSince)}`
    : null;

  return (
    <li className="flex items-center justify-between gap-2 py-2.5 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in">
      <div className="flex min-w-0 items-center gap-3">
        <FriendAvatar user={friend.user} size="lg" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-button-sm text-primary-80">
            <bdi>{friend.user.name}</bdi>
          </span>
          {since && (
            <span className="text-caption text-neutral-60">{since}</span>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {friend.mutualGroupCount > 0 && (
          // Icon plus count keeps the row height; the full text is in the dialog.
          <Button
            type="button"
            variant="outline"
            size="md"
            radius="md"
            aria-label={`${formatNumber(friend.mutualGroupCount)} اکیپ مشترک با ${friend.user.name}`}
            onClick={() => onShowSharedGroups(friend)}
            startIcon={<Users className="size-4" />}
            className="gap-1.5 px-2.5 text-caption"
          >
            {formatNumber(friend.mutualGroupCount)}
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="icon-md"
          radius="md"
          aria-label={`حذف ${friend.user.name} از دوستان`}
          onClick={() => onRemove(friend)}
          className={DANGER_OUTLINE_CLASS}
        >
          <UserMinus className="size-5" />
        </Button>
      </div>
    </li>
  );
}

interface FriendsMobileLayoutProps {
  friendCode: string | null;
  onAddFriend: () => void;
  onShowSharedGroups: (friend: Friend) => void;
  onRemoveFriend: (friend: Friend) => void;
}

/** Layout below the lg breakpoint: tabs for friends, sent and received requests. */
export function FriendsMobileLayout({
  friendCode,
  onAddFriend,
  onShowSharedGroups,
  onRemoveFriend,
}: FriendsMobileLayoutProps) {
  const tabsId = useId();
  const [tab, setTab] = useState<FriendsTab>('friends');
  const [page, setPage] = useState(1);

  const friends = useFriends();
  const outgoing = useFriendRequests('outgoing');
  const incoming = useFriendRequests('incoming');
  const requestActions = useFriendRequestActions();

  const count = { friends, outgoing, incoming }[tab].data?.length;

  function selectTab(next: FriendsTab) {
    setTab(next);
    setPage(1);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-caption text-neutral-70">
          {count === undefined
            ? ''
            : `${formatNumber(count)} ${COUNT_LABELS[tab]}`}
        </p>
        <Button
          type="button"
          size="lg"
          radius="md"
          endIcon={<Plus className="size-5" />}
          onClick={onAddFriend}
        >
          افزودن دوست
        </Button>
      </div>

      <FriendCodeCard friendCode={friendCode} variant="compact" />

      <div
        role="tablist"
        aria-label="بخش‌های دوستان"
        className="grid grid-cols-3 gap-1 rounded-2xl bg-primary-10 p-1"
      >
        {TABS.map(({ id, label }) => {
          const selected = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={`${tabsId}-${id}-tab`}
              aria-selected={selected}
              aria-controls={`${tabsId}-panel`}
              onClick={() => selectTab(id)}
              className={cn(
                'h-10 rounded-xl text-button-md outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                selected
                  ? 'bg-primary-70 text-neutral-10'
                  : 'text-primary-70 hover:bg-primary-20/50',
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div
        key={tab}
        role="tabpanel"
        id={`${tabsId}-panel`}
        aria-labelledby={`${tabsId}-${tab}-tab`}
        className="flex flex-col gap-3 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-bottom-1"
      >
        {tab === 'friends' && (
          <ListPanel
            query={friends}
            page={page}
            onPageChange={setPage}
            emptyTitle="هنوز دوستی اضافه نکرده‌اید"
            emptyDescription="با کد دوستی، دوستانتان را پیدا کنید و برایشان درخواست بفرستید."
          >
            {(items) => (
              <ul className="flex flex-col divide-y divide-neutral-20">
                {items.map((friend) => (
                  <MobileFriendRow
                    key={friend.friendshipId}
                    friend={friend}
                    onShowSharedGroups={onShowSharedGroups}
                    onRemove={onRemoveFriend}
                  />
                ))}
              </ul>
            )}
          </ListPanel>
        )}
        {tab === 'outgoing' && (
          <ListPanel
            query={outgoing}
            page={page}
            onPageChange={setPage}
            emptyTitle="درخواست ارسالی‌ای ندارید"
            emptyDescription="درخواست‌هایی که می‌فرستید تا زمان پاسخ اینجا نمایش داده می‌شوند."
          >
            {(items) => (
              <FriendRequestList
                requests={items}
                direction="outgoing"
                actions={requestActions}
                iconActions
              />
            )}
          </ListPanel>
        )}
        {tab === 'incoming' && (
          <ListPanel
            query={incoming}
            page={page}
            onPageChange={setPage}
            emptyTitle="درخواست دریافتی‌ای ندارید"
            emptyDescription="وقتی کسی برایتان درخواست دوستی بفرستد اینجا نمایش داده می‌شود."
          >
            {(items) => (
              <FriendRequestList
                requests={items}
                direction="incoming"
                actions={requestActions}
                iconActions
              />
            )}
          </ListPanel>
        )}
      </div>
    </div>
  );
}

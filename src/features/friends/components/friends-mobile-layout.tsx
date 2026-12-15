import { useRef, useState, type ReactNode } from 'react';
import { DirectionProvider } from '@base-ui/react/direction-provider';
import { Tabs } from '@base-ui/react/tabs';
import type { UseQueryResult } from '@tanstack/react-query';
import { Ellipsis, Plus, UserMinus, Users } from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { ErrorState } from '@/components/custom/error-state';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useFriendRequests } from '@/features/friends/api/get-friend-requests';
import { useFriends } from '@/features/friends/api/get-friends';
import { formatFriendshipDate } from '@/features/friends/format';
import { useFriendRequestActions } from '@/features/friends/hooks/use-friend-request-actions';
import type { Friend } from '@/features/friends/types';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { FriendAvatar } from './friend-avatar';
import { FriendCodeCard } from './friend-code-card';
import { FriendListSkeleton } from './friend-list-skeleton';
import { FriendRequestList } from './friend-request-list';
import {
  FRIEND_COUNT_PILL_CLASS,
  NO_SHARED_GROUPS_PILL_CLASS,
} from './friend-styles';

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

const groupPillClass =
  'inline-flex h-7 w-26 items-center justify-center gap-1 px-1.5 text-caption whitespace-nowrap min-[375px]:w-29';

interface ListPanelProps<T> {
  query: UseQueryResult<T[]>;
  emptyTitle: string;
  emptyDescription: string;
  children: (items: T[]) => ReactNode;
}

function ListPanel<T>({
  query,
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

  return children(data);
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
  const sharedGroupsLabel = `${formatNumber(friend.mutualGroupCount)} اکیپ مشترک`;

  return (
    <li className="flex items-center justify-between gap-1 py-1.5 [contain-intrinsic-block-size:auto_2.75rem] [content-visibility:auto]">
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
        <FriendAvatar user={friend.user} size="md" className="ms-0.5" />
        <div className="min-w-0">
          <span className="block truncate text-button-sm font-semibold text-primary-80">
            <bdi>{friend.user.name}</bdi>
          </span>
          {since && (
            <span className="block text-caption text-neutral-60">{since}</span>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center">
        {friend.mutualGroupCount > 0 ? (
          <Button
            type="button"
            variant="ghost"
            radius="md"
            aria-label={`${sharedGroupsLabel} با ${friend.user.name}`}
            onClick={() => onShowSharedGroups(friend)}
            className="group h-11 px-0 text-caption text-primary-70 hover:bg-transparent active:bg-transparent"
          >
            <span
              className={cn(
                groupPillClass,
                'rounded-md border border-primary-20 bg-primary-10 group-hover:bg-primary-20/60 group-active:bg-primary-20',
              )}
            >
              <Users
                aria-hidden="true"
                className="hidden size-3.5 min-[375px]:block"
              />
              <span className="truncate">{sharedGroupsLabel}</span>
            </span>
          </Button>
        ) : (
          <span className={cn(groupPillClass, NO_SHARED_GROUPS_PILL_CLASS)}>
            بدون اکیپ مشترک
          </span>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`گزینه‌های ${friend.user.name}`}
            className="grid h-11 w-9 cursor-pointer place-items-center rounded-lg text-neutral-70 outline-hidden hover:bg-primary-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-popup-open:bg-primary-10 sm:w-10"
          >
            <Ellipsis aria-hidden="true" className="size-5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem
              onClick={() => onRemove(friend)}
              className="min-h-11 text-danger-50 data-highlighted:bg-danger-10"
            >
              <UserMinus aria-hidden="true" className="size-4" />
              حذف دوست
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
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
  const cardRef = useRef<HTMLDivElement>(null);
  const tabListRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<FriendsTab>('friends');

  const friends = useFriends();
  const outgoing = useFriendRequests('outgoing');
  const incoming = useFriendRequests('incoming');
  const requestActions = useFriendRequestActions();

  const count = { friends, outgoing, incoming }[tab].data?.length;

  function selectTab(next: FriendsTab) {
    const card = cardRef.current;
    const tabList = tabListRef.current;
    // When the tabs have stuck to the scroll pane, start the next list at its top.
    if (
      card &&
      tabList &&
      card.getBoundingClientRect().top + card.clientTop <
        tabList.getBoundingClientRect().top
    ) {
      card.scrollIntoView({ block: 'start' });
    }
    setTab(next);
  }

  const panelClass =
    'px-2 py-1 outline-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-3';

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div>
          {count !== undefined && (
            <span
              className={cn(
                FRIEND_COUNT_PILL_CLASS,
                'border border-primary-20/80',
              )}
            >
              {formatNumber(count)} {COUNT_LABELS[tab]}
            </span>
          )}
        </div>
        <Button
          type="button"
          radius="md"
          endIcon={<Plus className="size-4" />}
          onClick={onAddFriend}
          className="h-9 gap-1.5 px-2.5 text-button-sm font-semibold"
        >
          افزودن دوست
        </Button>
      </div>

      <FriendCodeCard friendCode={friendCode} variant="compact" />

      <DirectionProvider direction="rtl">
        <Tabs.Root
          ref={cardRef}
          value={tab}
          onValueChange={(next) => selectTab(next as FriendsTab)}
          className="rounded-2xl border border-primary-20 bg-card shadow-xs"
        >
          <Tabs.List
            ref={tabListRef}
            aria-label="بخش‌های دوستان"
            className="sticky top-0 z-10 grid grid-cols-3 gap-1 rounded-t-[inherit] border-b border-primary-20 bg-primary-10 p-1"
          >
            {TABS.map(({ id, label }) => (
              <Tabs.Tab
                key={id}
                value={id}
                className="h-9 cursor-pointer rounded-xl text-button-sm text-primary-70 outline-hidden transition-colors hover:bg-primary-20/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-active:bg-primary-70 data-active:font-semibold data-active:text-neutral-10"
              >
                {label}
              </Tabs.Tab>
            ))}
          </Tabs.List>

          <Tabs.Panel value="friends" className={panelClass}>
            <ListPanel
              query={friends}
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
          </Tabs.Panel>
          <Tabs.Panel value="outgoing" className={panelClass}>
            <ListPanel
              query={outgoing}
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
          </Tabs.Panel>
          <Tabs.Panel value="incoming" className={panelClass}>
            <ListPanel
              query={incoming}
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
          </Tabs.Panel>
        </Tabs.Root>
      </DirectionProvider>
    </div>
  );
}

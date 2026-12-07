import { UserMinus, UserPlus, Users } from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { ErrorState } from '@/components/custom/error-state';
import { Button } from '@/components/ui/button';
import { useFriends } from '@/features/friends/api/get-friends';
import { formatFriendshipDate } from '@/features/friends/format';
import type { Friend } from '@/features/friends/types';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { FriendAvatar } from './friend-avatar';
import { FriendListSkeleton } from './friend-list-skeleton';
import { DANGER_OUTLINE_CLASS, SCROLL_AREA_CLASS } from './friend-styles';

interface FriendsTableProps {
  onAddFriend: () => void;
  onShowSharedGroups: (friend: Friend) => void;
  onRemoveFriend: (friend: Friend) => void;
}

const headerCellClass =
  'sticky top-0 z-10 border-b border-neutral-20 bg-neutral-10 px-5 py-2.5 text-start text-caption font-medium text-neutral-60';
const cellClass = 'border-b border-neutral-20/80 px-5 py-3';
// Same width for every count, so the pills line up in a column.
const groupPillClass =
  'h-7 min-w-32 justify-center gap-1.5 px-2.5 text-caption';

/** Desktop friends table capped at the side column's height. */
export function FriendsTable({
  onAddFriend,
  onShowSharedGroups,
  onRemoveFriend,
}: FriendsTableProps) {
  const {
    data = [],
    isPending,
    isError,
    error,
    refetch,
    isRefetching,
  } = useFriends();

  return (
    // The card is absolutely positioned, so it never stretches the grid row;
    // `max-h-full` caps it at the height that the side column sets.
    <div className="relative min-h-0 min-w-0">
      <section
        aria-labelledby="friends-table-title"
        className="absolute inset-x-0 top-0 flex max-h-full flex-col overflow-hidden rounded-2xl border border-primary-20 bg-card shadow-xs"
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-20/80 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-7 place-items-center rounded-lg bg-primary-10 text-primary-70"
            >
              <Users className="size-4" />
            </span>
            <h2
              id="friends-table-title"
              className="text-button-sm text-primary-80"
            >
              فهرست دوستان
            </h2>
          </div>
          {!isPending && !isError && data.length > 0 && (
            <span className="rounded-full bg-primary-10 px-2.5 py-0.5 text-caption font-medium text-primary-70 tabular-nums">
              {formatNumber(data.length)} دوست
            </span>
          )}
        </header>

        {isPending ? (
          <FriendListSkeleton rows={6} className="p-4" />
        ) : isError ? (
          <div className="p-4">
            <ErrorState
              error={error}
              onRetry={() => void refetch()}
              isRetrying={isRefetching}
            />
          </div>
        ) : data.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="هنوز دوستی اضافه نکرده‌اید"
              description="با کد دوستی، دوستانتان را پیدا کنید و برایشان درخواست بفرستید."
              icon={<UserPlus />}
              action={<Button onClick={onAddFriend}>افزودن دوست</Button>}
            />
          </div>
        ) : (
          <div
            className={cn(
              'min-h-0 flex-1 [scrollbar-gutter:stable] overflow-auto',
              SCROLL_AREA_CLASS,
            )}
          >
            <table className="w-full min-w-136 border-separate border-spacing-0">
              <thead>
                <tr>
                  <th scope="col" className={headerCellClass}>
                    کاربر
                  </th>
                  <th
                    scope="col"
                    className={cn(headerCellClass, 'text-center')}
                  >
                    اکیپ مشترک
                  </th>
                  <th
                    scope="col"
                    className={cn(headerCellClass, 'text-center')}
                  >
                    دوست از تاریخ
                  </th>
                  <th
                    scope="col"
                    className={cn(headerCellClass, 'text-center')}
                  >
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child_td]:border-b-0">
                {data.map((friend, index) => (
                  <tr
                    key={friend.friendshipId}
                    style={{ animationDelay: `${Math.min(index, 12) * 25}ms` }}
                    className="group transition-colors hover:bg-primary-10/45 motion-safe:animate-in motion-safe:duration-300 motion-safe:fill-mode-backwards motion-safe:fade-in motion-safe:slide-in-from-bottom-1"
                  >
                    <td className={cellClass}>
                      <div className="flex items-center gap-3">
                        <FriendAvatar user={friend.user} size="lg" />
                        <span className="max-w-48 truncate text-button-sm font-medium text-primary-80">
                          <bdi>{friend.user.name}</bdi>
                        </span>
                      </div>
                    </td>
                    <td className={cn(cellClass, 'text-center')}>
                      {friend.mutualGroupCount > 0 ? (
                        <Button
                          type="button"
                          variant="outline"
                          radius="md"
                          onClick={() => onShowSharedGroups(friend)}
                          className={cn(
                            groupPillClass,
                            'border-primary-20 bg-primary-10/60 text-primary-80 tabular-nums hover:border-primary-30 hover:bg-primary-10',
                          )}
                        >
                          <Users className="size-3.5 text-primary-60" />
                          {formatNumber(friend.mutualGroupCount)} اکیپ مشترک
                        </Button>
                      ) : (
                        <span
                          className={cn(
                            groupPillClass,
                            'inline-flex items-center rounded-md border border-neutral-20 bg-neutral-10 text-neutral-50',
                          )}
                        >
                          بدون اکیپ
                        </span>
                      )}
                    </td>
                    <td
                      className={cn(
                        cellClass,
                        'text-center text-caption text-neutral-60 tabular-nums',
                      )}
                    >
                      {formatFriendshipDate(friend.friendsSince)}
                    </td>
                    <td className={cn(cellClass, 'text-center')}>
                      <Button
                        type="button"
                        variant="outline"
                        radius="md"
                        aria-label={`حذف ${friend.user.name} از دوستان`}
                        onClick={() => onRemoveFriend(friend)}
                        className={cn(
                          'h-7 gap-1.5 px-3 text-caption',
                          DANGER_OUTLINE_CLASS,
                        )}
                      >
                        <UserMinus className="size-3.5" />
                        حذف دوست
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

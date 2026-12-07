import { UserPlus } from 'lucide-react';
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
  'sticky top-0 z-10 border-b border-neutral-20 bg-primary-10 px-4 py-3 text-start text-caption font-normal text-neutral-70 dark:bg-primary-80';
const cellClass = 'border-b border-neutral-20 px-4 py-2.5';
// Extra space on the last column keeps the buttons away from the scrollbar.
const lastCellPadding = 'pe-6';
// Same width for every count, so the pills line up in a column.
const groupPillClass = 'h-7 w-32 justify-center px-2 text-caption';

/**
 * Desktop friends list as a table. Its height follows the side column: the card
 * grows with the list up to that height, then scrolls inside itself.
 */
export function FriendsTable({
  onAddFriend,
  onShowSharedGroups,
  onRemoveFriend,
}: FriendsTableProps) {
  const { data, isPending, isError, error, refetch, isRefetching } =
    useFriends();

  return (
    // The card is absolutely positioned, so it never stretches the grid row;
    // `max-h-full` caps it at the height that the side column sets.
    <div className="relative min-h-0 min-w-0">
      <section
        aria-label="فهرست دوستان"
        className="absolute inset-x-0 top-0 flex max-h-full flex-col overflow-hidden rounded-2xl border border-primary-20 bg-card shadow-xs"
      >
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
          <div className="p-4">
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
                  <th scope="col" className={headerCellClass}>
                    اکیپ مشترک
                  </th>
                  <th scope="col" className={headerCellClass}>
                    دوست از تاریخ
                  </th>
                  <th
                    scope="col"
                    className={cn(headerCellClass, lastCellPadding)}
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
                    className="transition-colors hover:bg-primary-10/60 motion-safe:animate-in motion-safe:duration-300 motion-safe:fill-mode-backwards motion-safe:fade-in motion-safe:slide-in-from-bottom-1 dark:hover:bg-primary-80/40"
                  >
                    <td className={cellClass}>
                      <div className="flex items-center gap-3">
                        <FriendAvatar user={friend.user} size="lg" />
                        <span className="max-w-48 truncate text-button-sm text-primary-80">
                          <bdi>{friend.user.name}</bdi>
                        </span>
                      </div>
                    </td>
                    <td className={cellClass}>
                      {friend.mutualGroupCount > 0 ? (
                        <Button
                          type="button"
                          variant="outline"
                          radius="md"
                          onClick={() => onShowSharedGroups(friend)}
                          className={cn(groupPillClass, 'tabular-nums')}
                        >
                          {formatNumber(friend.mutualGroupCount)} اکیپ مشترک
                        </Button>
                      ) : (
                        <span
                          className={cn(
                            groupPillClass,
                            'inline-flex items-center rounded-md border border-neutral-30 bg-neutral-10 text-neutral-50 dark:bg-transparent',
                          )}
                        >
                          بدون اکیپ
                        </span>
                      )}
                    </td>
                    <td
                      className={cn(cellClass, 'text-caption text-neutral-70')}
                    >
                      {formatFriendshipDate(friend.friendsSince)}
                    </td>
                    <td className={cn(cellClass, lastCellPadding)}>
                      <Button
                        type="button"
                        variant="outline"
                        radius="md"
                        aria-label={`حذف ${friend.user.name} از دوستان`}
                        onClick={() => onRemoveFriend(friend)}
                        className={cn(
                          'h-7 px-3 text-caption',
                          DANGER_OUTLINE_CLASS,
                        )}
                      >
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

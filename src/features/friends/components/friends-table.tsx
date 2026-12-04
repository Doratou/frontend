import { UserPlus } from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { ErrorState } from '@/components/custom/error-state';
import { UserAvatar } from '@/components/custom/user-avatar';
import { Button } from '@/components/ui/button';
import { useFriends } from '@/features/friends/api/get-friends';
import { formatFriendshipDate } from '@/features/friends/format';
import type { Friend } from '@/features/friends/types';
import { formatNumber } from '@/utils/format';
import { DANGER_OUTLINE_CLASS } from './friend-styles';
import { FriendListSkeleton } from './friend-list-skeleton';

interface FriendsTableProps {
  onAddFriend: () => void;
  onShowSharedGroups: (friend: Friend) => void;
  onRemoveFriend: (friend: Friend) => void;
}

const headerCellClass = 'px-4 py-3 text-start text-caption font-normal';

/** Desktop friends list as a table: user, shared groups, date and actions. */
export function FriendsTable({
  onAddFriend,
  onShowSharedGroups,
  onRemoveFriend,
}: FriendsTableProps) {
  const { data, isPending, isError, error, refetch, isRefetching } =
    useFriends();

  return (
    <section
      aria-label="فهرست دوستان"
      className="min-w-0 flex-1 overflow-hidden rounded-2xl border border-primary-20 bg-card"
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
        <div className="overflow-x-auto">
          <table className="w-full min-w-136 border-collapse">
            <thead>
              <tr className="border-b border-neutral-20 bg-primary-10/60 text-neutral-70">
                <th scope="col" className={headerCellClass}>
                  کاربر
                </th>
                <th scope="col" className={headerCellClass}>
                  اکیپ مشترک
                </th>
                <th scope="col" className={headerCellClass}>
                  دوست از تاریخ
                </th>
                <th scope="col" className={headerCellClass}>
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-20">
              {data.map((friend) => (
                <tr key={friend.friendshipId}>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        name={friend.user.name}
                        avatarUrl={friend.user.avatarUrl}
                        size="lg"
                      />
                      <span className="max-w-48 truncate text-button-sm text-primary-80">
                        <bdi>{friend.user.name}</bdi>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    {friend.mutualGroupCount > 0 ? (
                      <Button
                        type="button"
                        variant="outline"
                        radius="md"
                        onClick={() => onShowSharedGroups(friend)}
                        className="h-7 px-3 text-caption"
                      >
                        {formatNumber(friend.mutualGroupCount)} اکیپ مشترک
                      </Button>
                    ) : (
                      <span className="inline-flex h-7 items-center rounded-md border border-neutral-30 bg-neutral-10 px-3 text-caption text-neutral-50 dark:bg-transparent">
                        بدون اکیپ
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-caption text-neutral-70">
                    {formatFriendshipDate(friend.friendsSince)}
                  </td>
                  <td className="px-4 py-2.5">
                    <Button
                      type="button"
                      variant="outline"
                      radius="md"
                      aria-label={`حذف ${friend.user.name} از دوستان`}
                      onClick={() => onRemoveFriend(friend)}
                      className={`h-7 px-3 text-caption ${DANGER_OUTLINE_CLASS}`}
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
  );
}

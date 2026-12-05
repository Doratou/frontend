import { useState } from 'react';
import { Plus } from 'lucide-react';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { Button } from '@/components/ui/button';
import { useRemoveFriend } from '@/features/friends/hooks/use-friend-mutations';
import type { Friend } from '@/features/friends/types';
import { AddFriendDialog } from './add-friend-dialog';
import { FriendCodeCard } from './friend-code-card';
import { FriendRequestsCard } from './friend-requests-card';
import { FriendsMobileLayout } from './friends-mobile-layout';
import { FriendsTable } from './friends-table';
import { SharedGroupsDialog } from './shared-groups-dialog';

// Keeps the friend while a dialog plays its closing animation.
interface FriendDialogTarget {
  friend: Friend;
  open: boolean;
}

function closeTarget(target: FriendDialogTarget | null) {
  return target && { ...target, open: false };
}

interface FriendsViewProps {
  currentUserId: string | null;
  friendCode: string | null;
}

export function FriendsView({ currentUserId, friendCode }: FriendsViewProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [sharedGroups, setSharedGroups] = useState<FriendDialogTarget | null>(
    null,
  );
  const [removal, setRemoval] = useState<FriendDialogTarget | null>(null);
  const removeFriend = useRemoveFriend();

  const openAddFriend = () => setIsAddOpen(true);
  const askRemoveFriend = (friend: Friend) =>
    setRemoval({ friend, open: true });
  const showSharedGroups = (friend: Friend) =>
    setSharedGroups({ friend, open: true });

  return (
    // p-4 is the mobile page margin; from md up the layout provides its own spacing.
    <div className="p-4 md:p-0">
      <div className="hidden items-start gap-4 lg:flex">
        <FriendsTable
          onAddFriend={openAddFriend}
          onShowSharedGroups={showSharedGroups}
          onRemoveFriend={askRemoveFriend}
        />
        <aside className="flex w-72 shrink-0 flex-col gap-3 xl:w-80">
          <Button
            type="button"
            size="lg"
            radius="md"
            endIcon={<Plus className="size-5" />}
            onClick={openAddFriend}
            className="w-full justify-center"
          >
            افزودن دوست
          </Button>
          <FriendCodeCard friendCode={friendCode} />
          <FriendRequestsCard direction="incoming" />
          <FriendRequestsCard direction="outgoing" />
        </aside>
      </div>

      <div className="lg:hidden">
        <FriendsMobileLayout
          friendCode={friendCode}
          onAddFriend={openAddFriend}
          onShowSharedGroups={showSharedGroups}
          onRemoveFriend={askRemoveFriend}
        />
      </div>

      <AddFriendDialog
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
        currentUserId={currentUserId}
      />

      {sharedGroups && (
        <SharedGroupsDialog
          friend={sharedGroups.friend}
          open={sharedGroups.open}
          onOpenChange={(open) => {
            if (!open) setSharedGroups(closeTarget);
          }}
        />
      )}

      {removal && (
        <ConfirmDialog
          open={removal.open}
          onOpenChange={(open) => {
            if (!open) setRemoval(closeTarget);
          }}
          title="حذف دوست"
          description={`آیا از حذف «${removal.friend.user.name}» از فهرست دوستانتان مطمئن هستید؟ پس از حذف، برای دوست شدن دوباره باید درخواست جدیدی ارسال شود.`}
          confirmLabel="حذف دوست"
          loadingText="در حال حذف…"
          tone="danger"
          isLoading={removeFriend.isPending}
          onConfirm={() =>
            removeFriend.mutate(removal.friend.friendshipId, {
              onSuccess: () => setRemoval(closeTarget),
            })
          }
        />
      )}
    </div>
  );
}

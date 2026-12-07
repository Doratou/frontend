import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRemoveFriend } from '@/features/friends/hooks/use-friend-mutations';
import type { Friend } from '@/features/friends/types';
import { AddFriendDialog } from './add-friend-dialog';
import { FriendCodeCard } from './friend-code-card';
import { FriendRequestsCard } from './friend-requests-card';
import { FriendsMobileLayout } from './friends-mobile-layout';
import { FriendsTable } from './friends-table';
import { RemoveFriendDialog } from './remove-friend-dialog';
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
    <div className="p-4 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in md:p-0">
      {/* The row is at least as tall as a full side column (add button, code card
          and two cards with three requests each), so the friends card can grow
          to that height and scroll inside after it. */}
      <div className="hidden gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:grid-rows-[minmax(41rem,auto)] xl:grid-cols-[minmax(0,1fr)_20rem]">
        <FriendsTable
          onAddFriend={openAddFriend}
          onShowSharedGroups={showSharedGroups}
          onRemoveFriend={askRemoveFriend}
        />
        <aside className="flex flex-col gap-3">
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
        <RemoveFriendDialog
          friend={removal.friend}
          open={removal.open}
          isLoading={removeFriend.isPending}
          onOpenChange={(open) => {
            if (!open) setRemoval(closeTarget);
          }}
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

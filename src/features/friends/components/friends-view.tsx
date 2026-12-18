import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMediaQuery } from '@/hooks/use-media-query';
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
  const isDesktop = useMediaQuery('(min-width: 64rem)');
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
    // Cancel the outlet's horizontal inset to match the home header edges.
    <div className="motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in md:rounded-3xl md:border md:border-primary-20 md:bg-card/65 md:p-3 md:shadow-xs">
      {isDesktop ? (
        <div className="grid grid-cols-[minmax(0,1fr)_18rem] grid-rows-[minmax(41rem,auto)] gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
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
      ) : (
        <FriendsMobileLayout
          friendCode={friendCode}
          onAddFriend={openAddFriend}
          onShowSharedGroups={showSharedGroups}
          onRemoveFriend={askRemoveFriend}
        />
      )}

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

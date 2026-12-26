import { useCallback, useMemo, useState } from 'react';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { useGroupSettings } from './use-group-settings';

export function useGroupSettingsView(
  groupId: string,
  enabled: boolean,
  currentUserId?: string,
  currentUserAvatarAttachmentId?: string | null,
) {
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [hasOpenedInvite, setHasOpenedInvite] = useState(false);

  const openInvite = useCallback(() => {
    setHasOpenedInvite(true);
    setIsInviteOpen(true);
  }, []);

  const {
    data: rawGroup,
    isLoading,
    isError,
    error,
    refetch,
  } = useGroupSettings(groupId, enabled);
  const { byMemberId: cachedMembersById } = useGroupMembersCache(groupId);

  const group = useMemo(() => {
    if (!rawGroup) return rawGroup;
    return {
      ...rawGroup,
      members: rawGroup.members.map((member) => {
        const cached = cachedMembersById.get(member.memberId);
        const avatarAttachmentId =
          member.avatarAttachmentId ??
          cached?.avatarAttachmentId ??
          (member.userId === currentUserId
            ? currentUserAvatarAttachmentId
            : null);
        const avatarSrc = member.avatarSrc ?? cached?.avatarUrl;
        if (
          avatarAttachmentId === member.avatarAttachmentId &&
          avatarSrc === member.avatarSrc
        ) {
          return member;
        }
        return { ...member, avatarAttachmentId, avatarSrc };
      }),
    };
  }, [
    rawGroup,
    cachedMembersById,
    currentUserId,
    currentUserAvatarAttachmentId,
  ]);

  const isOwner = useMemo(
    () =>
      Boolean(
        currentUserId &&
        group?.members.some(
          (member) =>
            member.userId === currentUserId && member.role === 'OWNER',
        ),
      ),
    [currentUserId, group?.members],
  );

  return {
    group,
    isOwner,
    isLoading,
    isError,
    error,
    refetch,
    isInviteOpen,
    hasOpenedInvite,
    openInvite,
    setIsInviteOpen,
  };
}

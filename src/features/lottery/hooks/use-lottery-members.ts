import { useMemo } from 'react';
import { formatFallbackMemberName } from '@/features/lottery/utils';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import type { LotteryMember } from '@/features/lottery/types';

/**
 * The group's members (shared cache including batch-resolved avatars)
 * shaped for lottery draws.
 */
export function useLotteryMembers(groupId: string) {
  const { members, status } = useGroupMembersCache(groupId);

  const data = useMemo<LotteryMember[]>(
    () =>
      members.map((member) => ({
        // Draw candidates refer to the USER ID, not to the membership ID.
        id: member.userId,
        name: member.name.trim() || formatFallbackMemberName(member.userId),
        avatarUrl: member.avatarUrl,
        fallbackAvatarUrl: member.fallbackAvatarUrl,
      })),
    [members],
  );

  return { data, status };
}

import { useMemo } from 'react';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';

export function usePollVoterAvatars(
  groupId: string,
): ReadonlyMap<string, string> {
  const { members } = useGroupMembersCache(groupId);
  return useMemo(() => {
    const urls = new Map<string, string>();
    for (const member of members) {
      if (member.avatarAttachmentId && member.avatarUrl) {
        urls.set(member.avatarAttachmentId, member.avatarUrl);
      }
    }
    return urls;
  }, [members]);
}

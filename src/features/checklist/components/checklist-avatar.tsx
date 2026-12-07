import { UserAvatar } from '@/components/custom/user-avatar';
import { useGroupId } from '@/hooks/use-group-id';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { cn } from '@/lib/utils';
import { getMemberTone } from '@/utils/member-tone';

interface ChecklistAvatarProps {
  userId: string;
  name: string;
  avatarUrl: string | null;
  className?: string;
}

export function ChecklistAvatar({
  userId,
  name,
  avatarUrl,
  className,
}: ChecklistAvatarProps) {
  const groupId = useGroupId();
  const { byUserId } = useGroupMembersCache(groupId);
  const cachedMember = byUserId.get(userId);

  const resolvedAvatarUrl =
    cachedMember?.avatarUrl ?? (avatarUrl?.trim() ? avatarUrl : undefined);

  return (
    <UserAvatar
      name={name}
      avatarUrl={resolvedAvatarUrl}
      fallbackAvatarUrl={cachedMember?.fallbackAvatarUrl}
      size="xs"
      className={cn(
        'size-5 text-[10px] font-bold text-white',
        getMemberTone(userId),
        className,
      )}
    />
  );
}

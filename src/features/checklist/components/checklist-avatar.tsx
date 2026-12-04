import { useParams } from 'react-router';
import { UserAvatar } from '@/components/custom/user-avatar';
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
  const { groupId = '' } = useParams<{ groupId: string }>();
  const { byUserId } = useGroupMembersCache(groupId);
  const cachedMember = byUserId.get(userId);

  const resolvedAvatarUrl =
    (avatarUrl?.trim() ? avatarUrl : undefined) ?? cachedMember?.avatarUrl;

  return (
    <UserAvatar
      name={name}
      avatarUrl={resolvedAvatarUrl}
      fallbackAvatarUrl={cachedMember?.fallbackAvatarUrl}
      size="xs"
      className={cn(
        'size-5 text-[10px] font-bold text-white dark:text-white',
        getMemberTone(userId),
        className,
      )}
    />
  );
}

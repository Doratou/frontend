import { UserAvatar } from '@/components/custom/user-avatar';
import { useAttachmentUrl } from '@/hooks/use-attachment-url';
import { useGroupId } from '@/hooks/use-group-id';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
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

  const directAvatarUrl =
    cachedMember?.avatarUrl ?? (avatarUrl?.trim() ? avatarUrl : undefined);
  const attachmentId = cachedMember?.avatarAttachmentId ?? null;
  const { data: resolvedAccessUrl } = useAttachmentUrl(
    directAvatarUrl ? null : attachmentId,
  );
  const fallbackAvatarUrl =
    cachedMember?.fallbackAvatarUrl ??
    (attachmentId ? getAttachmentDownloadUrl(attachmentId) : undefined);

  return (
    <UserAvatar
      name={name}
      seed={userId}
      avatarUrl={directAvatarUrl ?? resolvedAccessUrl}
      fallbackAvatarUrl={fallbackAvatarUrl}
      size="xs"
      className={cn(
        'size-5 text-[10px] font-bold text-white',
        getMemberTone(userId),
        className,
      )}
    />
  );
}

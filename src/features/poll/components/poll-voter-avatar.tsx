import {
  UserAvatar,
  type UserAvatarProps,
} from '@/components/custom/user-avatar';
import { useAttachmentUrl } from '@/hooks/use-attachment-url';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import type { PollVoter } from '../types';

export function PollVoterAvatar({
  voter,
  cachedAvatarUrl,
  size,
  className,
}: Pick<UserAvatarProps, 'size' | 'className'> & {
  voter: PollVoter;
  cachedAvatarUrl?: string;
}) {
  const { data: resolvedUrl } = useAttachmentUrl(
    cachedAvatarUrl ? null : voter.avatarAttachmentId,
  );
  const fallbackAvatarUrl = voter.avatarAttachmentId
    ? getAttachmentDownloadUrl(voter.avatarAttachmentId)
    : undefined;

  return (
    <UserAvatar
      name={voter.name}
      avatarUrl={cachedAvatarUrl ?? resolvedUrl}
      fallbackAvatarUrl={fallbackAvatarUrl}
      size={size}
      className={className}
    />
  );
}

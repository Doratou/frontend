import {
  UserAvatar,
  type UserAvatarProps,
} from '@/components/custom/user-avatar';
import type { FriendUser } from '@/features/friends/types';
import { useAttachmentUrl } from '@/hooks/use-attachment-url';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import { cn } from '@/lib/utils';

interface FriendAvatarProps {
  user: FriendUser;
  size?: UserAvatarProps['size'];
  className?: string;
}

/**
 * Avatar of another user. The picture is resolved from its attachment id, like
 * everywhere else in the app; the URL from the friendships API and the plain
 * download URL are used when the resolved one is missing or fails to load.
 */
export function FriendAvatar({ user, size, className }: FriendAvatarProps) {
  const { data: accessUrl } = useAttachmentUrl(user.avatarAttachmentId);
  const downloadUrl = user.avatarAttachmentId
    ? getAttachmentDownloadUrl(user.avatarAttachmentId)
    : null;

  const candidates = [accessUrl, user.avatarUrl, downloadUrl].filter(
    (url, index, all): url is string =>
      Boolean(url) && all.indexOf(url) === index,
  );

  return (
    <UserAvatar
      name={user.name}
      avatarUrl={candidates[0] ?? null}
      fallbackAvatarUrl={candidates[1] ?? null}
      size={size}
      className={cn('ring-2 ring-primary-20 dark:ring-primary-70', className)}
    />
  );
}

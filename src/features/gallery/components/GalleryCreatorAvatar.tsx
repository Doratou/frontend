import {
  UserAvatar,
  type UserAvatarProps,
} from '@/components/custom/user-avatar';
import type { GalleryCreator } from '@/features/gallery/types';
import { useAttachmentUrl } from '@/hooks/use-attachment-url';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';

interface GalleryCreatorAvatarProps {
  creator: GalleryCreator;
  size?: UserAvatarProps['size'];
  className?: string;
}

/** Resolves creator avatar from shared member/attachment cache with authenticated download fallback. */
export function GalleryCreatorAvatar({
  creator,
  size = 'xs',
  className,
}: GalleryCreatorAvatarProps) {
  const attachmentId = creator.avatarAttachmentId ?? null;
  const { data: resolvedAccessUrl } = useAttachmentUrl(
    creator.avatarUrl ? null : attachmentId,
  );
  const fallbackAvatarUrl =
    creator.fallbackAvatarUrl ??
    (attachmentId ? getAttachmentDownloadUrl(attachmentId) : undefined);

  return (
    <UserAvatar
      name={creator.name}
      seed={creator.id}
      avatarUrl={creator.avatarUrl ?? resolvedAccessUrl}
      fallbackAvatarUrl={fallbackAvatarUrl}
      size={size}
      className={className}
    />
  );
}

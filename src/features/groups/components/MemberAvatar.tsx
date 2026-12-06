import type React from 'react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { useAttachmentUrl } from '@/hooks/use-attachment-url';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import type { GroupHeaderMember } from './GroupHeader';

export interface MemberAvatarProps {
  member: GroupHeaderMember;
  style?: React.CSSProperties;
  className?: string;
}

export function MemberAvatar({
  member,
  style,
  className = '',
}: MemberAvatarProps) {
  const attachmentId = member.avatarAttachmentId ?? null;
  // Avoid firing per-member /attachments/:id when the group cache already provided avatarSrc.
  const { data: resolvedAccessUrl } = useAttachmentUrl(
    member.avatarSrc ? null : attachmentId,
  );

  return (
    <UserAvatar
      name={member.name ?? ''}
      avatarUrl={member.avatarSrc ?? resolvedAccessUrl}
      fallbackAvatarUrl={
        attachmentId ? getAttachmentDownloadUrl(attachmentId) : undefined
      }
      size="md"
      style={style}
      className={cn(
        'bg-secondary-70 text-[14px] font-semibold text-white dark:bg-secondary-70 dark:text-white',
        className,
      )}
    />
  );
}

export function GroupMemberStack({
  members,
  maxVisibleMembers = 3,
  onMembersClick,
  overflowSizeClass = 'h-9 w-9 text-[13px]',
}: {
  members: GroupHeaderMember[];
  maxVisibleMembers?: number;
  onMembersClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  overflowSizeClass?: string;
}) {
  const visibleMembers = members.slice(0, maxVisibleMembers);
  const extraMembersCount = members.length - maxVisibleMembers;

  return (
    <>
      {extraMembersCount > 0 && (
        <button
          type="button"
          onClick={onMembersClick}
          aria-label="مشاهده اعضای گروه در تنظیمات"
          title="مشاهده اعضای گروه در تنظیمات"
          style={{ marginRight: '-10px', zIndex: 10 }}
          className={`relative flex ${overflowSizeClass} shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#14b8a6] bg-[#ebfffd] text-xs font-bold whitespace-nowrap text-[#005249] ring-2 ring-white transition-all select-none hover:scale-110 hover:bg-[#d4f9f4] active:scale-95`}
        >
          +{formatNumber(extraMembersCount)}
        </button>
      )}

      {visibleMembers
        .slice()
        .reverse()
        .map((member, index) => {
          const isLast = index === visibleMembers.length - 1;
          const zIndex = visibleMembers.length - index + 1;
          return (
            <button
              key={member.id}
              type="button"
              onClick={onMembersClick}
              aria-label={`عضو: ${member.name || ''}`}
              title={member.name || 'مشاهده اعضا'}
              style={{
                marginRight: isLast ? '0px' : '-10px',
                zIndex,
              }}
              className="relative flex shrink-0 cursor-pointer rounded-full ring-2 ring-white transition-transform hover:scale-105 active:scale-95"
            >
              <MemberAvatar
                member={member}
                className="relative h-7 w-7 shrink-0 rounded-full select-none"
              />
            </button>
          );
        })}
    </>
  );
}

export default MemberAvatar;

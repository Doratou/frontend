import type React from 'react';
import { useState } from 'react';
import { User } from 'lucide-react';
import { useAttachmentUrl } from '@/hooks/use-attachment-url';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { getMemberTone } from '@/utils/member-tone';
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
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const attachmentId = member.avatarAttachmentId ?? null;
  const { data: resolvedAccessUrl } = useAttachmentUrl(attachmentId);

  const trimmedName = member.name?.trim() ?? '';
  const toneClass = getMemberTone(member.id);
  const candidates = [
    resolvedAccessUrl,
    member.avatarSrc,
    attachmentId ? getAttachmentDownloadUrl(attachmentId) : undefined,
  ].filter((url): url is string => Boolean(url));

  const activeUrl = candidates.find((url) => !failedUrls.includes(url));

  if (activeUrl) {
    return (
      <img
        src={activeUrl}
        alt={trimmedName}
        draggable={false}
        style={style}
        onError={() =>
          setFailedUrls((prev) =>
            prev.includes(activeUrl) ? prev : [...prev, activeUrl],
          )
        }
        className={cn(
          'relative size-8 shrink-0 rounded-full object-cover select-none',
          className,
        )}
      />
    );
  }

  if (trimmedName.length > 0) {
    const initial = trimmedName.charAt(0).toLocaleUpperCase();
    return (
      <div
        style={style}
        aria-hidden="true"
        className={cn(
          'relative flex size-8 shrink-0 items-center justify-center rounded-full text-white select-none',
          toneClass,
          className,
        )}
      >
        <span className="text-body-sm leading-none font-semibold">
          {initial}
        </span>
      </div>
    );
  }

  return (
    <div
      style={style}
      aria-hidden="true"
      className={cn(
        'relative flex size-8 shrink-0 items-center justify-center rounded-full text-white select-none',
        toneClass,
        className,
      )}
    >
      <User className="pointer-events-none size-4 stroke-2" />
    </div>
  );
}

export function GroupMemberStack({
  members,
  maxVisibleMembers = 3,
  onMembersClick,
  overflowSizeClass = 'size-8 text-caption',
  avatarSizeClass = 'size-8',
}: {
  members: GroupHeaderMember[];
  maxVisibleMembers?: number;
  onMembersClick?: () => void;
  overflowSizeClass?: string;
  avatarSizeClass?: string;
}) {
  const visibleMembers = members.slice(0, maxVisibleMembers);
  const extraMembersCount = members.length - maxVisibleMembers;

  return (
    <div className="flex items-center">
      {visibleMembers.map((member, index) => {
        const isOwner = member.isOwner || member.role === 'OWNER';
        return (
          <button
            key={member.id}
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onMembersClick?.();
            }}
            aria-label={
              isOwner
                ? `مالک اکیپ: ${member.name || ''}`
                : `عضو: ${member.name || ''}`
            }
            title={
              isOwner
                ? `${member.name || 'کاربر'} (مالک)`
                : member.name || 'مشاهده اعضا'
            }
            style={{ zIndex: isOwner ? visibleMembers.length + 1 : index + 1 }}
            className={cn(
              'group/avatar relative -ms-2 flex shrink-0 cursor-pointer rounded-full transition-transform first:ms-0 hover:z-30 hover:scale-105 focus-visible:z-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60 active:scale-95',
              isOwner
                ? 'ring-2 ring-secondary-50 dark:ring-secondary-40'
                : 'ring-2 ring-white dark:ring-card',
            )}
          >
            <MemberAvatar member={member} className={avatarSizeClass} />
            {isOwner && (
              <span
                role="tooltip"
                className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-1.5 -translate-x-1/2 rounded-md bg-primary-80 px-2 py-0.5 text-label-md font-semibold whitespace-nowrap text-white opacity-0 shadow-sm transition-opacity duration-150 group-hover/avatar:opacity-100 group-focus-visible/avatar:opacity-100"
              >
                مالک
                <span
                  aria-hidden="true"
                  className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-primary-80"
                />
              </span>
            )}
          </button>
        );
      })}

      {extraMembersCount > 0 && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onMembersClick?.();
          }}
          aria-label="مشاهده اعضای گروه در تنظیمات"
          title="مشاهده اعضای گروه در تنظیمات"
          style={{ zIndex: visibleMembers.length + 2 }}
          className={cn(
            'relative -ms-2 flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-secondary-50 bg-secondary-10 font-bold whitespace-nowrap text-secondary-80 ring-2 ring-white transition-all select-none hover:z-20 hover:scale-105 hover:bg-secondary-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60 active:scale-95 dark:ring-card',
            overflowSizeClass,
          )}
        >
          <span dir="ltr">+{formatNumber(extraMembersCount)}</span>
        </button>
      )}
    </div>
  );
}

export default MemberAvatar;

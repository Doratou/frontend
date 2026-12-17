import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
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
        'bg-secondary-70 text-[14px] font-semibold text-white',
        className,
      )}
    />
  );
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const result = items.slice();
  let state = Math.floor(seed * 2147483647) || 1;
  for (let i = result.length - 1; i > 0; i -= 1) {
    state = (state * 16807) % 2147483647;
    const j = state % (i + 1);
    const a = result[i];
    const b = result[j];
    if (a !== undefined && b !== undefined) {
      result[i] = b;
      result[j] = a;
    }
  }
  return result;
}

export function GroupMemberStack({
  members,
  maxVisibleMembers = 3,
  onMembersClick,
  overflowSizeClass = 'size-7 text-[10px]',
}: {
  members: GroupHeaderMember[];
  maxVisibleMembers?: number;
  onMembersClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  overflowSizeClass?: string;
}) {
  const [randomSeed] = useState(() => Math.random());
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const stackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectedMemberId) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        stackRef.current &&
        !stackRef.current.contains(event.target as Node)
      ) {
        setSelectedMemberId(null);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [selectedMemberId]);

  const visibleMembers = useMemo(() => {
    const owner = members.find((m) => m.isOwner);
    const nonOwners = members.filter((m) => m !== owner);
    const shuffledNonOwners = seededShuffle(nonOwners, randomSeed);
    const pickedOthers = shuffledNonOwners.slice(
      0,
      owner ? Math.max(0, maxVisibleMembers - 1) : maxVisibleMembers,
    );
    // Owner is placed last in the array (rightmost in stack) with highest default z-index.
    return owner ? [...pickedOthers, owner] : pickedOthers;
  }, [members, maxVisibleMembers, randomSeed]);

  const extraMembersCount = Math.max(0, members.length - visibleMembers.length);

  return (
    <div ref={stackRef} className="relative flex items-center">
      {extraMembersCount > 0 && (
        <button
          type="button"
          onClick={onMembersClick}
          aria-label="مشاهده اعضای گروه در تنظیمات"
          title="مشاهده اعضای گروه در تنظیمات"
          style={{ zIndex: 1 }}
          className={`relative mr-1.5 flex ${overflowSizeClass} shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#14b8a6]/65 bg-[#e6faf7] leading-none font-bold whitespace-nowrap text-[#005249] tabular-nums shadow-2xs ring-2 ring-white transition-all select-none hover:scale-105 hover:bg-[#d4f9f4] active:scale-95`}
        >
          +{formatNumber(extraMembersCount)}
        </button>
      )}

      {visibleMembers.map((member, index) => {
        const isLast = index === visibleMembers.length - 1;
        const isOwner = Boolean(member.isOwner);
        const isSelected = selectedMemberId === member.id;
        const baseZIndex = isOwner ? 20 : index + 2;
        const zIndex = isSelected ? 30 : baseZIndex;

        return (
          <button
            key={member.id}
            type="button"
            onClick={() =>
              setSelectedMemberId((prev) =>
                prev === member.id ? null : member.id,
              )
            }
            aria-label={
              isOwner
                ? `مالک: ${member.name || ''}`
                : `عضو: ${member.name || ''}`
            }
            aria-pressed={isSelected}
            style={{
              marginRight: isLast ? '0px' : '-10px',
              zIndex,
            }}
            className={cn(
              'relative flex shrink-0 cursor-pointer rounded-full transition-all select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14b8a6]',
              isOwner
                ? 'shadow-[0_0_6px_1px_rgba(1,133,118,0.38)] ring-2 ring-[#018576]'
                : 'ring-2 ring-white',
              isOwner && !isSelected && 'scale-105',
              isSelected
                ? isOwner
                  ? 'scale-115 shadow-[0_0_8px_2px_rgba(1,133,118,0.5)]'
                  : 'scale-115 shadow-md'
                : 'hover:scale-105 active:scale-95',
            )}
          >
            {isOwner && (
              <>
                <span
                  aria-hidden="true"
                  className="dorato-owner-ripple pointer-events-none absolute inset-0 -z-10 rounded-full border border-[#018576]/65 bg-[#14b8a6]/15"
                />
                <span
                  aria-hidden="true"
                  className="dorato-owner-ripple-delayed pointer-events-none absolute inset-0 -z-10 rounded-full border border-[#14b8a6]/50 bg-[#14b8a6]/10"
                />
              </>
            )}

            {isSelected && member.name && (
              <span
                dir="auto"
                className={cn(
                  'pointer-events-none absolute bottom-full z-40 mb-2 rounded-xl border border-[#14b8a6]/75 bg-white px-2.5 py-0.5 text-[11px] leading-4.5 font-bold whitespace-nowrap text-[#018576] shadow-[0_4px_14px_rgba(1,133,118,0.28)]',
                  isLast ? 'right-0' : 'left-1/2 -translate-x-1/2',
                )}
              >
                {member.name}
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-full -mt-px size-2 -translate-y-1/2 rotate-45 border-r border-b border-[#14b8a6]/75 bg-white',
                    isLast ? 'right-2.5' : 'left-1/2 -translate-x-1/2',
                  )}
                />
              </span>
            )}

            <MemberAvatar
              member={member}
              className="relative h-7 w-7 shrink-0 rounded-full select-none"
            />
          </button>
        );
      })}
    </div>
  );
}

export default MemberAvatar;

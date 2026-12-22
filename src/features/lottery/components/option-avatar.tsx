import { UserAvatar } from '@/components/custom/user-avatar';
import { cn } from '@/lib/utils';
import { getMemberTone } from '@/utils/member-tone';
import type { LotteryMember } from '@/features/lottery/types';

const SIZES = {
  xs: { avatarSize: 'xs' as const, className: 'size-6 text-caption' },
  sm: { avatarSize: 'md' as const, className: 'size-8 text-paragraph-sm' },
  md: { avatarSize: 'lg' as const, className: 'size-10 text-paragraph-md' },
  lg: { avatarSize: 'lg' as const, className: 'size-14 text-heading-5' },
};

interface OptionAvatarProps {
  member: LotteryMember;
  size?: keyof typeof SIZES;
  className?: string;
}

// Only group members have a profile; custom options render no avatar at all.
export function OptionAvatar({
  member,
  size = 'sm',
  className,
}: OptionAvatarProps) {
  const { avatarSize, className: sizeClass } = SIZES[size];
  // member.id is the USER ID, so the fallback tone matches the same person on other pages.
  return (
    <UserAvatar
      name={member.name}
      seed={member.id}
      avatarUrl={member.avatarUrl}
      fallbackAvatarUrl={member.fallbackAvatarUrl}
      size={avatarSize}
      className={cn(
        'font-bold text-white',
        getMemberTone(member.id),
        sizeClass,
        className,
      )}
    />
  );
}

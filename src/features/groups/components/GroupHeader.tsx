import {
  CalendarDays,
  Cloud,
  Crown,
  Ellipsis,
  Leaf,
  Settings,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatGroupStorage, GROUP_HEADER_LABELS } from '../constants';
import type { GroupStatus } from '../types';
import { StatusChip } from './group-settings/GroupSettingsShared';
import { GROUP_HEADER_ASSETS } from './groupHeaderAssets';
import { GroupMemberStack, MemberAvatar } from './MemberAvatar';

export interface GroupHeaderMember {
  id: string;
  name?: string;
  isOwner?: boolean;
  avatarAttachmentId?: string | null;
  avatarSrc?: string;
}

export interface GroupHeaderProps {
  title: string;
  description: string;
  status?: GroupStatus;
  statusLabel: string;
  typeLabel: string;
  isPremium?: boolean;
  bannerSrc?: string;
  groupPhotoSrc?: string;
  onGroupPhotoError?: () => void;
  members: GroupHeaderMember[];
  maxVisibleMembers?: number;
  storage?: {
    usedGb?: number;
    totalGb?: number;
    usedMib?: number;
    totalMib?: number;
  };
  creator: {
    name: string;
    avatarAttachmentId?: string | null;
    avatarSrc?: string;
  };
  dateRangeLabel: string;
  onSettingsClick?: () => void;
  onPremiumClick?: () => void;
  onMoreClick?: () => void;
  onMembersClick?: () => void;
  className?: string;
}

export function GroupHeader({
  title,
  description,
  status = 'ACTIVE',
  statusLabel,
  typeLabel,
  isPremium = false,
  bannerSrc = GROUP_HEADER_ASSETS.banner,
  groupPhotoSrc = GROUP_HEADER_ASSETS.groupPhotoSample,
  onGroupPhotoError,
  members = [],
  maxVisibleMembers = 3,
  storage,
  creator,
  dateRangeLabel,
  onSettingsClick,
  onPremiumClick,
  onMoreClick,
  onMembersClick,
  className,
}: GroupHeaderProps) {
  const storageInfo = storage ? formatGroupStorage(storage) : null;

  return (
    <header
      className={cn(
        '@container overflow-hidden rounded-[24px] border border-neutral-30 bg-white shadow-md',
        className,
      )}
    >
      <div className="relative isolate flex min-h-44 flex-wrap items-start gap-x-4 gap-y-2 bg-secondary-10 px-4 py-4 @min-[55rem]:min-h-53 @min-[55rem]:gap-x-6 @min-[55rem]:px-7 @min-[55rem]:pt-7">
        <img
          src={bannerSrc}
          alt=""
          draggable={false}
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <div className="relative shrink-0">
          <img
            src={groupPhotoSrc}
            alt=""
            onError={onGroupPhotoError}
            draggable={false}
            className={cn(
              'size-25 rounded-[20px] border-4 border-white bg-white object-cover shadow-sm ring-1 ring-secondary-60 @min-[55rem]:size-34',
              isPremium && 'ring-accent-50',
            )}
          />
          {isPremium && (
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-accent-50 px-2.5 py-0.5 text-[11px] font-bold text-white ring-2 ring-white">
              Pro
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 text-secondary-80">
          <h1 className="flex max-w-full items-center gap-2 text-xl font-bold @min-[55rem]:text-2xl">
            <Users
              aria-hidden="true"
              className="size-5 shrink-0 text-secondary-70"
            />
            <span className="truncate">{title}</span>
          </h1>
          {description && (
            <p className="max-w-full truncate text-sm">{description}</p>
          )}
          <div className="flex flex-wrap gap-1.5">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full bg-secondary-10 px-3 py-1 text-xs font-semibold',
                isPremium && 'bg-accent-10 text-accent-70',
              )}
            >
              {isPremium ? (
                <Crown aria-hidden="true" className="size-4" />
              ) : (
                <Leaf aria-hidden="true" className="size-4" />
              )}
              {typeLabel}
            </span>
            <StatusChip status={status} label={statusLabel} />
          </div>
          <div dir="ltr" className="pt-1">
            <GroupMemberStack
              members={members}
              maxVisibleMembers={maxVisibleMembers}
              onMembersClick={onMembersClick}
            />
          </div>
        </div>
        <div className="flex basis-full flex-wrap justify-end gap-2 @min-[55rem]:max-w-[35%] @min-[55rem]:basis-auto @min-[55rem]:self-end">
          {onPremiumClick && (
            <Button
              variant="outline"
              tone="accent"
              className="bg-accent-10 text-accent-70"
              startIcon={<Crown className="size-5" />}
              onClick={onPremiumClick}
            >
              {isPremium
                ? GROUP_HEADER_LABELS.premiumStatus
                : GROUP_HEADER_LABELS.premium}
            </Button>
          )}
          {onSettingsClick && (
            <Button
              variant="outline"
              tone="secondary"
              className="bg-white"
              startIcon={<Settings className="size-5" />}
              onClick={onSettingsClick}
            >
              {GROUP_HEADER_LABELS.settings}
            </Button>
          )}
          {onMoreClick && (
            <Button
              variant="outline"
              tone="secondary"
              size="icon-md"
              className="bg-white"
              aria-label={GROUP_HEADER_LABELS.moreAria}
              onClick={onMoreClick}
            >
              <Ellipsis className="size-5" />
            </Button>
          )}
        </div>
      </div>
      <div className="flex min-h-12 items-stretch divide-x divide-primary-20 border-t border-primary-20 bg-primary-10 text-xs text-primary-70 divide-x-reverse">
        {dateRangeLabel && (
          <div className="flex min-w-0 flex-1 items-center justify-center gap-2 px-3 py-2">
            <CalendarDays aria-hidden="true" className="size-5 shrink-0" />
            <span>{dateRangeLabel}</span>
          </div>
        )}
        <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5 px-3 py-2">
          <span className="shrink-0">{GROUP_HEADER_LABELS.createdBy}</span>
          <MemberAvatar
            member={{ id: creator.name, ...creator }}
            className="size-5 shrink-0"
          />
          <span className="truncate">{creator.name}</span>
        </div>
        {storageInfo && (
          <div className="flex min-w-0 flex-1 items-center justify-center gap-2 px-3 py-2">
            <Cloud aria-hidden="true" className="size-5 shrink-0" />
            <span>{storageInfo.label}</span>
            <div
              role="progressbar"
              aria-label="فضای ذخیره‌سازی مصرف‌شده"
              aria-valuenow={storageInfo.percent}
              className="hidden h-2 w-24 shrink-0 overflow-hidden rounded-full bg-primary-20 @min-[55rem]:block"
            >
              <div
                className="h-full rounded-full bg-primary-50"
                style={{ width: `${storageInfo.percent}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

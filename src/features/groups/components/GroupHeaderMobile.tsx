import {
  ArrowLeft,
  CalendarDays,
  Cloud,
  Crown,
  Ellipsis,
  Leaf,
  Menu,
  Settings,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatGroupStorage, GROUP_HEADER_LABELS } from '../constants';
import type { GroupHeaderProps } from './GroupHeader';
import { StatusChip } from './group-settings/GroupSettingsShared';
import { GROUP_HEADER_ASSETS } from './groupHeaderAssets';
import { GroupMemberStack } from './MemberAvatar';

export interface GroupHeaderMobileProps extends GroupHeaderProps {
  onBackClick?: () => void;
  onMenuClick?: () => void;
}

export function GroupHeaderMobile({
  title,
  description,
  status = 'ACTIVE',
  statusLabel,
  typeLabel,
  isPremium = false,
  bannerSrc = GROUP_HEADER_ASSETS.mobileBanner,
  groupPhotoSrc = GROUP_HEADER_ASSETS.groupPhotoSample,
  onGroupPhotoError,
  members,
  maxVisibleMembers = 3,
  storage,
  dateRangeLabel,
  onSettingsClick,
  onPremiumClick,
  onMoreClick,
  onMembersClick,
  onBackClick,
  onMenuClick,
  className,
}: GroupHeaderMobileProps) {
  const storageInfo = storage ? formatGroupStorage(storage) : null;

  return (
    <header
      className={cn(
        'overflow-hidden rounded-b-3xl border-b-2 border-neutral-30 bg-white shadow-md',
        className,
      )}
    >
      <div className="relative isolate grid gap-3.5 px-4 pt-[calc(1.25rem+env(safe-area-inset-top,0px))] pb-5 text-secondary-80">
        <img
          src={bannerSrc}
          alt=""
          draggable={false}
          className="absolute inset-0 -z-20 size-full object-cover object-left"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-b from-secondary-10/10 via-secondary-10/80 to-secondary-10/10"
        />
        <div className="flex items-center justify-between">
          <Button
            size="icon"
            tone="secondary"
            aria-label={GROUP_HEADER_LABELS.menuAria}
            onClick={onMenuClick}
          >
            <Menu className="size-6" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="border-danger-40 bg-white text-danger-50 hover:bg-danger-10"
            aria-label={GROUP_HEADER_LABELS.backAria}
            onClick={onBackClick}
          >
            <ArrowLeft className="size-6" />
          </Button>
        </div>
        <div className="flex min-w-0 items-center gap-3">
          <img
            src={groupPhotoSrc}
            alt=""
            onError={onGroupPhotoError}
            draggable={false}
            className={cn(
              'aspect-square w-1/4 max-w-24 shrink-0 rounded-[20px] border-4 border-white bg-white object-cover shadow-sm ring-1 ring-secondary-60',
              isPremium && 'ring-accent-50',
            )}
          />
          <div className="min-w-0 flex-1">
            <h1 className="line-clamp-2 text-xl leading-7 font-bold break-words">
              {title}
            </h1>
            {description && (
              <p className="mt-1 line-clamp-2 text-sm leading-5 break-words">
                {description}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            <StatusChip status={status} label={statusLabel} />
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full bg-secondary-10 px-2.5 py-1 text-[11px] font-semibold',
                isPremium && 'bg-accent-10 text-accent-70',
              )}
            >
              {isPremium ? (
                <Crown aria-hidden="true" className="size-3.5" />
              ) : (
                <Leaf aria-hidden="true" className="size-3.5" />
              )}
              {typeLabel}
            </span>
          </div>
          <div dir="ltr">
            <GroupMemberStack
              members={members}
              maxVisibleMembers={maxVisibleMembers}
              onMembersClick={onMembersClick}
              tooltipAlign="left"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onPremiumClick && (
            <Button
              variant="outline"
              tone="accent"
              className="flex-1 bg-accent-10 text-accent-70"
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
      {(dateRangeLabel || storageInfo) && (
        <div className="flex min-h-16 divide-x divide-primary-20 border-t border-primary-20 bg-primary-10 text-primary-70 divide-x-reverse">
          {dateRangeLabel && (
            <div className="flex min-w-0 flex-1 items-center justify-center gap-2 px-3 py-2 text-caption">
              <CalendarDays aria-hidden="true" className="size-5 shrink-0" />
              <span>{dateRangeLabel}</span>
            </div>
          )}
          {storageInfo && (
            <div className="grid flex-1 content-center gap-2 px-4 py-2 text-caption">
              <div className="flex items-center justify-center gap-2">
                <Cloud aria-hidden="true" className="size-5 shrink-0" />
                <span>{storageInfo.label}</span>
              </div>
              <div
                role="progressbar"
                aria-label="فضای ذخیره‌سازی مصرف‌شده"
                aria-valuenow={storageInfo.percent}
                className="h-2 overflow-hidden rounded-full bg-primary-20"
              >
                <div
                  className="h-full rounded-full bg-primary-50"
                  style={{ width: `${storageInfo.percent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

import {
  Calendar,
  Cloud,
  Crown,
  Ellipsis,
  Leaf,
  Settings,
  Users,
} from 'lucide-react';
import { formatGroupStorage, GROUP_HEADER_LABELS } from '../constants';
import type { GroupStatus } from '../types';
import { StatusChip } from './group-settings/GroupSettingsShared';
import { GROUP_HEADER_ASSETS } from './groupHeaderAssets';
import { GroupMemberStack } from './MemberAvatar';

export interface GroupHeaderMember {
  id: string;
  name?: string;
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
  className = '',
}: GroupHeaderProps) {
  const storageInfo = storage ? formatGroupStorage(storage) : null;

  return (
    <header
      style={{ direction: 'ltr' }}
      className={`relative box-border flex w-full flex-col items-center overflow-hidden rounded-[20px] border-[length:1.5px] border-[#bec0de] bg-white font-['IRANYekan','Vazirmatn',Tahoma,sans-serif] shadow-[0_6px_14px_-3px_rgba(0,0,0,0.12)] ${className}`}
    >
      <div className="relative flex h-41 w-full items-start overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden bg-white"
        >
          <img
            src={bannerSrc}
            alt=""
            draggable={false}
            className="absolute inset-0 size-full object-cover object-[0%_68%] select-none"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0)_28%,rgba(255,255,255,0.65)_46%,rgba(255,255,255,0.95)_60%,#ffffff_68%)]" />
        </div>

        <div className="absolute bottom-3 left-3 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={onSettingsClick}
            className="m-0 flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#018576] bg-white px-3 text-[#018576] transition-all hover:bg-neutral-10/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#018576]"
          >
            <span
              dir="auto"
              className="text-xs leading-5 font-medium whitespace-nowrap text-[#018576]"
            >
              {GROUP_HEADER_LABELS.settings}
            </span>
            <Settings className="pointer-events-none size-3.75 stroke-[1.8] text-[#018576]" />
          </button>

          {onPremiumClick && (
            <button
              type="button"
              onClick={onPremiumClick}
              className="m-0 flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#d0901d] bg-[#fff7ea] px-3 text-[#7f5201] transition-all hover:bg-accent-20/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d0901d]"
            >
              <span
                dir="auto"
                className="text-xs leading-5 font-medium whitespace-nowrap text-[#7f5201]"
              >
                {isPremium
                  ? GROUP_HEADER_LABELS.premiumStatus
                  : GROUP_HEADER_LABELS.premium}
              </span>
              <Crown className="pointer-events-none size-3.75 stroke-[1.8] text-[#d0901d]" />
            </button>
          )}

          {onMoreClick && (
            <button
              type="button"
              onClick={onMoreClick}
              aria-label={GROUP_HEADER_LABELS.moreAria}
              className="m-0 flex h-7 w-8.5 cursor-pointer items-center justify-center rounded-xl border border-[#018576] bg-white px-1.5 text-[#018576] transition-all hover:bg-neutral-10/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#018576]"
            >
              <Ellipsis className="pointer-events-none size-4 stroke-[1.8] text-[#018576]" />
            </button>
          )}
        </div>

        <div className="relative z-1 flex min-w-0 flex-1 flex-col items-end gap-1.5 px-4 py-3.5">
          <div className="flex max-w-full shrink-0 items-center gap-2 whitespace-nowrap">
            <h1
              dir="auto"
              className="m-0 truncate text-right text-xl leading-7.5 font-bold text-[#005249]"
            >
              {title}
            </h1>
            <div className="flex size-8.5 shrink-0 items-center justify-center rounded-xl bg-[#ebfffd] text-[#018576]">
              <Users className="pointer-events-none size-4.5 stroke-[1.8]" />
            </div>
          </div>

          <p
            dir="auto"
            className="m-0 max-w-full shrink-0 truncate text-right text-xs leading-5 font-normal text-[#005249]"
          >
            {description}
          </p>

          <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
            <StatusChip status={status} label={statusLabel} />

            <span className="flex h-6.5 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-[#14b8a6] bg-white px-2.5 py-1 text-[#005249]">
              {isPremium ? (
                <Crown className="pointer-events-none size-3.5 stroke-[1.8] text-[#d0901d]" />
              ) : (
                <Leaf className="pointer-events-none size-3.5 stroke-[1.8] text-[#14b8a6]" />
              )}
              <span
                dir="auto"
                className="text-center text-xs leading-4.5 font-medium text-[#005249]"
              >
                {typeLabel}
              </span>
            </span>
          </div>

          <div className="flex shrink-0 items-center pt-0.5 whitespace-nowrap">
            <GroupMemberStack
              members={members}
              maxVisibleMembers={maxVisibleMembers}
              onMembersClick={onMembersClick}
            />
          </div>
        </div>

        <div className="relative z-1 flex h-full w-35 shrink-0 items-start pt-4.5 pr-4.5 pb-4 pl-1.5">
          <div className="flex size-26 shrink-0 overflow-hidden rounded-2xl border border-[#14b8a6] bg-[#fcfcff] p-0.75 shadow-[0_3px_6px_-1px_rgba(0,0,0,0.10)]">
            <img
              src={groupPhotoSrc}
              alt={title}
              onError={onGroupPhotoError}
              draggable={false}
              className="size-full rounded-xl object-cover"
            />
          </div>
        </div>
      </div>

      <div className="flex h-10 w-full items-center border-t border-[#dddffb] bg-[#f5f4ff] text-[#3a3587]">
        {storageInfo && (
          <>
            <div className="flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 px-4 py-2">
              <div className="flex h-1.5 w-27.5 shrink-0 justify-end overflow-hidden rounded-xs bg-[#d7d4ff]">
                <div
                  style={{ width: `${storageInfo.percent}%` }}
                  className="h-1.5 rounded-xs bg-[#7771d9]"
                />
              </div>
              <span
                dir="auto"
                className="text-right text-xs leading-4.5 font-normal tracking-normal whitespace-nowrap text-[#3a3587]"
              >
                {storageInfo.label}
              </span>
              <Cloud className="pointer-events-none size-3.75 shrink-0 stroke-[1.8] text-[#3a3587]" />
            </div>

            <div className="h-10 w-px shrink-0 bg-[#dddffb]" />
          </>
        )}

        <div className="flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 px-4 py-2">
          <span
            dir="auto"
            className="text-right text-xs leading-4.5 font-medium tracking-normal whitespace-nowrap text-[#3a3587]"
          >
            {creator.name}
          </span>
          <span
            dir="auto"
            className="text-right text-xs leading-4.5 font-normal tracking-normal whitespace-nowrap text-[#3a3587]"
          >
            {GROUP_HEADER_LABELS.createdBy}
          </span>
        </div>

        <div className="h-10 w-px shrink-0 bg-neutral-20" />

        <div className="flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 px-4 py-2">
          <span
            dir="auto"
            className="text-right text-xs leading-4.5 font-medium tracking-normal whitespace-nowrap text-[#3a3587]"
          >
            {dateRangeLabel}
          </span>
          <Calendar className="pointer-events-none size-3.75 shrink-0 stroke-[1.8] text-[#3a3587]" />
        </div>
      </div>
    </header>
  );
}

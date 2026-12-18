import {
  ArrowLeft,
  Crown,
  Ellipsis,
  Leaf,
  Menu,
  SlidersHorizontal,
} from 'lucide-react';
import { GROUP_HEADER_LABELS } from '../constants';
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
  members = [],
  maxVisibleMembers = 3,
  onSettingsClick,
  onPremiumClick,
  onMoreClick,
  onMembersClick,
  onBackClick,
  onMenuClick,
  className = '',
}: GroupHeaderMobileProps) {
  return (
    <header
      style={{ direction: 'ltr' }}
      className={`relative box-border flex w-full flex-col items-center overflow-hidden rounded-b-[24px] border-b border-[#bec0de] bg-white font-['IRANYekan','Vazirmatn',Tahoma,sans-serif] shadow-[0_6px_16px_-4px_rgba(0,0,0,0.10)] ${className}`}
    >
      {/* Hero Banner & Centered Identity */}
      <div
        style={{ paddingTop: 'calc(14px + env(safe-area-inset-top, 0px))' }}
        className="relative flex w-full flex-col items-center overflow-hidden px-4 pb-4"
      >
        {/* Full-bleed banner background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-52 overflow-hidden"
        >
          <img
            src={bannerSrc}
            alt=""
            draggable={false}
            className="size-full object-cover object-center select-none"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0)_36%,rgba(255,255,255,0.52)_64%,rgba(255,255,255,0.9)_82%,#ffffff_93%)]" />
        </div>

        {/* Top navigation row */}
        <div className="relative z-1 flex w-full items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackClick}
              aria-label={GROUP_HEADER_LABELS.backAria}
              className="m-0 flex size-9.5 cursor-pointer items-center justify-center rounded-xl border border-white/75 bg-white/85 text-[#d93a3f] shadow-xs backdrop-blur-md transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d93a3f]"
            >
              <ArrowLeft className="pointer-events-none size-5 stroke-[1.9]" />
            </button>

            <button
              type="button"
              onClick={onSettingsClick}
              aria-label={GROUP_HEADER_LABELS.settings}
              className="m-0 flex h-9.5 cursor-pointer items-center gap-1.5 rounded-full border border-white/80 bg-white/95 px-3.5 text-[#005249] shadow-sm backdrop-blur-md transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#018576]"
            >
              <span
                dir="auto"
                className="text-xs leading-5 font-semibold whitespace-nowrap text-[#005249]"
              >
                {GROUP_HEADER_LABELS.settings}
              </span>
              <SlidersHorizontal className="pointer-events-none size-4 stroke-[1.9] text-[#018576]" />
            </button>
          </div>

          <button
            type="button"
            onClick={onMenuClick}
            aria-label={GROUP_HEADER_LABELS.menuAria}
            className="m-0 flex size-10 cursor-pointer items-center justify-center rounded-[14px] border-0 bg-[#018576] text-white shadow-[0_4px_10px_-2px_rgba(1,133,118,0.35)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#018576]"
          >
            <Menu className="pointer-events-none size-5 stroke-[2]" />
          </button>
        </div>

        {/* Centered Group Photo */}
        <div className="relative z-1 mt-4 mb-3.5 shrink-0">
          <div
            className={`flex size-23 overflow-hidden rounded-[22px] border-2 border-white bg-white p-1 shadow-[0_8px_22px_-4px_rgba(0,82,73,0.18)] ${
              isPremium ? 'ring-2 ring-[#d0901d]' : 'ring-1 ring-[#14b8a6]/35'
            }`}
          >
            <img
              src={groupPhotoSrc}
              alt={title}
              onError={onGroupPhotoError}
              draggable={false}
              className="size-full rounded-[16px] object-cover"
            />
          </div>
          {isPremium && (
            <span className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center rounded-full bg-[#d0901d] px-2.5 py-0.5 text-[11px] leading-4 font-bold whitespace-nowrap text-white shadow-xs ring-2 ring-white">
              Pro
            </span>
          )}
        </div>

        {/* Centered Title & Description */}
        <div className="relative z-1 flex w-full max-w-xs flex-col items-center gap-1 text-center">
          <h1
            dir="auto"
            className="m-0 w-full text-center text-lg leading-7 font-bold text-[#005249]"
          >
            {title}
          </h1>
          {description && (
            <p
              dir="auto"
              className="m-0 line-clamp-2 w-full text-center text-xs leading-5 font-normal text-[#005249]/80"
            >
              {description}
            </p>
          )}
        </div>

        {/* Centered Status & Plan Chips */}
        <div
          dir="rtl"
          className="relative z-1 mt-2.5 flex flex-wrap items-center justify-center gap-2"
        >
          <StatusChip status={status} label={statusLabel} />

          <span
            className={`inline-flex h-6.5 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-semibold ${
              isPremium
                ? 'bg-[#fff3d6] text-[#996300]'
                : 'bg-[#e6faf7] text-[#006b5f]'
            }`}
          >
            {isPremium ? (
              <Crown className="pointer-events-none size-3.5 shrink-0 stroke-[1.9] text-[#d0901d]" />
            ) : (
              <Leaf className="pointer-events-none size-3.5 shrink-0 stroke-[1.9] text-[#018576]" />
            )}
            <span dir="auto">{typeLabel}</span>
          </span>
        </div>

        {/* Divider + Members & Actions Row */}
        <div className="relative z-1 mt-3.5 flex w-full items-center justify-between gap-2 border-t border-neutral-20/80 pt-3">
          <div className="flex min-w-0 items-center">
            <GroupMemberStack
              members={members}
              maxVisibleMembers={maxVisibleMembers}
              onMembersClick={onMembersClick}
            />
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {onPremiumClick && (
              <button
                type="button"
                onClick={onPremiumClick}
                className="m-0 flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#d0901d] bg-[#fff7ea] px-2.5 text-[#7f5201] transition-colors hover:bg-accent-20/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d0901d]"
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
                className="m-0 flex h-8 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#018576] bg-white px-2 text-[#018576] transition-colors hover:bg-neutral-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#018576]"
              >
                <Ellipsis className="pointer-events-none size-4 stroke-[1.8] text-[#018576]" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

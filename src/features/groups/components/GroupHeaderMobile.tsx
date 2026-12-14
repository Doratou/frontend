import {
  ArrowLeft,
  Cloud,
  Crown,
  Ellipsis,
  Leaf,
  Menu,
  SlidersHorizontal,
} from 'lucide-react';
import type { GroupMobileHeaderMode } from '../banner-presets';
import { formatGroupStorage, GROUP_HEADER_LABELS } from '../constants';
import type { GroupHeaderProps } from './GroupHeader';
import { StatusChip } from './group-settings/GroupSettingsShared';
import { GROUP_HEADER_ASSETS } from './groupHeaderAssets';
import { GroupMemberStack } from './MemberAvatar';

export interface GroupHeaderMobileProps extends GroupHeaderProps {
  mode?: GroupMobileHeaderMode;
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
  mode = 'centered',
  bannerSrc = GROUP_HEADER_ASSETS.mobileBanner,
  groupPhotoSrc = GROUP_HEADER_ASSETS.groupPhotoSample,
  onGroupPhotoError,
  members = [],
  maxVisibleMembers = 3,
  storage,
  onSettingsClick,
  onPremiumClick,
  onMoreClick,
  onMembersClick,
  onBackClick,
  onMenuClick,
  className = '',
}: GroupHeaderMobileProps) {
  const storageInfo = storage ? formatGroupStorage(storage) : null;

  if (mode === 'card') {
    return (
      <header
        style={{ direction: 'ltr' }}
        className={`relative box-border flex w-full flex-col pb-1 font-['IRANYekan','Vazirmatn',Tahoma,sans-serif] ${className}`}
      >
        {/* Top Full-Bleed Banner */}
        <div
          style={{ paddingTop: 'calc(14px + env(safe-area-inset-top, 0px))' }}
          className="relative h-36 w-full overflow-hidden px-4"
        >
          <img
            src={bannerSrc}
            alt=""
            draggable={false}
            className="pointer-events-none absolute inset-0 size-full object-cover object-center select-none"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0)_55%,rgba(255,255,255,0.75)_100%)]"
          />

          {/* Top Floating Controls */}
          <div className="relative z-1 flex w-full items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onBackClick}
                aria-label={GROUP_HEADER_LABELS.backAria}
                className="m-0 flex size-9.5 cursor-pointer items-center justify-center rounded-full border border-white/80 bg-white/95 text-[#d93a3f] shadow-sm backdrop-blur-md transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d93a3f]"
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
        </div>

        {/* Overlapping Floating White Card */}
        <div className="relative z-10 mx-3 -mt-15 flex flex-col rounded-[24px] border border-[#bec0de]/55 bg-white p-4 shadow-[0_10px_28px_-8px_rgba(0,82,73,0.14)]">
          {/* Avatar + Title & Description */}
          <div dir="rtl" className="flex items-center gap-3">
            <div className="relative shrink-0">
              <div
                className={`flex size-16 overflow-hidden rounded-full border-2 bg-white p-0.5 shadow-xs ${
                  isPremium ? 'border-[#d0901d]' : 'border-[#14b8a6]'
                }`}
              >
                <img
                  src={groupPhotoSrc}
                  alt={title}
                  onError={onGroupPhotoError}
                  draggable={false}
                  className="size-full rounded-full object-cover"
                />
              </div>
              {isPremium && (
                <span className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-full bg-[#d0901d] px-1.5 py-0.25 text-[9px] leading-3.5 font-bold whitespace-nowrap text-white shadow-xs ring-2 ring-white">
                  <Crown className="size-2.5 stroke-[2.2]" />
                  Pro
                </span>
              )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-right">
              <h1
                dir="auto"
                className="m-0 line-clamp-2 text-base leading-6 font-bold text-[#005249]"
              >
                {title}
              </h1>
              {description && (
                <p
                  dir="auto"
                  className="m-0 line-clamp-2 text-xs leading-5 font-normal text-[#005249]/75"
                >
                  {description}
                </p>
              )}
            </div>
          </div>

          {/* Status & Plan Pills */}
          <div
            dir="rtl"
            className="mt-3 flex flex-wrap items-center gap-1.5"
          >
            <StatusChip status={status} label={statusLabel} />

            <span
              className={`inline-flex h-6.5 items-center justify-center gap-1.5 rounded-full border px-2.5 text-xs font-medium ${
                isPremium
                  ? 'border-[#d0901d]/40 bg-[#fff7ea] text-[#7f5201]'
                  : 'border-[#14b8a6]/50 bg-[#ebfffd] text-[#005249]'
              }`}
            >
              {isPremium ? (
                <Crown className="pointer-events-none size-3.5 stroke-[1.8] text-[#d0901d]" />
              ) : (
                <Leaf className="pointer-events-none size-3.5 stroke-[1.8] text-[#14b8a6]" />
              )}
              <span dir="auto">{typeLabel}</span>
            </span>
          </div>

          {/* Members & Premium Action Row */}
          <div className="mt-3 flex w-full items-center justify-between gap-2 border-t border-neutral-20/75 pt-3">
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
                  className="m-0 flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#d0901d]/60 bg-[#fff7ea] px-3 text-[#7f5201] transition-colors hover:bg-accent-20/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d0901d]"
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
                  className="m-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#018576]/60 bg-white text-[#018576] transition-colors hover:bg-neutral-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#018576]"
                >
                  <Ellipsis className="pointer-events-none size-4 stroke-[1.8] text-[#018576]" />
                </button>
              )}
            </div>
          </div>

          {/* Storage Bar Box */}
          {storageInfo && (
            <div
              dir="rtl"
              className="mt-3 flex w-full items-center justify-between gap-3 rounded-2xl border border-[#dddffb] bg-[#f5f4ff]/80 px-3.5 py-2.5 text-[#3a3587]"
            >
              <div className="flex shrink-0 items-center gap-1.5">
                <Cloud className="pointer-events-none size-3.75 shrink-0 stroke-[1.8] text-[#3a3587]" />
                <span
                  dir="auto"
                  className="text-xs leading-4.5 font-normal whitespace-nowrap text-[#3a3587]"
                >
                  {storageInfo.label}
                </span>
              </div>

              <div className="flex h-1.5 max-w-40 flex-1 items-center overflow-hidden rounded-full bg-[#d7d4ff]">
                <div
                  style={{ width: `${storageInfo.percent}%` }}
                  className="h-full rounded-full bg-[#7771d9]"
                />
              </div>
            </div>
          )}
        </div>
      </header>
    );
  }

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
        <div className="relative z-1 flex w-full items-center justify-between">
          <button
            type="button"
            onClick={onBackClick}
            aria-label={GROUP_HEADER_LABELS.backAria}
            className="m-0 flex size-9.5 cursor-pointer items-center justify-center rounded-xl border border-white/75 bg-white/85 text-[#d93a3f] shadow-xs backdrop-blur-md transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d93a3f]"
          >
            <ArrowLeft className="pointer-events-none size-5 stroke-[1.9]" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSettingsClick}
              aria-label={GROUP_HEADER_LABELS.settings}
              className="m-0 flex size-10 cursor-pointer items-center justify-center rounded-[14px] border-0 bg-[#018576] text-white shadow-[0_4px_10px_-2px_rgba(1,133,118,0.35)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#018576]"
            >
              <SlidersHorizontal className="pointer-events-none size-5 stroke-[2]" />
            </button>

            <button
              type="button"
              onClick={onMenuClick}
              aria-label={GROUP_HEADER_LABELS.menuAria}
              className="m-0 flex size-10 cursor-pointer items-center justify-center rounded-[14px] border-0 bg-[#018576] text-white shadow-[0_4px_10px_-2px_rgba(1,133,118,0.35)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#018576]"
            >
              <Menu className="pointer-events-none size-5 stroke-[2]" />
            </button>
          </div>
        </div>

        {/* Centered Group Photo */}
        <div className="relative z-1 mt-1 mb-3 flex size-23 shrink-0 overflow-hidden rounded-[22px] border-2 border-white bg-white p-1 shadow-[0_8px_22px_-4px_rgba(0,82,73,0.18)] ring-1 ring-[#14b8a6]/35">
          <img
            src={groupPhotoSrc}
            alt={title}
            onError={onGroupPhotoError}
            draggable={false}
            className="size-full rounded-[16px] object-cover"
          />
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
        <div className="relative z-1 mt-2.5 flex flex-wrap items-center justify-center gap-2">
          <StatusChip status={status} label={statusLabel} />

          <span className="inline-flex h-6.5 items-center justify-center gap-1.5 rounded-full border border-[#14b8a6]/70 bg-white/95 px-2.5 text-xs font-medium text-[#005249]">
            <span dir="auto">{typeLabel}</span>
            {isPremium ? (
              <Crown className="pointer-events-none size-3.5 stroke-[1.8] text-[#d0901d]" />
            ) : (
              <Leaf className="pointer-events-none size-3.5 stroke-[1.8] text-[#14b8a6]" />
            )}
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

      {/* Footer Meta Bar */}
      {storageInfo && (
        <div
          dir="rtl"
          className="flex w-full items-center justify-between gap-3 overflow-hidden border-t border-[#dddffb] bg-[#f5f4ff] px-4 py-2.5 text-[#3a3587]"
        >
          <div className="flex shrink-0 items-center gap-1.5">
            <Cloud className="pointer-events-none size-3.75 shrink-0 stroke-[1.8] text-[#3a3587]" />
            <span
              dir="auto"
              className="text-xs leading-4.5 font-normal whitespace-nowrap text-[#3a3587]"
            >
              {storageInfo.label}
            </span>
          </div>

          <div className="flex h-1.5 max-w-44 flex-1 items-center overflow-hidden rounded-full bg-[#d7d4ff]">
            <div
              style={{ width: `${storageInfo.percent}%` }}
              className="h-full rounded-full bg-[#7771d9]"
            />
          </div>
        </div>
      )}
    </header>
  );
}

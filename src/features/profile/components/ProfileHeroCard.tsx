import { useEffect, useMemo, useRef, useState } from 'react';
import { Popover } from '@base-ui/react/popover';
import {
  BadgeCheck,
  Camera,
  Check,
  Copy,
  RefreshCw,
  Share2,
  Shield,
  User,
  X,
} from 'lucide-react';
import { differenceInMonths } from 'date-fns-jalali';
import doratoCoinIcon from '@/assets/profile/dorato-coin.png';
import friendInviteIcon from '@/assets/profile/friend-invite.webp';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { useMediaQuery } from '@/hooks/use-media-query';
import {
  getAvatarPresetById,
  getDeterministicPresetForSeed,
} from '@/lib/avatar-presets';
import { inIran, iranTimeZone } from '@/lib/persian-date';
import { cn } from '@/lib/utils';
import { copyToClipboard } from '@/utils/clipboard';
import { formatNumber, toPersianDigits } from '@/utils/format';
import { canNativeShare, shareContent } from '@/utils/share';
import { PROFILE_AVATAR_MAX_BYTES, PROFILE_ROLE_LABELS } from '../schemas';
import type { ProfileRole } from '../types';
import { ProfileAuroraBanner } from './ProfileAuroraBanner';

export interface ProfileHeroCardProps {
  displayName: string;
  role: ProfileRole;
  joinedAtMs: number | null;
  avatarUrl?: string | null;
  fallbackAvatarUrl?: string | null;
  avatarSeed: string;
  avatarPresetId?: string | null;
  friendCode: string | null;
  isUploadingAvatar?: boolean;
  isRegeneratingFriendCode?: boolean;
  walletBalance?: number;
  avatarInputRef?: React.RefObject<HTMLInputElement | null>;
  onAvatarChange: (file: File) => void;
  onOpenAvatarPicker?: () => void;
  onRefreshFriendCode: () => void;
  onIncreaseTokens?: () => void;
}

const ROLE_ICONS: Record<ProfileRole, typeof User> = {
  USER: User,
  ADMIN: Shield,
};

const PERSIAN_MONTH_YEAR = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  timeZone: iranTimeZone,
  month: 'long',
  year: 'numeric',
});

function formatPersianMonthYear(date: Date): string {
  const parts = PERSIAN_MONTH_YEAR.formatToParts(date);
  const month = parts.find((p) => p.type === 'month')?.value;
  const year = parts.find((p) => p.type === 'year')?.value;
  if (month && year) {
    return `${month} ${year}`;
  }
  return PERSIAN_MONTH_YEAR.format(date);
}

function getFriendshipMilestone(joinedAtMs: number | null) {
  if (joinedAtMs === null) {
    return {
      monthYear: null,
      subtitle: 'همراه دوراتو',
    };
  }

  const joinedDate = inIran(new Date(joinedAtMs));
  const now = inIran();
  const totalMonths = Math.max(0, differenceInMonths(now, joinedDate));
  const monthYear = formatPersianMonthYear(joinedDate);

  if (totalMonths >= 12) {
    const years = Math.floor(totalMonths / 12);
    return {
      monthYear,
      subtitle: `بیش از ${formatNumber(years)} سال خاطره مشترک`,
    };
  }

  if (totalMonths >= 3) {
    return {
      monthYear,
      subtitle: `${formatNumber(totalMonths)} ماه خاطره مشترک`,
    };
  }

  return {
    monthYear,
    subtitle: 'آغاز یک همراهی تازه',
  };
}

function formatFriendCodeDisplay(code: string | null): string {
  if (!code) return '—';
  return /^\d+$/.test(code) ? toPersianDigits(code) : code;
}

export function ProfileHeroCard({
  displayName,
  role,
  joinedAtMs,
  avatarUrl,
  fallbackAvatarUrl,
  avatarSeed,
  avatarPresetId,
  friendCode,
  isUploadingAvatar = false,
  isRegeneratingFriendCode = false,
  walletBalance,
  avatarInputRef,
  onAvatarChange,
  onOpenAvatarPicker,
  onRefreshFriendCode,
  onIncreaseTokens,
}: ProfileHeroCardProps) {
  const internalInputRef = useRef<HTMLInputElement>(null);
  const inputRef = avatarInputRef ?? internalInputRef;

  const [failedAvatarUrls, setFailedAvatarUrls] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [spinCount, setSpinCount] = useState(0);
  const [confirmRefreshOpen, setConfirmRefreshOpen] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const isDesktop = useMediaQuery('(min-width: 640px)');

  const activeAvatarUrl =
    avatarUrl && !failedAvatarUrls.includes(avatarUrl)
      ? avatarUrl
      : fallbackAvatarUrl && !failedAvatarUrls.includes(fallbackAvatarUrl)
        ? fallbackAvatarUrl
        : null;
  const fallbackPreset =
    getAvatarPresetById(avatarPresetId) ??
    getDeterministicPresetForSeed(avatarSeed);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const roleLabel = PROFILE_ROLE_LABELS[role];
  const RoleIcon = ROLE_ICONS[role];
  const milestone = useMemo(
    () => getFriendshipMilestone(joinedAtMs),
    [joinedAtMs],
  );

  const handleCopyCode = async () => {
    if (!friendCode) return;
    const ok = await copyToClipboard(friendCode);
    if (!ok) {
      toast.error('کپی کد دوستی انجام نشد.');
      return;
    }
    setCopied(true);
    toast.success('کد دوستی کپی شد.');
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const handleShareCode = async () => {
    if (!friendCode) return;
    const text = `کد دوستی من در دوراتو: ${friendCode}`;
    const result = await shareContent(
      {
        title: 'کد دوستی دوراتو',
        text,
      },
      friendCode,
    );
    if (result === 'copied') {
      toast.success('کد دوستی کپی شد.');
    } else if (result === 'failed') {
      toast.error('اشتراک‌گذاری کد دوستی انجام نشد.');
    }
  };

  const handleRefreshCode = () => {
    setSpinCount((count) => count + 1);
    onRefreshFriendCode();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('لطفاً یک فایل تصویری معتبر انتخاب کنید.');
      return;
    }
    if (file.size > PROFILE_AVATAR_MAX_BYTES) {
      toast.error('حجم تصویر باید کمتر از ۵ مگابایت باشد.');
      return;
    }
    onAvatarChange(file);
  };

  return (
    <section
      aria-label="اطلاعات اصلی پروفایل"
      className="relative flex flex-col overflow-hidden rounded-[20px] border border-primary-20/80 bg-white shadow-[0_4px_18px_rgba(58,53,135,0.05)] transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(58,53,135,0.08)] md:border-white"
    >
      <ProfileAuroraBanner />

      {/* Overlapping Avatar Ring */}
      <div className="absolute start-4 top-[19px] z-10 flex size-[88px] items-center justify-center rounded-full bg-white p-1 shadow-[0_5px_12px_rgba(36,31,94,0.18)] sm:start-6 sm:top-[39px] sm:size-[104px] sm:shadow-[0_6px_14px_rgba(36,31,94,0.18)]">
        <div className="flex size-full items-center justify-center overflow-hidden rounded-full bg-white">
          {activeAvatarUrl ? (
            <img
              src={activeAvatarUrl}
              alt={displayName}
              width={96}
              height={96}
              draggable={false}
              onError={() =>
                setFailedAvatarUrls((prev) =>
                  prev.includes(activeAvatarUrl)
                    ? prev
                    : [...prev, activeAvatarUrl],
                )
              }
              className="size-full object-cover"
            />
          ) : (
            <img
              src={fallbackPreset.src}
              alt={displayName}
              width={96}
              height={96}
              draggable={false}
              className="size-full object-cover select-none"
            />
          )}
        </div>
      </div>

      {/* Avatar Picker Trigger & Hidden Upload Input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="تغییر تصویر پروفایل"
      />
      <button
        type="button"
        disabled={isUploadingAvatar}
        onClick={() =>
          onOpenAvatarPicker ? onOpenAvatarPicker() : inputRef.current?.click()
        }
        aria-label="انتخاب یا تغییر تصویر پروفایل"
        className="absolute start-[76px] top-[79px] z-20 flex size-[30px] cursor-pointer touch-manipulation items-center justify-center rounded-full border border-primary-20 bg-white text-primary-60 shadow-sm transition-[background-color,transform] hover:scale-105 hover:bg-primary-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 disabled:cursor-not-allowed disabled:opacity-75 sm:start-[96px] sm:top-[111px] sm:size-[34px] sm:border-[3px] sm:border-white sm:bg-primary-60 sm:text-white sm:hover:bg-primary-70"
      >
        {isUploadingAvatar ? (
          <Spinner aria-hidden="true" className="size-3.5 text-current" />
        ) : (
          <Camera aria-hidden="true" className="size-3.5 sm:size-4" />
        )}
      </button>

      {/* Mobile Token Balance Badge */}
      {typeof walletBalance === 'number' && (
        <button
          type="button"
          onClick={onIncreaseTokens}
          aria-label={`موجودی: ${formatNumber(walletBalance)} توکن`}
          className="absolute end-3.5 top-[56px] z-20 inline-flex cursor-pointer touch-manipulation items-center gap-2 rounded-full border border-primary-20/80 bg-white/95 py-1 ps-3 pe-1.5 text-xs font-extrabold text-primary-80 shadow-[0_4px_14px_rgba(36,31,94,0.14)] backdrop-blur-sm transition-[background-color,transform] hover:bg-primary-10/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-97 sm:end-6 sm:top-[82px] lg:hidden"
        >
          <span className="tabular-nums">
            {formatNumber(walletBalance)} توکن
          </span>
          <img
            src={doratoCoinIcon}
            alt=""
            aria-hidden="true"
            width={24}
            height={24}
            className="size-6 shrink-0 rounded-full object-contain drop-shadow-[0_1px_3px_rgba(107,70,8,0.35)]"
          />
        </button>
      )}

      {/* Hero Body */}
      <div className="relative z-10 flex flex-col gap-3 px-4 pt-[116px] pb-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:ps-[138px] sm:pe-6 sm:pt-[118px] sm:pb-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="max-w-full truncate text-heading-mobile-2 leading-8 font-bold text-primary-80 sm:text-heading-3 sm:leading-[36px]">
              <bdi>{displayName}</bdi>
            </h2>
            <span className="inline-flex h-6 shrink-0 items-center justify-center gap-1 rounded-md bg-primary-10 px-2 text-caption font-semibold text-primary-70 sm:h-8 sm:gap-1.5 sm:rounded-[8px] sm:border-[1.5px] sm:border-primary-60 sm:px-3 sm:text-primary-60">
              <RoleIcon
                aria-hidden="true"
                className="size-3.5 shrink-0 sm:size-4"
              />
              <span>{roleLabel}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-caption leading-[18px] text-neutral-70 sm:gap-x-2">
            {milestone.monthYear && (
              <span className="inline-flex items-center gap-1">
                <RoleIcon
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-neutral-60 sm:hidden"
                />
                <span>عضو از {milestone.monthYear}</span>
              </span>
            )}
            {milestone.monthYear && (
              <span aria-hidden="true" className="text-neutral-40">
                •
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <BadgeCheck
                aria-hidden="true"
                className="size-3.5 shrink-0 fill-primary-60 text-white"
              />
              <span>{milestone.subtitle}</span>
            </span>
          </div>
        </div>

        {/* Friend Code Pill */}
        <div className="flex w-full shrink-0 items-center justify-between gap-3 rounded-[16px] border border-primary-20 bg-primary-10/45 py-2.5 ps-3.5 pe-2.5 sm:w-auto sm:min-w-[17rem] sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={friendInviteIcon}
              alt=""
              aria-hidden="true"
              width={44}
              height={44}
              className="size-10 shrink-0 object-contain drop-shadow-[0_4px_10px_rgba(20,184,166,0.2)] sm:size-11"
            />
            <div className="flex min-w-0 flex-col gap-0.5 text-start">
              <span className="text-caption whitespace-nowrap text-neutral-70">
                کد دوستی شما
              </span>
              <span className="truncate text-sm font-bold tracking-wide text-primary-80 tabular-nums md:text-[15px]">
                <bdi dir="ltr">{formatFriendCodeDisplay(friendCode)}</bdi>
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="icon-md"
              disabled={!friendCode}
              onClick={() => void handleCopyCode()}
              aria-label="کپی کد دوستی"
              className={cn(
                'size-9 cursor-pointer touch-manipulation rounded-xl border-primary-20 bg-white text-primary-70 transition-all hover:bg-primary-10 active:scale-95',
                copied && 'border-success-50 bg-success-10 text-success-50',
              )}
            >
              {copied ? (
                <Check aria-hidden="true" className="size-4" />
              ) : (
                <Copy aria-hidden="true" className="size-4" />
              )}
            </Button>

            {canNativeShare() && (
              <Button
                type="button"
                variant="outline"
                size="icon-md"
                disabled={!friendCode}
                onClick={() => void handleShareCode()}
                aria-label="اشتراک‌گذاری کد دوستی"
                className="size-9 cursor-pointer touch-manipulation rounded-xl border-primary-20 bg-white text-primary-70 transition-all hover:bg-primary-10 active:scale-95"
              >
                <Share2 aria-hidden="true" className="size-4" />
              </Button>
            )}

            {isDesktop ? (
              <Popover.Root
                open={confirmRefreshOpen}
                onOpenChange={setConfirmRefreshOpen}
              >
                <Popover.Trigger
                  disabled={isRegeneratingFriendCode}
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-md"
                      disabled={isRegeneratingFriendCode}
                      aria-label="تولید کد دوستی جدید"
                      className="size-9 cursor-pointer touch-manipulation rounded-xl border-primary-20 bg-white text-primary-70 transition-all hover:bg-primary-10 active:scale-95"
                    >
                      <RefreshCw
                        aria-hidden="true"
                        style={
                          !isRegeneratingFriendCode && spinCount > 0
                            ? { transform: `rotate(${spinCount * 360}deg)` }
                            : undefined
                        }
                        className={cn(
                          'size-4 transition-transform duration-500 motion-reduce:transition-none',
                          isRegeneratingFriendCode &&
                            'animate-spin motion-reduce:animate-none',
                        )}
                      />
                    </Button>
                  }
                />

                <Popover.Portal>
                  <Popover.Positioner
                    side="top"
                    align="center"
                    sideOffset={10}
                    collisionPadding={12}
                    className="z-50"
                  >
                    <Popover.Popup
                      dir="rtl"
                      className="w-56 origin-(--transform-origin) rounded-2xl border border-primary-20 bg-white/95 p-3 text-start shadow-[0_10px_28px_-6px_rgba(58,53,135,0.22)] outline-hidden backdrop-blur-md transition-[opacity,transform] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0"
                    >
                      <Popover.Arrow className="data-[side=bottom]:-top-2 data-[side=bottom]:rotate-180 data-[side=top]:-bottom-2">
                        <svg
                          width="14"
                          height="8"
                          viewBox="0 0 14 8"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M0 0L7 7L14 0"
                            className="fill-white stroke-primary-20"
                            strokeWidth="1.2"
                          />
                        </svg>
                      </Popover.Arrow>
                      <p className="text-caption font-bold text-primary-80">
                        کد دوستی تغییر کند؟
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-neutral-60">
                        کد قبلی شما دیگر قابل استفاده نخواهد بود.
                      </p>
                      <div className="mt-2.5 flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          radius="lg"
                          onClick={() => setConfirmRefreshOpen(false)}
                          className="h-7.5 cursor-pointer px-3 text-caption"
                        >
                          انصراف
                        </Button>
                        <Button
                          type="button"
                          radius="lg"
                          onClick={() => {
                            setConfirmRefreshOpen(false);
                            handleRefreshCode();
                          }}
                          className="h-7.5 cursor-pointer px-3 text-caption"
                        >
                          بله، تغییر بده
                        </Button>
                      </div>
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-md"
                  disabled={isRegeneratingFriendCode}
                  onClick={() => setConfirmRefreshOpen(true)}
                  aria-label="تولید کد دوستی جدید"
                  className="size-9 cursor-pointer touch-manipulation rounded-xl border-primary-20 bg-white text-primary-70 transition-all hover:bg-primary-10 active:scale-95"
                >
                  <RefreshCw
                    aria-hidden="true"
                    style={
                      !isRegeneratingFriendCode && spinCount > 0
                        ? { transform: `rotate(${spinCount * 360}deg)` }
                        : undefined
                    }
                    className={cn(
                      'size-4 transition-transform duration-500 motion-reduce:transition-none',
                      isRegeneratingFriendCode &&
                        'animate-spin motion-reduce:animate-none',
                    )}
                  />
                </Button>

                <Dialog
                  open={confirmRefreshOpen}
                  onOpenChange={setConfirmRefreshOpen}
                >
                  <DialogContent className="max-w-md rounded-2xl max-sm:top-auto max-sm:right-0 max-sm:bottom-0 max-sm:left-0 max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-t-3xl max-sm:rounded-b-none max-sm:data-ending-style:translate-y-full max-sm:data-ending-style:scale-100 max-sm:data-starting-style:translate-y-full max-sm:data-starting-style:scale-100">
                    <div className="flex items-center justify-between border-b border-neutral-20 px-4 py-3.5">
                      <DialogTitle className="text-heading-6 font-bold text-primary-80">
                        کد دوستی تغییر کند؟
                      </DialogTitle>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-md"
                        radius="full"
                        onClick={() => setConfirmRefreshOpen(false)}
                        aria-label="بستن"
                        className="size-8 text-neutral-60 hover:text-primary-80"
                      >
                        <X className="size-4" />
                      </Button>
                    </div>

                    <DialogDescription className="px-4 py-4 text-paragraph-sm leading-6 text-neutral-70">
                      کد قبلی شما دیگر قابل استفاده نخواهد بود.
                    </DialogDescription>

                    <div className="grid grid-cols-2 gap-2.5 border-t border-neutral-20/80 px-4 py-3 max-sm:pb-7">
                      <Button
                        type="button"
                        onClick={() => {
                          setConfirmRefreshOpen(false);
                          handleRefreshCode();
                        }}
                        className="h-11 w-full rounded-xl text-button-sm font-bold"
                      >
                        بله، تغییر بده
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setConfirmRefreshOpen(false)}
                        className="h-11 w-full rounded-xl text-button-sm font-bold"
                      >
                        انصراف
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

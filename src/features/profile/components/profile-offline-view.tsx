import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  BadgeCheck,
  Check,
  Copy,
  Share2,
  Shield,
  User,
  WifiOff,
} from 'lucide-react';
import friendInviteIcon from '@/assets/profile/friend-invite.webp';
import { Button } from '@/components/ui/button';
import { readOfflineAvatar } from '@/lib/offline-avatar';
import { readOfflineSession, type OfflineSession } from '@/lib/offline-session';
import offlineSettings from '@/lib/offline-settings.json';
import { cn } from '@/lib/utils';
import { copyToClipboard } from '@/utils/clipboard';
import { toPersianDigits } from '@/utils/format';
import { canNativeShare, shareContent } from '@/utils/share';
import { PROFILE_ROLE_LABELS } from '../schemas';
import { ProfileAuroraBanner } from './ProfileAuroraBanner';

type OfflineProfile = Omit<OfflineSession, 'expiresAt'>;

function getSnapshot() {
  const session = readOfflineSession();
  if (!session) return null;
  const { id, displayName, friendCode, role } = session;
  return JSON.stringify({ id, displayName, friendCode, role });
}

function subscribe(onChange: () => void) {
  let timer: number | undefined;
  function update() {
    window.clearTimeout(timer);
    const session = readOfflineSession();
    if (session) {
      timer = window.setTimeout(
        update,
        Math.min(2_147_483_647, Math.max(0, session.expiresAt - Date.now())),
      );
    }
    onChange();
  }

  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === offlineSettings.authKey) update();
  }

  window.addEventListener('storage', onStorage);
  window.addEventListener('pageshow', update);
  update();
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('pageshow', update);
  };
}

function formatFriendCodeDisplay(code: string): string {
  return /^\d+$/.test(code) ? toPersianDigits(code) : code;
}

function ProfileIdentityCard({ profile }: { profile: OfflineProfile }) {
  const [copied, setCopied] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const roleLabel = PROFILE_ROLE_LABELS[profile.role];
  const RoleIcon = profile.role === 'ADMIN' ? Shield : User;
  const displayName = profile.displayName || 'کاربر دوراتو';
  const initial = Array.from(displayName)[0] || 'د';
  const cachedAvatar = useMemo(
    () => readOfflineAvatar(profile.id),
    [profile.id],
  );

  async function copyCode() {
    const session = readOfflineSession();
    if (
      session?.id !== profile.id ||
      session.friendCode !== profile.friendCode
    ) {
      return;
    }
    const ok = await copyToClipboard(profile.friendCode);
    if (ok) {
      setCopied(true);
      setCopyStatus('کد دوستی کپی شد.');
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } else {
      setCopied(false);
      setCopyStatus('کپی انجام نشد. می‌توانید کد را انتخاب و کپی کنید.');
    }
  }

  async function shareCode() {
    const session = readOfflineSession();
    if (
      session?.id !== profile.id ||
      session.friendCode !== profile.friendCode
    ) {
      return;
    }
    const result = await shareContent(
      {
        title: 'کد دوستی دوراتو',
        text: `کد دوستی من در دوراتو: ${profile.friendCode}`,
      },
      profile.friendCode,
    );
    if (result === 'copied') {
      setCopyStatus('کد دوستی کپی شد.');
    } else if (result === 'failed') {
      setCopyStatus('اشتراک‌گذاری انجام نشد. می‌توانید کد را کپی کنید.');
    }
  }

  return (
    <section
      aria-label="پروفایل من (حالت آفلاین)"
      className="relative flex flex-col overflow-hidden rounded-[20px] border border-primary-20/80 bg-white shadow-[0_4px_18px_rgba(58,53,135,0.06)] md:border-white"
    >
      <ProfileAuroraBanner />

      {/* Overlapping Avatar Ring */}
      <div className="absolute start-4 top-[19px] z-10 flex size-[88px] items-center justify-center rounded-full bg-white p-1 shadow-[0_5px_12px_rgba(36,31,94,0.18)] sm:start-6 sm:top-[39px] sm:size-[104px] sm:shadow-[0_6px_14px_rgba(36,31,94,0.18)]">
        {cachedAvatar ? (
          <img
            src={cachedAvatar}
            alt={displayName}
            width={96}
            height={96}
            draggable={false}
            className="size-full rounded-full object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex size-full items-center justify-center rounded-full bg-gradient-to-br from-primary-10 via-[#e8e4ff] to-primary-20 text-3xl font-extrabold text-primary-70 select-none sm:text-4xl"
          >
            {initial}
          </div>
        )}
      </div>

      {/* Offline Status Pill (replaces token pill in offline mode) */}
      <div
        role="status"
        className="absolute end-3.5 top-[56px] z-20 inline-flex items-center gap-1.5 rounded-full border border-primary-20/80 bg-white/95 px-3 py-1.5 text-xs font-bold text-primary-80 shadow-[0_4px_14px_rgba(36,31,94,0.14)] backdrop-blur-sm sm:end-6 sm:top-[82px]"
      >
        <WifiOff
          aria-hidden="true"
          className="size-3.5 shrink-0 text-amber-600"
        />
        <span>حالت آفلاین</span>
      </div>

      {/* Hero Body */}
      <div className="relative z-10 flex flex-col gap-3.5 px-4 pt-[116px] pb-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:ps-[138px] sm:pe-6 sm:pt-[118px] sm:pb-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="max-w-full truncate text-heading-mobile-2 leading-8 font-bold text-primary-80 sm:text-heading-3 sm:leading-[36px]">
              <bdi>{displayName}</bdi>
            </h1>
            <span className="inline-flex h-6 shrink-0 items-center justify-center gap-1 rounded-md bg-primary-10 px-2 text-caption font-semibold text-primary-70 sm:h-8 sm:gap-1.5 sm:rounded-[8px] sm:border-[1.5px] sm:border-primary-60 sm:px-3 sm:text-primary-60">
              <RoleIcon
                aria-hidden="true"
                className="size-3.5 shrink-0 sm:size-4"
              />
              <span>{roleLabel}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-caption leading-[18px] text-neutral-70">
            <BadgeCheck
              aria-hidden="true"
              className="size-3.5 shrink-0 fill-primary-60 text-white"
            />
            <span>فقط‌خواندنی • برای تغییر اطلاعات به اینترنت وصل شوید</span>
          </div>
        </div>

        {/* Friend Code Pill */}
        {profile.friendCode && (
          <div className="flex w-full shrink-0 items-center justify-between gap-3 rounded-[16px] border border-primary-20 bg-primary-10/45 py-2.5 ps-3.5 pe-2.5 sm:w-auto sm:min-w-[17rem]">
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
                  <bdi dir="ltr">
                    {formatFriendCodeDisplay(profile.friendCode)}
                  </bdi>
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="icon-md"
                onClick={() => void copyCode()}
                aria-label="کپی کد دوستی"
                className={cn(
                  'size-9 shrink-0 cursor-pointer touch-manipulation rounded-xl border-primary-20 bg-white text-primary-70 transition-all hover:bg-primary-10 active:scale-95',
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
                  onClick={() => void shareCode()}
                  aria-label="اشتراک‌گذاری کد دوستی"
                  className="size-9 shrink-0 cursor-pointer touch-manipulation rounded-xl border-primary-20 bg-white text-primary-70 transition-all hover:bg-primary-10 active:scale-95"
                >
                  <Share2 aria-hidden="true" className="size-4" />
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {copyStatus && (
        <p
          role="status"
          className="px-4 pb-3 text-caption font-medium text-primary-70 sm:px-6"
        >
          {copyStatus}
        </p>
      )}
    </section>
  );
}

export function ProfileOfflineView() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const profile = snapshot ? (JSON.parse(snapshot) as OfflineProfile) : null;

  if (profile) {
    return <ProfileIdentityCard key={profile.id} profile={profile} />;
  }

  return (
    <section
      aria-label="پروفایل من (حالت آفلاین)"
      className="relative flex flex-col items-center gap-3 overflow-hidden rounded-[20px] border border-primary-20/80 bg-white p-6 text-center shadow-[0_4px_18px_rgba(58,53,135,0.06)]"
    >
      <div className="flex size-14 items-center justify-center rounded-2xl bg-primary-10 text-primary-70">
        <WifiOff aria-hidden="true" className="size-7" />
      </div>
      <h1 className="text-lg font-bold text-primary-90">پروفایل در دسترس نیست</h1>
      <p className="max-w-sm text-sm leading-7 text-neutral-70">
        برای دیدن پروفایل و کد دوستی، به اینترنت وصل شوید و دوباره وارد حساب
        کاربری خود شوید.
      </p>
    </section>
  );
}

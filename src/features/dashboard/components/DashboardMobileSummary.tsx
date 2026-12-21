import { Link } from 'react-router';
import { Bell, Plus, UserPlus } from 'lucide-react';
import walletCoinsImg from '@/assets/dashboard/wallet-coins.png';
import completionGiftIcon from '@/assets/profile/completion-gift.webp';
import { UserAvatar } from '@/components/custom/user-avatar';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';

export interface MobileRequestAvatar {
  id: string;
  name: string;
  avatarUrl?: string | null;
  fallbackAvatarUrl?: string | null;
}

export interface DashboardMobileSummaryProps {
  balance: number;
  tokenPriceToman?: number | null;
  completedCount: number;
  totalCount: number;
  unreadNotificationsCount: number;
  incomingRequestsCount: number;
  requestAvatars?: MobileRequestAvatar[];
  onIncreaseTokens: () => void;
  profileHref?: string;
  notificationsHref?: string;
  friendsHref?: string;
}

export function DashboardMobileSummary({
  balance,
  tokenPriceToman,
  completedCount,
  totalCount,
  unreadNotificationsCount,
  incomingRequestsCount,
  requestAvatars = [],
  onIncreaseTokens,
  profileHref = '/home/profile',
  notificationsHref = '/home/notification',
  friendsHref = '/home/friends',
}: DashboardMobileSummaryProps) {
  const safeTotal = Math.max(1, totalCount);
  const clampedCompleted = Math.min(Math.max(0, completedCount), safeTotal);
  const percentage = Math.round((clampedCompleted / safeTotal) * 100);
  const showCompletion = clampedCompleted < safeTotal;
  const visibleAvatars = requestAvatars.slice(0, 3);

  return (
    <div className="flex flex-col gap-2.5 lg:hidden">
      {/* Row 1: Wallet + Profile Completion (or wide Wallet when profile is 100% done) */}
      {showCompletion ? (
        <div className="grid grid-cols-2 gap-2.5">
          {/* Compact Wallet card */}
          <section
            aria-label="کیف پول من"
            className="relative isolate flex min-h-25 min-w-0 flex-col justify-between overflow-hidden rounded-[16px] border border-primary-20/75 bg-white p-3 shadow-[0_2px_10px_rgba(58,53,135,0.05)]"
          >
            <img
              src={walletCoinsImg}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none absolute -end-1 -bottom-0.5 -z-10 h-17 w-auto object-contain select-none"
            />

            <div className="relative z-10 flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-[11.5px] font-bold text-primary-80">
                کیف پول من:
              </span>
              <div className="flex min-w-0 items-baseline gap-1">
                <span className="truncate text-[18px] leading-6 font-extrabold text-primary-80 tabular-nums">
                  {formatNumber(balance)}
                </span>
                <span className="shrink-0 text-[12px] font-bold text-primary-80">
                  توکن
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onIncreaseTokens}
              className="relative z-10 mt-1 inline-flex w-fit cursor-pointer touch-manipulation items-center gap-0.5 rounded-lg py-0.5 text-[11.5px] font-bold text-primary-70 transition-colors hover:text-primary-80"
            >
              <Plus className="size-3.5 stroke-[2.5]" aria-hidden="true" />
              <span>افزایش</span>
            </button>
          </section>

          {/* Compact Profile completion card */}
          <Link
            to={profileHref}
            aria-label={`تکمیل پروفایل، ${formatNumber(percentage)} درصد`}
            className="relative isolate flex min-h-25 min-w-0 flex-col justify-between overflow-hidden rounded-[16px] border border-primary-20/75 bg-white p-3 shadow-[0_2px_10px_rgba(58,53,135,0.05)] transition-colors hover:border-primary-30"
          >
            <img
              src={completionGiftIcon}
              alt=""
              aria-hidden="true"
              width={70}
              height={70}
              className="pointer-events-none absolute -end-2.5 -bottom-4.5 -z-10 size-17.5 object-contain select-none"
            />

            <span className="relative z-10 truncate text-[12px] font-bold text-primary-80 tabular-nums">
              تکمیل پروفایل ({formatNumber(percentage)}٪)
            </span>

            <div className="relative z-10 flex flex-col gap-1.5 pe-14">
              <div
                role="progressbar"
                aria-label="درصد تکمیل پروفایل"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percentage}
                className="h-2 w-full overflow-hidden rounded-full bg-primary-10"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-l from-primary-50 to-primary-70 transition-[width] duration-500 motion-reduce:transition-none"
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <span className="truncate text-[11.5px] font-semibold text-neutral-60">
                تکمیل مراحل
              </span>
            </div>
          </Link>
        </div>
      ) : (
        /* Wide horizontal Wallet card when profile completion is finished */
        <section
          aria-label="کیف پول من"
          className="relative isolate flex min-w-0 items-center justify-between overflow-hidden rounded-[16px] border border-primary-20/75 bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(58,53,135,0.05)]"
        >
          <div className="relative z-10 flex min-w-0 flex-col gap-1">
            <span className="text-[12px] font-semibold text-neutral-60">
              کیف پول من:
            </span>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-baseline gap-1">
                <span className="text-[24px] leading-none font-extrabold text-primary-80 tabular-nums">
                  {formatNumber(balance)}
                </span>
                <span className="text-[13px] font-bold text-primary-80">
                  توکن
                </span>
              </div>

              <button
                type="button"
                onClick={onIncreaseTokens}
                className="inline-flex h-7.5 cursor-pointer touch-manipulation items-center gap-1 rounded-[9px] border border-primary-20 bg-white px-2.5 text-[11.5px] font-bold text-primary-80 shadow-2xs transition-colors hover:border-primary-30 hover:bg-primary-10"
              >
                <Plus className="size-3.5 stroke-[2.5]" aria-hidden="true" />
                <span>افزایش</span>
              </button>
            </div>

            {tokenPriceToman != null && tokenPriceToman > 0 && (
              <span className="text-[11px] font-medium text-neutral-60 tabular-nums">
                هر توکن: {formatNumber(tokenPriceToman)} تومان
              </span>
            )}
          </div>

          <img
            src={walletCoinsImg}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none h-20 w-auto shrink-0 object-contain select-none"
          />
        </section>
      )}

      {/* Row 2: Compact Notifications + Friend Requests shortcut cards */}
      <div className="grid grid-cols-2 gap-2.5">
        <Link
          to={notificationsHref}
          className="flex min-w-0 flex-col justify-between gap-2 rounded-[16px] border border-primary-20/75 bg-white p-3 shadow-[0_2px_10px_rgba(58,53,135,0.05)] transition-colors hover:border-primary-30"
        >
          <div className="flex items-center gap-1.5">
            <Bell
              aria-hidden="true"
              className="size-4 shrink-0 text-danger-40"
              strokeWidth={2.2}
            />
            <span className="truncate text-[12px] font-semibold text-neutral-70">
              اعلانات
            </span>
          </div>

          <p className="truncate text-[14px] leading-5 font-extrabold text-primary-80 tabular-nums">
            {unreadNotificationsCount > 0
              ? `${formatNumber(unreadNotificationsCount)} اعلان جدید`
              : 'همه خوانده شده'}
          </p>

          <div className="flex items-center justify-end">
            <span
              className={cn(
                'inline-flex h-5.5 items-center rounded-full px-2.5 text-[10.5px] font-bold tabular-nums',
                unreadNotificationsCount > 0
                  ? 'bg-danger-40 text-white'
                  : 'bg-neutral-10 text-neutral-60',
              )}
            >
              {unreadNotificationsCount > 0
                ? `${formatNumber(unreadNotificationsCount)} جدید`
                : 'به‌روز'}
            </span>
          </div>
        </Link>

        <Link
          to={friendsHref}
          className="flex min-w-0 flex-col justify-between gap-2 rounded-[16px] border border-primary-20/75 bg-white p-3 shadow-[0_2px_10px_rgba(58,53,135,0.05)] transition-colors hover:border-primary-30"
        >
          <div className="flex items-center gap-1.5">
            <UserPlus
              aria-hidden="true"
              className="size-4 shrink-0 text-primary-60"
              strokeWidth={2.2}
            />
            <span className="truncate text-[12px] font-semibold text-neutral-70">
              درخواست‌های دوستی
            </span>
          </div>

          <p className="truncate text-[14px] leading-5 font-extrabold text-primary-80 tabular-nums">
            {incomingRequestsCount > 0
              ? `${formatNumber(incomingRequestsCount)} درخواست جدید`
              : 'درخواستی نداری'}
          </p>

          <div className="flex items-center justify-between gap-2">
            {visibleAvatars.length > 0 ? (
              <div className="flex items-center -space-x-2 space-x-reverse">
                {visibleAvatars.map((avatar) => (
                  <UserAvatar
                    key={avatar.id}
                    name={avatar.name}
                    avatarUrl={avatar.avatarUrl}
                    fallbackAvatarUrl={avatar.fallbackAvatarUrl}
                    size="xs"
                    className="size-5.5 bg-primary-60 text-[10px] font-bold text-white ring-2 ring-white"
                  />
                ))}
              </div>
            ) : (
              <span />
            )}

            <span
              className={cn(
                'inline-flex h-5.5 shrink-0 items-center rounded-full px-2.5 text-[10.5px] font-bold tabular-nums',
                incomingRequestsCount > 0
                  ? 'bg-primary-70 text-white'
                  : 'bg-neutral-10 text-neutral-60',
              )}
            >
              {incomingRequestsCount > 0
                ? `${formatNumber(incomingRequestsCount)} جدید`
                : '۰ جدید'}
            </span>
          </div>
        </Link>
      </div>
    </div>
  );
}

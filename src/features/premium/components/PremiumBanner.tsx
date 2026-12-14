import type { ReactNode } from 'react';
import {
  Bell,
  Clock,
  Crown,
  HardDrive,
  Info,
  Leaf,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { formatPremiumDateRange } from '../format';
import type { GroupPlan } from '../types';

const QUICK_PERKS = [
  { id: 'no-ads', label: 'بدون تبلیغ', icon: ShieldCheck },
  { id: 'hamyar', label: 'همیار هوشمند', icon: Sparkles },
  { id: 'storage', label: 'فضای تصاویر بیشتر', icon: HardDrive },
  { id: 'telegram', label: 'اعلان تلگرام', icon: Bell },
] as const;

function PremiumBannerShell({
  title,
  titleBadge,
  description,
  statusSlot,
  footerSlot,
  isActive = false,
}: {
  title: string;
  titleBadge?: ReactNode;
  description: string;
  statusSlot: ReactNode;
  footerSlot?: ReactNode;
  isActive?: boolean;
}) {
  return (
    <section
      className={cn(
        'flex w-full flex-col gap-3 rounded-2xl border p-3.5 sm:p-5',
        isActive
          ? 'border-accent-40/85 bg-linear-to-l from-accent-10 via-accent-20/60 to-accent-10 shadow-[0_6px_24px_-8px_rgba(208,144,29,0.28)]'
          : 'border-accent-30 bg-accent-10',
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            aria-hidden="true"
            className={cn(
              'flex size-11 shrink-0 items-center justify-center rounded-2xl sm:size-12',
              isActive
                ? 'bg-linear-to-br from-accent-40 to-accent-50 text-accent-80 shadow-[0_4px_12px_-2px_rgba(208,144,29,0.45)]'
                : 'bg-accent-40 text-accent-80',
            )}
          >
            <Crown className="size-6 stroke-[1.9]" />
          </span>
          <div className="min-w-0 flex-1 text-right">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-heading-5 text-accent-80 sm:text-heading-4">
                {title}
              </h2>
              {titleBadge}
            </div>
            <p className="mt-0.5 text-paragraph-sm text-accent-70">
              {description}
            </p>
          </div>
        </div>

        {statusSlot}
      </div>

      {footerSlot}
    </section>
  );
}

export interface PremiumNormalBannerProps {
  groupTitle: string;
  onOpenInfo?: () => void;
}

export function PremiumNormalBanner({
  groupTitle,
  onOpenInfo,
}: PremiumNormalBannerProps) {
  return (
    <PremiumBannerShell
      title={`اکیپ «${groupTitle}» را پریمیوم کن`}
      description="امکانات کامل برای همه‌ی اعضای اکیپ، بدون پرداخت جداگانه."
      statusSlot={
        <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-accent-30 bg-white px-3 py-1.5 text-caption font-medium text-accent-80 sm:self-center">
          <Leaf className="size-4 text-secondary-60" />
          <span>وضعیت فعلی: گروه عادی</span>
        </span>
      }
      footerSlot={
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-accent-30/60 pt-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {QUICK_PERKS.map(({ id, label, icon: Icon }) => (
              <span
                key={id}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-caption font-medium text-accent-80"
              >
                <Icon aria-hidden="true" className="size-3.5 text-accent-70" />
                <span>{label}</span>
              </span>
            ))}
          </div>

          {onOpenInfo && (
            <button
              type="button"
              onClick={onOpenInfo}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-caption font-medium text-accent-80 underline-offset-4 transition-colors hover:bg-white/70 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60"
            >
              <Info aria-hidden="true" className="size-3.5" />
              <span>جزئیات و راهنما</span>
            </button>
          )}
        </div>
      }
    />
  );
}

export interface PremiumActiveBannerProps {
  groupTitle: string;
  plan: GroupPlan;
  onOpenInfo?: () => void;
}

export function PremiumActiveBanner({
  groupTitle,
  plan,
  onOpenInfo,
}: PremiumActiveBannerProps) {
  const remainingDays = Math.max(0, plan.premiumRemainingDays);

  const lifecycleBadge =
    plan.status === 'SETTLING'
      ? {
          label: 'در حال تسویه',
          dotClass: 'bg-warning-50',
          chipClass: 'border-warning-30 bg-warning-10 text-warning-60',
        }
      : plan.status === 'CLOSED'
        ? {
            label: 'بسته / آرشیوشده',
            dotClass: 'bg-neutral-50',
            chipClass: 'border-neutral-30 bg-neutral-10 text-neutral-70',
          }
        : null;

  return (
    <PremiumBannerShell
      isActive
      title={`اکیپ «${groupTitle}» پریمیوم است`}
      titleBadge={
        <span className="inline-flex items-center gap-1 rounded-full bg-accent-40/90 px-2.5 py-0.5 text-caption font-bold text-accent-80">
          <Sparkles aria-hidden="true" className="size-3.5" />
          <span>حساب پریمیوم</span>
        </span>
      }
      description={`${formatPremiumDateRange(plan.premiumStartedAt, plan.premiumUntil)} · تمام امکانات پریمیوم برای همه‌ی اعضا باز است.`}
      statusSlot={
        <div className="flex w-full flex-row flex-wrap items-center justify-between gap-2 sm:w-auto sm:flex-col sm:items-end sm:justify-end">
          {lifecycleBadge && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-button-sm ${lifecycleBadge.chipClass}`}
            >
              <span
                aria-hidden="true"
                className={`size-2 rounded-full ${lifecycleBadge.dotClass}`}
              />
              <span>{lifecycleBadge.label}</span>
            </span>
          )}

          {plan.status === 'ACTIVE' && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-40 bg-white/95 px-3 py-1.5 text-button-sm text-accent-80 tabular-nums shadow-[0_2px_8px_-2px_rgba(208,144,29,0.2)]">
              <Clock aria-hidden="true" className="size-4 text-accent-60" />
              <span>{formatNumber(remainingDays)} روز تا پایان</span>
            </span>
          )}

          {onOpenInfo && (
            <button
              type="button"
              onClick={onOpenInfo}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-caption font-medium text-accent-80 underline-offset-4 transition-colors hover:bg-white/70 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60"
            >
              <Info aria-hidden="true" className="size-3.5" />
              <span>جزئیات و راهنما</span>
            </button>
          )}
        </div>
      }
    />
  );
}

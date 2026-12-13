import { Crown, Leaf } from 'lucide-react';
import { formatNumber } from '@/utils/format';
import { formatPremiumDateRange } from '../format';
import type { GroupPlan } from '../types';

export interface PremiumNormalBannerProps {
  groupTitle: string;
}

export function PremiumNormalBanner({ groupTitle }: PremiumNormalBannerProps) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-accent-30 bg-accent-10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex min-w-0 items-center gap-4">
        <span
          aria-hidden="true"
          className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-accent-40 text-accent-80"
        >
          <Crown className="size-8 stroke-[1.8]" />
        </span>
        <div className="min-w-0 flex-1 text-right">
          <h2 className="text-heading-4 text-accent-80">
            اکیپ «{groupTitle}» را پریمیوم کن
          </h2>
          <p className="mt-1 text-paragraph-sm text-neutral-70">
            تبلیغات حذف می‌شود، همیار هوشمند فعال می‌شود و فضای تصاویر بیشتر
            می‌شود؛ برای همه‌ی اعضای اکیپ.
          </p>
        </div>
      </div>

      <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-neutral-30 bg-white px-3 py-1.5 text-caption text-neutral-70 sm:self-center">
        <Leaf className="size-4 text-secondary-60" />
        <span>وضعیت فعلی: گروه عادی</span>
      </span>
    </section>
  );
}

export interface PremiumActiveBannerProps {
  groupTitle: string;
  plan: GroupPlan;
}

export function PremiumActiveBanner({
  groupTitle,
  plan,
}: PremiumActiveBannerProps) {
  const remainingDays = Math.max(0, plan.premiumRemainingDays);

  const statusBadge =
    plan.status === 'ACTIVE'
      ? {
          label: 'فعال',
          dotClass: 'bg-success-50',
          chipClass: 'border-success-40 bg-success-10 text-success-60',
        }
      : plan.status === 'SETTLING'
        ? {
            label: 'در حال تسویه',
            dotClass: 'bg-warning-50',
            chipClass: 'border-warning-30 bg-warning-10 text-warning-60',
          }
        : {
            label: 'آرشیوشده',
            dotClass: 'bg-neutral-50',
            chipClass: 'border-neutral-30 bg-neutral-10 text-neutral-70',
          };

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-accent-30 bg-accent-10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex min-w-0 items-center gap-4">
        <span
          aria-hidden="true"
          className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-accent-40 text-accent-80"
        >
          <Crown className="size-8 stroke-[1.8]" />
        </span>
        <div className="min-w-0 flex-1 text-right">
          <h2 className="text-heading-4 text-accent-80">اکیپ پریمیوم است</h2>
          <p className="mt-1 text-paragraph-sm text-neutral-70">
            «{groupTitle}»{' '}
            {formatPremiumDateRange(plan.premiumStartedAt, plan.premiumUntil)}{' '}
            از امکانات پریمیوم استفاده می‌کند.
          </p>
        </div>
      </div>

      <div className="flex flex-row flex-wrap items-center gap-2 sm:flex-col sm:items-end">
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-button-sm ${statusBadge.chipClass}`}
        >
          <span
            aria-hidden="true"
            className={`size-2 rounded-full ${statusBadge.dotClass}`}
          />
          <span>{statusBadge.label}</span>
        </span>

        {plan.status === 'ACTIVE' && (
          <span className="inline-flex items-center rounded-lg border border-accent-30 bg-white px-3 py-1.5 text-button-sm text-accent-70">
            {formatNumber(remainingDays)} روز تا پایان
          </span>
        )}
      </div>
    </section>
  );
}

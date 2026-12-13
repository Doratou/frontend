import { useMemo, useState } from 'react';
import { Clock, HardDrive, Users } from 'lucide-react';
import { toast } from '@/components/custom/toast';
import { formatNumber } from '@/utils/format';
import { getPremiumErrorMessage } from '../api/premium-error';
import {
  BASE_STORAGE_MIB,
  DEFAULT_PLAN_DAYS,
  DEFAULT_PLAN_MEMBERS,
  DEFAULT_PLAN_STORAGE_MIB,
  QUOTE_DEBOUNCE_MS,
  STORAGE_STEP_MIB,
} from '../config';
import { formatMib } from '../format';
import { useDebouncedValue } from '../hooks/use-debounced-value';
import { usePremiumQuote } from '../hooks/use-premium-quote';
import { usePurchasePremium } from '../hooks/use-purchase-premium';
import type { GroupPlan, PremiumQuoteRequest } from '../types';
import { HowPaymentWorksCard } from './HowPaymentWorksCard';
import { PremiumNormalBanner } from './PremiumBanner';
import { PremiumNormalFeaturesCard } from './PremiumFeaturesCard';
import { PremiumStepper } from './PremiumStepper';
import { PremiumSummaryCard } from './PremiumSummaryCard';

export interface PremiumNormalOwnerSectionProps {
  groupId: string;
  groupTitle: string;
  plan: GroupPlan;
  onTopUpWallet: (neededTokens?: number) => void;
}

export function PremiumNormalOwnerSection({
  groupId,
  groupTitle,
  plan,
  onTopUpWallet,
}: PremiumNormalOwnerSectionProps) {
  const minMembers = Math.max(1, plan.activeMembers);
  const [memberLimit, setMemberLimit] = useState<number>(() =>
    Math.max(minMembers, DEFAULT_PLAN_MEMBERS),
  );
  const [extraDays, setExtraDays] = useState<number>(DEFAULT_PLAN_DAYS);
  const [extraStorageMib, setExtraStorageMib] = useState<number>(
    DEFAULT_PLAN_STORAGE_MIB,
  );

  const effectiveMemberLimit = Math.max(minMembers, memberLimit);

  const rawRequest = useMemo<PremiumQuoteRequest>(
    () => ({
      member_limit: effectiveMemberLimit,
      extra_days: extraDays,
      extra_storage_mib: extraStorageMib,
    }),
    [effectiveMemberLimit, extraDays, extraStorageMib],
  );
  const debouncedRequest = useDebouncedValue(rawRequest, QUOTE_DEBOUNCE_MS);
  const isQuotePendingDebounce =
    rawRequest.member_limit !== debouncedRequest.member_limit ||
    rawRequest.extra_days !== debouncedRequest.extra_days ||
    rawRequest.extra_storage_mib !== debouncedRequest.extra_storage_mib;

  const quoteQuery = usePremiumQuote(groupId, debouncedRequest, true);
  const purchaseMutation = usePurchasePremium(groupId);

  const quoteError = quoteQuery.isError
    ? getPremiumErrorMessage(
        quoteQuery.error,
        'محاسبه‌ی قیمت پلن انجام نشد. دوباره تلاش کنید.',
      )
    : null;

  const handlePurchase = async () => {
    if (!quoteQuery.data || isQuotePendingDebounce || quoteQuery.isFetching) {
      return;
    }
    try {
      await purchaseMutation.mutateAsync(quoteQuery.data.quoteId);
      toast.success('اکیپ با موفقیت پریمیوم شد!');
    } catch (error) {
      toast.error(
        getPremiumErrorMessage(error, 'فعال‌سازی پریمیوم انجام نشد.'),
      );
    }
  };

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <PremiumNormalBanner groupTitle={groupTitle} />

        <section className="flex flex-col gap-6 rounded-2xl border border-primary-20 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-1 text-right">
            <h2 className="text-heading-5 text-primary-80">پلن اکیپ را بساز</h2>
            <p className="text-caption text-neutral-70">
              نفرات، مدت و فضای تصاویر را انتخاب کن؛ هزینه همان لحظه محاسبه
              می‌شود.
            </p>
          </div>

          <PremiumStepper
            title="تعداد نفرات"
            subtitle={`از ${formatNumber(minMembers)} نفرِ فعلی به بالا؛ هر عضو اکیپ را می‌شمارد`}
            helperText={`حداقل ${formatNumber(minMembers)} نفر · هر پله ۱ نفر · بدون سقف · دستی هم قابل ویرایش`}
            unit="نفر"
            value={effectiveMemberLimit}
            min={minMembers}
            step={1}
            icon={<Users className="size-5.5" />}
            onChange={setMemberLimit}
            disabled={purchaseMutation.isPending}
          />

          <div className="h-px w-full bg-neutral-20" />

          <PremiumStepper
            title="مدت پریمیوم"
            subtitle="از لحظه‌ی پرداخت؛ بعد از پایانش اکیپ وارد تسویه و سپس آرشیو می‌شود"
            helperText="حداقل ۱ روز · هر پله ۱ روز · بدون سقف · دستی هم قابل ویرایش"
            unit="روز"
            value={extraDays}
            min={1}
            step={1}
            icon={<Clock className="size-5.5" />}
            onChange={setExtraDays}
            disabled={purchaseMutation.isPending}
          />

          <div className="h-px w-full bg-neutral-20" />

          <PremiumStepper
            title="فضای اضافه‌ی تصاویر"
            subtitle={`علاوه بر ${formatNumber(BASE_STORAGE_MIB)} مگابایت رایگان هر اکیپ؛ مجموع: ${formatMib(BASE_STORAGE_MIB + extraStorageMib)}`}
            helperText="از ۰ مگابایت · هر پله ۱۰۰ مگابایت · بدون سقف · دستی هم قابل ویرایش"
            unit="مگابایت"
            value={extraStorageMib}
            min={0}
            step={STORAGE_STEP_MIB}
            icon={<HardDrive className="size-5.5" />}
            onChange={setExtraStorageMib}
            disabled={purchaseMutation.isPending}
          />
        </section>

        <PremiumNormalFeaturesCard />
      </div>

      <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-96 xl:w-110.5">
        <PremiumSummaryCard
          memberLimit={effectiveMemberLimit}
          extraDays={extraDays}
          extraStorageMib={extraStorageMib}
          quote={quoteQuery.data}
          isQuoteLoading={quoteQuery.isLoading}
          isQuoteFetching={quoteQuery.isFetching || isQuotePendingDebounce}
          quoteError={quoteError}
          onRetryQuote={() => void quoteQuery.refetch()}
          onPurchase={() => void handlePurchase()}
          onTopUpWallet={onTopUpWallet}
          isPurchasing={purchaseMutation.isPending}
        />
        <HowPaymentWorksCard />
      </aside>
    </div>
  );
}

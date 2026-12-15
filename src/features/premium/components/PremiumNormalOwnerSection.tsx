import { useMemo, useState } from 'react';
import { Clock, HardDrive, Users } from 'lucide-react';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { toast } from '@/components/custom/toast';
import { useMediaQuery } from '@/hooks/use-media-query';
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
import { formatMib, formatPersianLongDate, formatTokens } from '../format';
import { useDebouncedValue } from '../hooks/use-debounced-value';
import { usePremiumQuote } from '../hooks/use-premium-quote';
import { usePurchasePremium } from '../hooks/use-purchase-premium';
import {
  clearPremiumPlanDraft,
  loadPremiumPlanDraft,
  savePremiumPlanDraft,
} from '../premium-draft';
import type { StepperPreset } from '../top-up-meta';
import type { GroupPlan, PremiumQuoteRequest } from '../types';
import { PremiumNormalBanner } from './PremiumBanner';
import { PremiumNormalMobileView } from './PremiumNormalMobileView';
import { PremiumStepper } from './PremiumStepper';
import { PremiumSummaryCard } from './PremiumSummaryCard';

const MEMBER_PRESETS: readonly StepperPreset[] = [
  { label: '۶ نفر', value: 6 },
  { label: '۱۰ نفر', value: 10 },
  { label: '۱۵ نفر', value: 15 },
  { label: '۲۰ نفر', value: 20 },
];

const DAY_PRESETS: readonly StepperPreset[] = [
  { label: '۳ روز', value: 3 },
  { label: '۷ روز', value: 7 },
  { label: '۱۴ روز', value: 14 },
  { label: '۳۰ روز', value: 30 },
];

const STORAGE_PRESETS: readonly StepperPreset[] = [
  { label: 'بدون اضافه', value: 0 },
  { label: '۲۰۰ مگابایت', value: 200 },
  { label: '۵۰۰ مگابایت', value: 500 },
  { label: '۱۰۰۰ مگابایت', value: 1000 },
];

export interface PremiumNormalOwnerSectionProps {
  groupId: string;
  groupTitle: string;
  plan: GroupPlan;
  onTopUpWallet: (neededTokens?: number) => void;
  onOpenInfo: () => void;
}

export function PremiumNormalOwnerSection({
  groupId,
  groupTitle,
  plan,
  onTopUpWallet,
  onOpenInfo,
}: PremiumNormalOwnerSectionProps) {
  const isDesktop = useMediaQuery('(min-width: 1024px)', true);
  const minMembers = Math.max(1, plan.activeMembers);
  const initialDraft = useMemo(() => loadPremiumPlanDraft(groupId), [groupId]);

  const [memberLimit, setMemberLimit] = useState<number>(() =>
    Math.max(minMembers, initialDraft?.memberLimit ?? DEFAULT_PLAN_MEMBERS),
  );
  const [extraDays, setExtraDays] = useState<number>(
    () => initialDraft?.extraDays ?? DEFAULT_PLAN_DAYS,
  );
  const [extraStorageMib, setExtraStorageMib] = useState<number>(
    () => initialDraft?.extraStorageMib ?? DEFAULT_PLAN_STORAGE_MIB,
  );
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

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

  const handleOpenConfirm = () => {
    if (!quoteQuery.data || isQuotePendingDebounce || quoteQuery.isFetching) {
      return;
    }
    setIsConfirmOpen(true);
  };

  const handleConfirmPurchase = async () => {
    if (!quoteQuery.data || isQuotePendingDebounce || quoteQuery.isFetching) {
      return;
    }
    try {
      await purchaseMutation.mutateAsync(quoteQuery.data.quoteId);
      clearPremiumPlanDraft(groupId);
      setIsConfirmOpen(false);
      toast.success('اکیپ با موفقیت پریمیوم شد!');
    } catch (error) {
      setIsConfirmOpen(false);
      toast.error(
        getPremiumErrorMessage(error, 'فعال‌سازی پریمیوم انجام نشد.'),
      );
    }
  };

  const handleTopUpWithDraft = (neededTokens?: number) => {
    savePremiumPlanDraft(groupId, {
      memberLimit: effectiveMemberLimit,
      extraDays,
      extraStorageMib,
    });
    onTopUpWallet(neededTokens);
  };

  const quote = quoteQuery.data;

  return (
    <>
      {!isDesktop ? (
        <PremiumNormalMobileView
          groupTitle={groupTitle}
          minMembers={minMembers}
          memberLimit={effectiveMemberLimit}
          extraDays={extraDays}
          extraStorageMib={extraStorageMib}
          onMemberLimitChange={setMemberLimit}
          onExtraDaysChange={setExtraDays}
          onExtraStorageMibChange={setExtraStorageMib}
          memberPresets={MEMBER_PRESETS}
          dayPresets={DAY_PRESETS}
          storagePresets={STORAGE_PRESETS}
          quote={quote}
          isQuoteLoading={quoteQuery.isLoading}
          isQuoteFetching={quoteQuery.isFetching || isQuotePendingDebounce}
          quoteError={quoteError}
          onRetryQuote={() => void quoteQuery.refetch()}
          onPurchase={handleOpenConfirm}
          onTopUpWallet={handleTopUpWithDraft}
          onOpenInfo={onOpenInfo}
          isPurchasing={purchaseMutation.isPending}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <PremiumNormalBanner
            groupTitle={groupTitle}
            onOpenInfo={onOpenInfo}
          />

          {/* Desktop: 2-column equal-height grid (Plan Builder right, Summary left). */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-stretch xl:grid-cols-[minmax(0,1fr)_24.5rem]">
            <section className="flex h-full flex-col gap-3.5 rounded-2xl border border-neutral-20 bg-white p-4 sm:p-5">
              <div className="flex flex-col gap-0.5 text-right">
                <h2 className="text-heading-5 text-primary-80">
                  پلن اکیپ را بساز
                </h2>
                <p className="text-caption text-neutral-70">
                  نفرات، مدت و فضای تصاویر را انتخاب کن؛ هزینه همان لحظه محاسبه
                  می‌شود.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <PremiumStepper
                  title="تعداد نفرات"
                  subtitle={`از ${formatNumber(minMembers)} نفرِ فعلی به بالا`}
                  helperText={`حداقل ${formatNumber(minMembers)} نفر`}
                  unit="نفر"
                  value={effectiveMemberLimit}
                  min={minMembers}
                  step={1}
                  presets={MEMBER_PRESETS}
                  icon={<Users className="size-5" />}
                  onChange={setMemberLimit}
                  disabled={purchaseMutation.isPending}
                />

                <div className="h-px w-full bg-neutral-20" />

                <PremiumStepper
                  title="مدت پریمیوم"
                  subtitle="از لحظه‌ی پرداخت تا پایان بازه‌ی انتخابی"
                  helperText="حداقل ۱ روز"
                  unit="روز"
                  value={extraDays}
                  min={1}
                  step={1}
                  presets={DAY_PRESETS}
                  icon={<Clock className="size-5" />}
                  onChange={setExtraDays}
                  disabled={purchaseMutation.isPending}
                />

                <div className="h-px w-full bg-neutral-20" />

                <PremiumStepper
                  title="فضای اضافه‌ی تصاویر"
                  subtitle={`علاوه بر ${formatNumber(BASE_STORAGE_MIB)} مگابایت رایگان · مجموع: ${formatMib(BASE_STORAGE_MIB + extraStorageMib)}`}
                  helperText="گام ۱۰۰ مگابایتی"
                  unit="مگابایت"
                  value={extraStorageMib}
                  min={0}
                  step={STORAGE_STEP_MIB}
                  presets={STORAGE_PRESETS}
                  icon={<HardDrive className="size-5" />}
                  onChange={setExtraStorageMib}
                  disabled={purchaseMutation.isPending}
                />
              </div>
            </section>

            <aside className="flex h-full flex-col">
              <PremiumSummaryCard
                memberLimit={effectiveMemberLimit}
                extraDays={extraDays}
                extraStorageMib={extraStorageMib}
                quote={quote}
                isQuoteLoading={quoteQuery.isLoading}
                isQuoteFetching={
                  quoteQuery.isFetching || isQuotePendingDebounce
                }
                quoteError={quoteError}
                onRetryQuote={() => void quoteQuery.refetch()}
                onPurchase={handleOpenConfirm}
                onTopUpWallet={handleTopUpWithDraft}
                isPurchasing={purchaseMutation.isPending}
              />
            </aside>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={`فعال‌سازی پریمیوم «${groupTitle}»`}
        description={
          <span className="flex flex-col gap-2 text-right">
            <span>
              مبلغ{' '}
              <strong className="text-primary-80 tabular-nums">
                {quote ? formatTokens(quote.priceTokens) : '—'}
              </strong>{' '}
              از کیف پول شما کسر می‌شود و اکیپ برای{' '}
              <strong className="text-primary-80 tabular-nums">
                {formatNumber(extraDays)} روز
              </strong>
              {quote?.resultingPlan.premiumUntil
                ? ` (تا ${formatPersianLongDate(quote.resultingPlan.premiumUntil)})`
                : ''}{' '}
              پریمیوم خواهد شد.
            </span>
            <span className="rounded-lg bg-warning-10 px-3 py-2 text-caption text-warning-60">
              توجه: پس از پایان مدت پریمیوم، اکیپ وارد تسویه و سپس آرشیو می‌شود
              و دیگر به حالت عادی برنمی‌گردد.
            </span>
          </span>
        }
        confirmLabel="تأیید و پرداخت"
        loadingText="در حال فعال‌سازی…"
        isLoading={purchaseMutation.isPending}
        confirmDisabled={
          !quote || isQuotePendingDebounce || quoteQuery.isFetching
        }
        onConfirm={() => void handleConfirmPurchase()}
      />
    </>
  );
}

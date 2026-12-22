import { useState, type ChangeEvent } from 'react';
import {
  Check,
  Lock,
  Minus,
  Plus,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';
import { ErrorState } from '@/components/custom/error-state';
import { LoadingButton } from '@/components/custom/loading-button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { formatNumber, toEnglishDigits, toPersianDigits } from '@/utils/format';
import { CUSTOM_TOKEN_DEFAULT, CUSTOM_TOKEN_PRESETS } from '../constants';
import type { TokenPackage, TopUpSelection, WalletOffers } from '../types';

export interface WalletTopUpCardProps {
  offers: WalletOffers | null;
  isLoadingOffers?: boolean;
  offersError?: string | null;
  onRetryOffers?: () => void;
  isPaying?: boolean;
  suggestedTokens?: number;
  onPay: (payload: {
    packageId?: string;
    tokenAmount?: number;
    expectedAmountToman: number;
    tokens: number;
  }) => void;
}

function clampCustomTokens(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function RadioIndicator({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors',
        selected
          ? 'border-primary-60 bg-primary-60 text-white'
          : 'border-primary-20 bg-white',
      )}
    >
      {selected && <Check className="size-3 stroke-[3]" />}
    </span>
  );
}

function PackageBadge({ pkg }: { pkg: TokenPackage }) {
  if (!pkg.badge) return null;
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-lg border px-2 py-0.5 text-[11px] leading-4 font-semibold',
        pkg.badgeTone === 'accent'
          ? 'border-accent-30 bg-accent-10 text-accent-60'
          : 'border-success-40/70 bg-success-10 text-success-60',
      )}
    >
      {pkg.badge}
    </span>
  );
}

export function WalletTopUpCard({
  offers,
  isLoadingOffers = false,
  offersError = null,
  onRetryOffers,
  isPaying = false,
  suggestedTokens,
  onPay,
}: WalletTopUpCardProps) {
  const initialCustom =
    suggestedTokens && suggestedTokens > 0
      ? suggestedTokens
      : CUSTOM_TOKEN_DEFAULT;
  const [userSelection, setUserSelection] = useState<TopUpSelection | null>(
    null,
  );
  const [customTokens, setCustomTokens] = useState<number>(initialCustom);
  const [customInputText, setCustomInputText] = useState<string>(
    toPersianDigits(initialCustom),
  );

  if (isLoadingOffers) {
    return (
      <section
        aria-label="افزایش توکن"
        className="flex flex-col gap-4 rounded-[20px] border border-primary-20/80 bg-white p-4.5 shadow-[0_2px_12px_rgba(58,53,135,0.05)] sm:gap-5 sm:p-6 md:border-white md:shadow-none"
      >
        <div className="space-y-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-60" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-16 rounded-2xl" />
        <Skeleton className="h-12 rounded-xl" />
      </section>
    );
  }

  if (offersError || !offers) {
    return (
      <section
        aria-label="افزایش توکن"
        className="flex flex-col gap-4 rounded-[20px] border border-primary-20/80 bg-white p-4.5 shadow-[0_2px_12px_rgba(58,53,135,0.05)] sm:gap-5 sm:p-6 md:border-white md:shadow-none"
      >
        <div>
          <h2 className="text-heading-5 font-bold text-primary-80 sm:text-heading-4">
            افزایش توکن
          </h2>
          <p className="mt-0.5 text-caption text-neutral-50">
            یک بسته انتخاب کنید یا تعداد دلخواه وارد کنید
          </p>
        </div>
        <div className="py-8">
          <ErrorState
            error={offersError}
            title="امکان دریافت بسته‌های توکن وجود ندارد"
            description={offersError ?? 'لطفاً دوباره تلاش کنید.'}
            onRetry={onRetryOffers}
          />
        </div>
      </section>
    );
  }

  const suggestedPackage =
    suggestedTokens && suggestedTokens > 0
      ? [...offers.packages]
          .sort((a, b) => a.tokens - b.tokens)
          .find((pkg) => pkg.tokens >= suggestedTokens)
      : undefined;

  const defaultSelection: TopUpSelection =
    suggestedTokens && suggestedTokens > 0
      ? (suggestedPackage?.id ?? 'custom')
      : (offers.packages.find((pkg) => pkg.isPopular)?.id ??
        offers.packages[0]?.id ??
        'custom');

  const selection =
    userSelection === 'custom' ||
    (userSelection != null &&
      offers.packages.some((pkg) => pkg.id === userSelection))
      ? userSelection
      : defaultSelection;

  const isCustom = selection === 'custom';
  const selectedPackage = offers.packages.find((pkg) => pkg.id === selection);

  const minTokens = offers.customMinTokens;
  const maxTokens = offers.customMaxTokens;
  const clampedCustom = clampCustomTokens(customTokens, minTokens, maxTokens);

  const activeTokens = isCustom
    ? clampedCustom
    : (selectedPackage?.tokens ?? clampedCustom);
  const activePricePerToken = isCustom
    ? offers.tokenRateToman
    : (selectedPackage?.pricePerTokenToman ?? offers.tokenRateToman);
  const activeTotalPrice = isCustom
    ? clampedCustom * offers.tokenRateToman
    : (selectedPackage?.priceToman ?? clampedCustom * offers.tokenRateToman);

  const presets = CUSTOM_TOKEN_PRESETS.filter(
    (preset) => preset >= minTokens && preset <= maxTokens,
  );

  const updateCustomTokens = (next: number) => {
    const clamped = clampCustomTokens(next, minTokens, maxTokens);
    setCustomTokens(clamped);
    setCustomInputText(toPersianDigits(clamped));
  };

  const handleCustomInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = toEnglishDigits(event.target.value).replace(/[^\d]/g, '');
    if (raw === '') {
      setCustomInputText('');
      return;
    }
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      const bounded = Math.min(maxTokens, parsed);
      setCustomInputText(toPersianDigits(bounded));
      if (bounded >= minTokens) {
        setCustomTokens(bounded);
      }
    }
  };

  const handleCustomInputBlur = () => {
    const raw = toEnglishDigits(customInputText).replace(/[^\d]/g, '');
    const parsed = raw ? Number.parseInt(raw, 10) : minTokens;
    updateCustomTokens(parsed);
  };

  const handlePayClick = () => {
    if (isCustom || !selectedPackage) {
      onPay({
        tokenAmount: activeTokens,
        expectedAmountToman: activeTotalPrice,
        tokens: activeTokens,
      });
      return;
    }

    onPay({
      packageId: selectedPackage.id,
      expectedAmountToman: selectedPackage.priceToman,
      tokens: selectedPackage.tokens,
    });
  };

  return (
    <section
      aria-label="افزایش توکن"
      className="flex flex-col gap-3 rounded-[20px] border border-primary-20/80 bg-white p-3.5 shadow-[0_2px_12px_rgba(58,53,135,0.05)] sm:gap-5 sm:p-6 md:border-white md:shadow-none"
    >
      {/* Header */}
      <div>
        <h2 className="text-heading-5 font-bold text-primary-80 sm:text-heading-4">
          افزایش توکن
        </h2>
        <p className="mt-0.5 text-caption text-neutral-50">
          یک بسته انتخاب کنید یا تعداد دلخواه وارد کنید
        </p>
      </div>

      {/* Packages + Custom option */}
      <div
        role="radiogroup"
        aria-label="انتخاب بسته توکن"
        className="flex flex-col gap-2.5 sm:gap-3"
      >
        {offers.packages.length > 0 && (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {offers.packages.map((pkg) => {
              const isSelected = selection === pkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setUserSelection(pkg.id)}
                  className={cn(
                    'group flex cursor-pointer flex-col justify-between gap-2 rounded-2xl border p-2.5 text-start transition-all sm:gap-3.5 sm:p-4',
                    isSelected
                      ? 'border-[1.5px] border-primary-60 bg-primary-10/40 shadow-[0_6px_16px_rgba(86,80,176,0.12)]'
                      : 'border-primary-10 bg-white hover:border-primary-20 hover:bg-primary-10/15',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="text-heading-mobile-4 font-extrabold text-primary-80 tabular-nums sm:text-heading-5">
                        {formatNumber(pkg.tokens)} توکن
                      </span>
                      <PackageBadge pkg={pkg} />
                    </div>
                    <RadioIndicator selected={isSelected} />
                  </div>

                  <div className="flex flex-col gap-0.5 border-t border-primary-10/80 pt-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-2 sm:pt-2.5">
                    <span className="text-paragraph-sm font-bold text-primary-80 tabular-nums sm:text-paragraph-md">
                      {formatNumber(pkg.priceToman)} تومان
                    </span>
                    <span className="text-caption text-neutral-50 tabular-nums">
                      هر توکن {formatNumber(pkg.pricePerTokenToman)} تومان
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Custom amount toggle row */}
        <button
          type="button"
          role="radio"
          aria-checked={isCustom}
          onClick={() => setUserSelection('custom')}
          className={cn(
            'flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-2.5 text-start transition-all sm:px-4 sm:py-3.5',
            isCustom
              ? 'border-[1.5px] border-primary-60 bg-primary-10/35 shadow-[0_4px_14px_rgba(86,80,176,0.08)]'
              : 'border-primary-10 bg-white hover:border-primary-20 hover:bg-primary-10/15',
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <span
              aria-hidden="true"
              className="flex size-8.5 shrink-0 items-center justify-center rounded-xl bg-primary-10 text-primary-60 sm:size-10"
            >
              <SlidersHorizontal className="size-4 sm:size-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-heading-mobile-6 font-bold text-primary-80 sm:text-heading-6">
                تعداد دلخواه
              </p>
              <p className="text-caption text-neutral-50">
                هر تعداد توکن که لازم دارید
              </p>
            </div>
          </div>

          <RadioIndicator selected={isCustom} />
        </button>

        {/* Expanded custom token stepper */}
        {isCustom && (
          <div className="flex flex-col gap-3.5 rounded-2xl border border-primary-20 bg-white p-4 shadow-[0_2px_10px_rgba(58,53,135,0.04)]">
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-paragraph-sm font-semibold text-primary-80">
                تعداد توکن
              </span>
              <span className="text-caption text-neutral-50">
                حداقل {formatNumber(minTokens)} و حداکثر{' '}
                {formatNumber(maxTokens)} توکن
              </span>
            </div>

            <div className="flex h-12 items-center justify-between rounded-xl border border-primary-20 bg-primary-10/40 px-2">
              <button
                type="button"
                aria-label="افزایش تعداد توکن"
                disabled={clampedCustom >= maxTokens}
                onClick={() => updateCustomTokens(clampedCustom + 1)}
                className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-primary-70 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="size-4.5" />
              </button>

              <input
                type="text"
                inputMode="numeric"
                aria-label="تعداد توکن دلخواه"
                value={customInputText}
                onChange={handleCustomInputChange}
                onBlur={handleCustomInputBlur}
                className="w-24 bg-transparent text-center text-heading-5 font-bold text-primary-80 tabular-nums outline-none"
              />

              <button
                type="button"
                aria-label="کاهش تعداد توکن"
                disabled={clampedCustom <= minTokens}
                onClick={() => updateCustomTokens(clampedCustom - 1)}
                className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-primary-70 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="size-4.5" />
              </button>
            </div>

            {presets.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {presets.map((preset) => {
                  const isPresetActive = clampedCustom === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => updateCustomTokens(preset)}
                      className={cn(
                        'h-8.5 min-w-13 cursor-pointer rounded-full border px-3.5 text-caption font-semibold tabular-nums transition-colors',
                        isPresetActive
                          ? 'border-primary-60 bg-primary-60 text-white shadow-[0_2px_8px_rgba(86,80,176,0.22)]'
                          : 'border-primary-20 bg-white text-primary-80 hover:bg-primary-10/60',
                      )}
                    >
                      {formatNumber(preset)}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-primary-10 pt-3 text-caption">
              <span className="text-neutral-60 tabular-nums">
                {formatNumber(clampedCustom)} توکن ×{' '}
                {formatNumber(offers.tokenRateToman)} تومان
              </span>
              <span className="text-heading-6 font-bold text-primary-80 tabular-nums">
                {formatNumber(clampedCustom * offers.tokenRateToman)} تومان
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Payment summary & CTA */}
      <div className="flex flex-col gap-2 border-t border-primary-10 pt-2.5 sm:gap-3 sm:pt-3.5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-paragraph-sm font-semibold text-primary-80">
              مبلغ قابل پرداخت
            </p>
            <p className="text-caption text-neutral-50 tabular-nums">
              {formatNumber(activeTokens)} توکن · هر توکن{' '}
              {formatNumber(activePricePerToken)} تومان
            </p>
          </div>
          <span className="text-heading-4 font-extrabold text-primary-80 tabular-nums sm:text-heading-3">
            {formatNumber(activeTotalPrice)} تومان
          </span>
        </div>

        <LoadingButton
          type="button"
          size="xl"
          radius="lg"
          isLoading={isPaying}
          loadingText="در حال ثبت پرداخت…"
          onClick={handlePayClick}
          startIcon={<Shield className="size-4.5" />}
          className="h-10.5 w-full bg-primary-70 text-button-md font-bold text-white shadow-[0_6px_18px_rgba(58,53,135,0.22)] hover:bg-primary-80 active:bg-primary-80 sm:h-12"
        >
          پرداخت و افزایش توکن
        </LoadingButton>

        <p className="flex items-center justify-center gap-1.5 text-caption text-neutral-50">
          <Lock className="size-3.5" aria-hidden="true" />
          <span>پرداخت امن از طریق درگاه بانکی</span>
        </p>
      </div>
    </section>
  );
}

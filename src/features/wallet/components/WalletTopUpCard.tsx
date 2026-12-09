import { useState, type ChangeEvent } from 'react';
import {
  Check,
  Coins,
  Lock,
  Minus,
  Plus,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { cn } from '@/lib/utils';
import { formatNumber, toEnglishDigits, toPersianDigits } from '@/utils/format';
import {
  CUSTOM_TOKEN_DEFAULT,
  CUSTOM_TOKEN_MAX,
  CUSTOM_TOKEN_MIN,
  CUSTOM_TOKEN_PRESETS,
  TOKEN_PACKAGES,
} from '../constants';
import type { TokenPackage, TopUpSelection } from '../types';

export interface WalletTopUpCardProps {
  tokenRateToman: number;
  isPaying?: boolean;
  onPay: (payload: {
    tokens: number;
    amountToman: number;
    pricePerTokenToman: number;
  }) => void;
}

function clampCustomTokens(value: number): number {
  if (!Number.isFinite(value)) return CUSTOM_TOKEN_MIN;
  return Math.min(
    CUSTOM_TOKEN_MAX,
    Math.max(CUSTOM_TOKEN_MIN, Math.round(value)),
  );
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
  tokenRateToman,
  isPaying = false,
  onPay,
}: WalletTopUpCardProps) {
  const [selection, setSelection] = useState<TopUpSelection>('pkg-50');
  const [customTokens, setCustomTokens] =
    useState<number>(CUSTOM_TOKEN_DEFAULT);
  const [customInputText, setCustomInputText] = useState<string>(
    toPersianDigits(CUSTOM_TOKEN_DEFAULT),
  );

  const isCustom = selection === 'custom';
  const defaultPackage = TOKEN_PACKAGES[2] ?? TOKEN_PACKAGES[0]!;
  const selectedPackage =
    TOKEN_PACKAGES.find((pkg) => pkg.id === selection) ?? defaultPackage;

  const activeTokens = isCustom ? customTokens : selectedPackage.tokens;
  const activePricePerToken = isCustom
    ? tokenRateToman
    : selectedPackage.pricePerTokenToman;
  const activeTotalPrice = isCustom
    ? customTokens * tokenRateToman
    : selectedPackage.priceToman;

  const updateCustomTokens = (next: number) => {
    const clamped = clampCustomTokens(next);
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
      const bounded = Math.min(CUSTOM_TOKEN_MAX, parsed);
      setCustomInputText(toPersianDigits(bounded));
      if (bounded >= CUSTOM_TOKEN_MIN) {
        setCustomTokens(bounded);
      }
    }
  };

  const handleCustomInputBlur = () => {
    const raw = toEnglishDigits(customInputText).replace(/[^\d]/g, '');
    const parsed = raw ? Number.parseInt(raw, 10) : CUSTOM_TOKEN_MIN;
    updateCustomTokens(parsed);
  };

  const handlePayClick = () => {
    onPay({
      tokens: activeTokens,
      amountToman: activeTotalPrice,
      pricePerTokenToman: activePricePerToken,
    });
  };

  return (
    <section
      aria-label="افزایش توکن"
      className="flex flex-col gap-4 rounded-[20px] border border-white bg-white p-4.5 shadow-[0_4px_14px_rgba(58,53,135,0.05)] sm:gap-5 sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-heading-5 font-bold text-primary-80 sm:text-heading-4">
            افزایش توکن
          </h2>
          <p className="mt-0.5 text-caption text-neutral-50">
            یک بسته انتخاب کنید یا تعداد دلخواه وارد کنید
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-accent-20 bg-accent-10 px-3 py-1 text-caption font-medium text-accent-70">
          <Coins className="size-3.5 text-accent-50" aria-hidden="true" />
          <span>هر توکن {formatNumber(tokenRateToman)} تومان</span>
        </div>
      </div>

      {/* Packages + Custom option */}
      <div
        role="radiogroup"
        aria-label="انتخاب بسته توکن"
        className="flex flex-col gap-3"
      >
        <div className="grid grid-cols-2 gap-3">
          {TOKEN_PACKAGES.map((pkg) => {
            const isSelected = selection === pkg.id;
            return (
              <button
                key={pkg.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelection(pkg.id)}
                className={cn(
                  'group flex cursor-pointer flex-col gap-3 rounded-2xl border p-3.5 text-start transition-all sm:p-4',
                  isSelected
                    ? 'border-[1.5px] border-primary-60 bg-primary-10/35 shadow-[0_4px_14px_rgba(86,80,176,0.1)]'
                    : 'border-primary-10 bg-white hover:border-primary-20 hover:bg-primary-10/15',
                )}
              >
                <div className="flex min-h-5 items-center justify-between gap-2">
                  <RadioIndicator selected={isSelected} />
                  <PackageBadge pkg={pkg} />
                </div>

                <div className="flex flex-col gap-0.5">
                  <span className="text-heading-mobile-4 font-bold text-primary-80 tabular-nums sm:text-heading-5">
                    {formatNumber(pkg.tokens)} توکن
                  </span>
                  <span className="text-paragraph-sm font-medium text-primary-80 tabular-nums">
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

        {/* Custom amount toggle row */}
        <button
          type="button"
          role="radio"
          aria-checked={isCustom}
          onClick={() => setSelection('custom')}
          className={cn(
            'flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-start transition-all sm:px-4 sm:py-3.5',
            isCustom
              ? 'border-[1.5px] border-primary-60 bg-primary-10/35 shadow-[0_4px_14px_rgba(86,80,176,0.08)]'
              : 'border-primary-10 bg-white hover:border-primary-20 hover:bg-primary-10/15',
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-10 text-primary-60"
            >
              <SlidersHorizontal className="size-4.5" />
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
                حداقل {formatNumber(CUSTOM_TOKEN_MIN)} و حداکثر{' '}
                {formatNumber(CUSTOM_TOKEN_MAX)} توکن
              </span>
            </div>

            <div className="flex h-12 items-center justify-between rounded-xl border border-primary-20 bg-primary-10/40 px-2">
              <button
                type="button"
                aria-label="افزایش تعداد توکن"
                disabled={customTokens >= CUSTOM_TOKEN_MAX}
                onClick={() => updateCustomTokens(customTokens + 1)}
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
                disabled={customTokens <= CUSTOM_TOKEN_MIN}
                onClick={() => updateCustomTokens(customTokens - 1)}
                className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-primary-70 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="size-4.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {CUSTOM_TOKEN_PRESETS.map((preset) => {
                const isPresetActive = customTokens === preset;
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

            <div className="flex items-center justify-between border-t border-primary-10 pt-3 text-caption">
              <span className="text-neutral-60 tabular-nums">
                {formatNumber(customTokens)} توکن ×{' '}
                {formatNumber(tokenRateToman)} تومان
              </span>
              <span className="text-heading-6 font-bold text-primary-80 tabular-nums">
                {formatNumber(customTokens * tokenRateToman)} تومان
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Payment summary & CTA */}
      <div className="flex flex-col gap-3 border-t border-primary-10 pt-3.5">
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
          loadingText="در حال انتقال به درگاه…"
          onClick={handlePayClick}
          startIcon={<Shield className="size-4.5" />}
          className="h-12 w-full bg-primary-70 text-button-md font-bold text-white shadow-[0_6px_18px_rgba(58,53,135,0.22)] hover:bg-primary-80 active:bg-primary-80"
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

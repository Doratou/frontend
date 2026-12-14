import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Clock,
  Coins,
  Crown,
  HardDrive,
  Info,
  Minus,
  Package,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Tag,
  Users,
  Wallet,
} from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { BASE_STORAGE_MIB, STORAGE_STEP_MIB } from '../config';
import {
  formatPerPersonTokens,
  formatShareTomanRange,
  formatTokens,
  formatToman,
} from '../format';
import type { StepperPreset } from '../top-up-meta';
import type { PremiumQuote } from '../types';
import { PremiumQuoteErrorAlert } from './PremiumQuoteErrorAlert';

export interface PremiumNormalMobileViewProps {
  groupTitle: string;
  minMembers: number;
  memberLimit: number;
  extraDays: number;
  extraStorageMib: number;
  onMemberLimitChange: (next: number) => void;
  onExtraDaysChange: (next: number) => void;
  onExtraStorageMibChange: (next: number) => void;
  memberPresets: readonly StepperPreset[];
  dayPresets: readonly StepperPreset[];
  storagePresets: readonly StepperPreset[];
  quote: PremiumQuote | undefined;
  isQuoteLoading: boolean;
  isQuoteFetching: boolean;
  quoteError: string | null;
  onRetryQuote: () => void;
  onPurchase: () => void;
  onTopUpWallet: (neededTokens?: number) => void;
  onOpenInfo: () => void;
  isPurchasing: boolean;
}

type MobileUpgradeStep = 'configure' | 'checkout';

const PREMIUM_PERK_CARDS = [
  {
    id: 'telegram',
    title: 'اعلان تلگرام',
    subtitle: 'خبررسانی فوری به اعضای گروه',
    icon: Bell,
  },
  {
    id: 'no-ads',
    title: 'بدون تبلیغ',
    subtitle: 'بدون هیچ آگهی و وقفه',
    icon: ShieldCheck,
  },
  {
    id: 'hamyar',
    title: 'همیار هوشمند',
    subtitle: 'برنامه‌ریزی هوشمند برای سفر',
    icon: Sparkles,
  },
  {
    id: 'storage',
    title: 'فضای گالری بیشتر',
    subtitle: 'ذخیره خاطره‌ها با کیفیت بالا',
    icon: HardDrive,
  },
] as const;

const PERK_CAROUSEL_INTERVAL_MS = 3000;

function PremiumPerksCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const count = PREMIUM_PERK_CARDS.length;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, PERK_CAROUSEL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [count]);

  return (
    <div className="flex flex-col items-center gap-2 py-0.5">
      <div
        dir="ltr"
        className="relative flex h-31 w-full items-center justify-center overflow-hidden"
      >
        {PREMIUM_PERK_CARDS.map((perk, index) => {
          const Icon = perk.icon;
          const rel = (index - activeIndex + count) % count;

          const isCenter = rel === 0;
          const isLeft = rel === 1;
          const isRight = rel === count - 1;

          const transform = isCenter
            ? 'translateX(0px) scale(1)'
            : isLeft
              ? 'translateX(-114px) scale(0.84)'
              : isRight
                ? 'translateX(114px) scale(0.84)'
                : 'translateX(0px) scale(0.72)';

          return (
            <button
              key={perk.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-current={isCenter ? 'true' : undefined}
              style={{
                transform,
                zIndex: isCenter ? 20 : isLeft || isRight ? 10 : 0,
                opacity: isCenter ? 1 : isLeft || isRight ? 0.5 : 0,
                filter: isCenter
                  ? 'blur(0px)'
                  : isLeft || isRight
                    ? 'blur(1.2px)'
                    : 'blur(2.5px)',
                pointerEvents: isCenter || isLeft || isRight ? 'auto' : 'none',
              }}
              className={cn(
                'absolute flex h-28 w-36 cursor-pointer flex-col items-center justify-center rounded-2xl border bg-[#fffdf8] px-3 py-2.5 text-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
                isCenter
                  ? 'border-[#ebdcb9] shadow-[0_10px_24px_-10px_rgba(168,118,28,0.28)]'
                  : 'border-[#efe7d6] shadow-2xs',
              )}
            >
              <Icon
                aria-hidden="true"
                className="size-6 stroke-[1.7] text-[#a67c37]"
              />
              <span
                dir="rtl"
                className="mt-1.5 text-xs font-bold text-neutral-90"
              >
                {perk.title}
              </span>
              <span
                dir="rtl"
                className="mt-0.5 line-clamp-2 text-[10.5px] leading-4 text-neutral-60"
              >
                {perk.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Minimal indicator dots */}
      <div className="flex items-center justify-center gap-1.5">
        {PREMIUM_PERK_CARDS.map((perk, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={perk.id}
              type="button"
              aria-label={perk.title}
              onClick={() => setActiveIndex(index)}
              className={cn(
                'h-1.5 cursor-pointer rounded-full transition-all duration-300',
                isActive ? 'w-4 bg-[#d99214]' : 'w-1.5 bg-[#e5dcc9]',
              )}
            />
          );
        })}
      </div>
    </div>
  );
}

export function PremiumNormalMobileView({
  groupTitle,
  minMembers,
  memberLimit,
  extraDays,
  extraStorageMib,
  onMemberLimitChange,
  onExtraDaysChange,
  onExtraStorageMibChange,
  memberPresets,
  dayPresets,
  storagePresets,
  quote,
  isQuoteLoading,
  isQuoteFetching,
  quoteError,
  onRetryQuote,
  onPurchase,
  onTopUpWallet,
  onOpenInfo,
  isPurchasing,
}: PremiumNormalMobileViewProps) {
  const [step, setStep] = useState<MobileUpgradeStep>('configure');

  const maxMemberSlider = Math.max(30, minMembers + 10);
  const totalStorageMib = BASE_STORAGE_MIB + extraStorageMib;
  const hamyarTotal = quote?.resultingPlan.hamyarUsesTotal ?? 4;
  const shareMemberCount = quote?.sharePreview.memberCount ?? memberLimit;
  const hasEnoughBalance = quote ? quote.missingTokens <= 0 : true;
  const walletAfterTokens =
    quote?.walletAfterTokens ??
    (quote ? Math.max(0, quote.walletBalanceTokens - quote.priceTokens) : 0);

  if (step === 'checkout') {
    return (
      <div dir="rtl" className="flex flex-col gap-3.5 lg:hidden">
        {/* Step 2 Top Bar */}
        <div className="flex items-center justify-between gap-2 px-0.5">
          <button
            type="button"
            onClick={() => setStep('configure')}
            aria-label="بازگشت به ساخت پلن"
            className="flex size-9 cursor-pointer items-center justify-center rounded-xl border border-neutral-20 bg-white text-neutral-80 shadow-2xs transition-colors hover:bg-neutral-10"
          >
            <ArrowRight className="size-4.5" />
          </button>

          <h2 className="text-sm font-bold text-neutral-90">
            تایید نهایی و خرید پلن
          </h2>

          <button
            type="button"
            onClick={onOpenInfo}
            aria-label="جزئیات و راهنما"
            className="flex size-9 cursor-pointer items-center justify-center rounded-xl border border-neutral-20 bg-white text-neutral-70 shadow-2xs transition-colors hover:bg-neutral-10"
          >
            <Info className="size-4.5" />
          </button>
        </div>

        {/* Card 1: Selected Plan Specs */}
        <section className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-3.5 shadow-2xs">
          <div className="flex items-center gap-1.5">
            <Package className="size-4 text-[#d0901d]" />
            <h3 className="text-xs font-bold text-neutral-90">
              مشخصات پلن انتخابی
            </h3>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-neutral-20/80 bg-neutral-10/50 px-1.5 py-2.5 text-center">
              <Users className="size-4 text-neutral-70" />
              <span className="text-[11px] font-bold text-neutral-90 tabular-nums">
                {formatNumber(memberLimit)} نفر
              </span>
            </div>

            <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-neutral-20/80 bg-neutral-10/50 px-1.5 py-2.5 text-center">
              <Clock className="size-4 text-neutral-70" />
              <span className="text-[11px] font-bold text-neutral-90 tabular-nums">
                {formatNumber(extraDays)} روز
              </span>
            </div>

            <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-neutral-20/80 bg-neutral-10/50 px-1.5 py-2.5 text-center">
              <HardDrive className="size-4 text-neutral-70" />
              <span className="text-[11px] font-bold text-neutral-90 tabular-nums">
                {formatNumber(totalStorageMib)}MB
              </span>
            </div>

            <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-neutral-20/80 bg-neutral-10/50 px-1.5 py-2.5 text-center">
              <Sparkles className="size-4 text-[#018576]" />
              <span className="text-[11px] font-bold text-neutral-90 tabular-nums">
                {formatNumber(hamyarTotal)} همیار
              </span>
            </div>
          </div>
        </section>

        {/* Quote Loading / Error / Cards */}
        {quoteError ? (
          <PremiumQuoteErrorAlert
            message={quoteError}
            onRetry={onRetryQuote}
          />
        ) : isQuoteLoading && !quote ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </div>
        ) : quote ? (
          <>
            {/* Card 2: Financial Breakdown & Dong Split */}
            <section
              className={cn(
                'flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-3.5 shadow-2xs transition-opacity',
                isQuoteFetching && 'opacity-65',
              )}
            >
              <div className="flex items-center gap-1.5">
                <Coins className="size-4 text-[#d0901d]" />
                <h3 className="text-xs font-bold text-neutral-90">
                  تفکیک مالی و تسهیم دنگ
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col justify-between gap-1.5 rounded-xl bg-[#faf8f4] p-3 text-right">
                  <span className="text-[11px] text-neutral-60">
                    سهم هر عضو (دنگ)
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold text-neutral-90 tabular-nums">
                      {formatPerPersonTokens(
                        quote.priceTokens,
                        shareMemberCount,
                      )}
                    </span>
                    {quote.sharePreview.maxShareToman > 0 && (
                      <span className="text-[11px] text-neutral-60 tabular-nums">
                        {formatShareTomanRange(quote.sharePreview)}
                      </span>
                    )}
                  </div>
                  <span className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-medium text-[#92400e]">
                    <Users className="size-3" />
                    قابل ثبت در دنگ اکیپ
                  </span>
                </div>

                <div className="flex flex-col justify-between gap-1.5 rounded-xl bg-[#faf8f4] p-3 text-right">
                  <span className="text-[11px] text-neutral-60">
                    هزینه کل اکیپ
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold text-neutral-90 tabular-nums">
                      {formatTokens(quote.priceTokens)}
                    </span>
                    {quote.amountToman > 0 && (
                      <span className="text-[11px] text-neutral-60 tabular-nums">
                        {formatToman(quote.amountToman)}
                      </span>
                    )}
                  </div>
                  {quote.discountTokens > 0 ? (
                    <span className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#018576]">
                      <Tag className="size-3" />
                      تخفیف: {formatTokens(quote.discountTokens)}
                    </span>
                  ) : (
                    <span className="mt-1 text-[10.5px] text-neutral-50">
                      بدون هزینه پنهان
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* Card 3: Wallet & Payment Status */}
            <section
              className={cn(
                'flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-3.5 shadow-2xs transition-opacity',
                isQuoteFetching && 'opacity-65',
              )}
            >
              <div className="flex items-center gap-1.5">
                <Wallet className="size-4 text-primary-70" />
                <h3 className="text-xs font-bold text-neutral-90">
                  وضعیت کیف پول و پرداخت
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1 rounded-xl border border-primary-20/70 bg-primary-10/45 p-3 text-right">
                  <span className="text-[11px] text-neutral-60">
                    موجودی کیف پول
                  </span>
                  <span className="text-sm font-bold text-primary-80 tabular-nums">
                    {formatTokens(quote.walletBalanceTokens)}
                  </span>
                  {quote.tokenPriceToman > 0 && (
                    <span className="text-[10.5px] text-neutral-50 tabular-nums">
                      {formatNumber(
                        quote.walletBalanceTokens * quote.tokenPriceToman * 10,
                      )}{' '}
                      ریال
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1 rounded-xl border border-[#f2d7ad]/80 bg-[#fffaf0] p-3 text-right">
                  <span className="text-[11px] text-neutral-60">
                    مبلغ قابل پرداخت
                  </span>
                  <span className="text-sm font-bold text-[#b45309] tabular-nums">
                    {formatTokens(quote.priceTokens)}
                  </span>
                  {quote.amountToman > 0 && (
                    <span className="text-[10.5px] text-neutral-50 tabular-nums">
                      {formatNumber(quote.amountToman * 10)} ریال
                    </span>
                  )}
                </div>
              </div>

              {hasEnoughBalance ? (
                <div className="flex items-center justify-center rounded-xl border border-[#14b8a6]/30 bg-[#ecfdf5] px-3 py-2 text-[11px] font-semibold text-[#018576] tabular-nums">
                  ✓ موجودی کافی است · مانده پس از خرید:{' '}
                  {formatTokens(walletAfterTokens)}
                </div>
              ) : (
                <div className="flex items-center justify-center rounded-xl border border-warning-30 bg-warning-10 px-3 py-2 text-[11px] font-semibold text-warning-60 tabular-nums">
                  موجودی کافی نیست · کمبود: {formatTokens(quote.missingTokens)}
                </div>
              )}
            </section>

            {/* Primary CTA */}
            {hasEnoughBalance ? (
              <LoadingButton
                type="button"
                tone="accent"
                size="lg"
                radius="md"
                loading={isPurchasing}
                disabled={isQuoteFetching}
                onClick={onPurchase}
                startIcon={<Crown className="size-4.5" />}
                className="h-12 w-full bg-[#e6a42b] text-sm font-bold text-[#4a2b00] shadow-sm hover:bg-[#d89620]"
              >
                پریمیوم کردن اکیپ
              </LoadingButton>
            ) : (
              <LoadingButton
                type="button"
                tone="primary"
                size="lg"
                radius="md"
                disabled={isQuoteFetching}
                onClick={() => onTopUpWallet(quote.missingTokens)}
                startIcon={<Wallet className="size-4.5" />}
                className="h-12 w-full text-sm font-bold"
              >
                شارژ کیف پول ({formatTokens(quote.missingTokens)})
              </LoadingButton>
            )}

            {/* Expiry Note */}
            <div className="flex items-center gap-2 rounded-xl border border-[#f2d7ad]/80 bg-[#fff8eb] px-3 py-2 text-[11px] text-[#7f5201]">
              <Info className="size-3.5 shrink-0 text-[#d0901d]" />
              <span>
                پس از پایان دوره، اکیپ وارد فرآیند تسویه و آرشیو می‌شود.
              </span>
            </div>
          </>
        ) : null}
      </div>
    );
  }

  /* Step 1: Plan Configuration */
  return (
    <div dir="rtl" className="flex flex-col gap-3.5 lg:hidden">
      {/* Top Golden Banner */}
      <section className="flex items-center gap-3 rounded-2xl border border-[#f2d7ad] bg-linear-to-l from-[#fffbf2] to-[#fff4e0] p-3.5 shadow-2xs">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#f5b433] to-[#d99214] text-[#593400] shadow-xs"
        >
          <Crown className="size-5.5 stroke-[2]" />
        </span>
        <div className="min-w-0 flex-1 text-right">
          <h2 className="truncate text-sm font-bold text-[#593400]">
            اکیپ «{groupTitle}»
          </h2>
          <p className="mt-0.5 text-[11px] text-[#8a5a10]">
            ارتقا به پریمیوم با امکانات کامل و بدون تبلیغات
          </p>
        </div>
      </section>

      {/* Animated Minimal Perks Carousel */}
      <PremiumPerksCarousel />

      {/* Section Title */}
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-1.5">
          <Settings className="size-4 text-neutral-70" />
          <h3 className="text-xs font-bold text-neutral-90">
            ساخت پلن دلخواه شما
          </h3>
        </div>

        <button
          type="button"
          onClick={onOpenInfo}
          className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#018576]"
        >
          <Info className="size-3.5" />
          <span>جزئیات</span>
        </button>
      </div>

      {/* Slider Card 1: Members */}
      <section className="flex flex-col gap-3 rounded-xl border border-[#ebe8e0] bg-white px-3.5 py-3 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-neutral-90">تعداد نفرات</span>
          <span className="text-[11px] text-neutral-50 tabular-nums">
            از {formatNumber(minMembers)} نفر فعلی
          </span>
        </div>

        <input
          type="range"
          min={minMembers}
          max={maxMemberSlider}
          step={1}
          value={Math.min(maxMemberSlider, memberLimit)}
          disabled={isPurchasing}
          onChange={(e) => onMemberLimitChange(Number(e.target.value))}
          aria-label="تعداد نفرات"
          style={{
            background: `linear-gradient(to left, #e6a42b 0%, #e6a42b ${
              ((Math.min(maxMemberSlider, memberLimit) - minMembers) /
                Math.max(1, maxMemberSlider - minMembers)) *
              100
            }%, #e7e5e4 ${
              ((Math.min(maxMemberSlider, memberLimit) - minMembers) /
                Math.max(1, maxMemberSlider - minMembers)) *
              100
            }%, #e7e5e4 100%)`,
          }}
          className="dorato-golden-slider w-full cursor-pointer"
        />

        <div className="flex items-center justify-between gap-1.5">
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              disabled={isPurchasing}
              onClick={() => onMemberLimitChange(memberLimit + 1)}
              aria-label="افزایش نفرات"
              className="flex size-6.5 cursor-pointer items-center justify-center rounded-lg border border-[#e5e2da] bg-[#faf9f6] text-neutral-80 transition-colors hover:bg-[#f3f1eb] active:scale-95"
            >
              <Plus className="size-3.5" />
            </button>
            <span className="min-w-10 text-center text-xs font-bold whitespace-nowrap text-neutral-90 tabular-nums">
              {formatNumber(memberLimit)} نفر
            </span>
            <button
              type="button"
              disabled={isPurchasing || memberLimit <= minMembers}
              onClick={() =>
                onMemberLimitChange(Math.max(minMembers, memberLimit - 1))
              }
              aria-label="کاهش نفرات"
              className="flex size-6.5 cursor-pointer items-center justify-center rounded-lg border border-[#e5e2da] bg-[#faf9f6] text-neutral-80 transition-colors hover:bg-[#f3f1eb] disabled:opacity-35 active:scale-95"
            >
              <Minus className="size-3.5" />
            </button>
          </div>

          <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
            {memberPresets
              .filter((p) => p.value >= minMembers)
              .map((preset) => {
                const active = memberLimit === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    disabled={isPurchasing}
                    onClick={() => onMemberLimitChange(preset.value)}
                    className={cn(
                      'shrink-0 cursor-pointer rounded-lg border px-2 py-1 text-[10.5px] leading-4 font-medium whitespace-nowrap transition-colors',
                      active
                        ? 'border-[#e6a42b]/80 bg-[#fff3d6] font-bold text-[#7f5201]'
                        : 'border-[#e8e5dd] bg-white text-neutral-70 hover:bg-[#faf9f6]',
                    )}
                  >
                    {preset.label}
                  </button>
                );
              })}
          </div>
        </div>
      </section>

      {/* Slider Card 2: Duration */}
      <section className="flex flex-col gap-3 rounded-xl border border-[#ebe8e0] bg-white px-3.5 py-3 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-neutral-90">مدت پریمیوم</span>
          <span className="text-[11px] text-neutral-50">حداقل ۱ روز</span>
        </div>

        <input
          type="range"
          min={1}
          max={60}
          step={1}
          value={Math.min(60, extraDays)}
          disabled={isPurchasing}
          onChange={(e) => onExtraDaysChange(Number(e.target.value))}
          aria-label="مدت پریمیوم"
          style={{
            background: `linear-gradient(to left, #e6a42b 0%, #e6a42b ${
              ((Math.min(60, extraDays) - 1) / 59) * 100
            }%, #e7e5e4 ${
              ((Math.min(60, extraDays) - 1) / 59) * 100
            }%, #e7e5e4 100%)`,
          }}
          className="dorato-golden-slider w-full cursor-pointer"
        />

        <div className="flex items-center justify-between gap-1.5">
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              disabled={isPurchasing}
              onClick={() => onExtraDaysChange(extraDays + 1)}
              aria-label="افزایش مدت"
              className="flex size-6.5 cursor-pointer items-center justify-center rounded-lg border border-[#e5e2da] bg-[#faf9f6] text-neutral-80 transition-colors hover:bg-[#f3f1eb] active:scale-95"
            >
              <Plus className="size-3.5" />
            </button>
            <span className="min-w-10 text-center text-xs font-bold whitespace-nowrap text-neutral-90 tabular-nums">
              {formatNumber(extraDays)} روز
            </span>
            <button
              type="button"
              disabled={isPurchasing || extraDays <= 1}
              onClick={() => onExtraDaysChange(Math.max(1, extraDays - 1))}
              aria-label="کاهش مدت"
              className="flex size-6.5 cursor-pointer items-center justify-center rounded-lg border border-[#e5e2da] bg-[#faf9f6] text-neutral-80 transition-colors hover:bg-[#f3f1eb] disabled:opacity-35 active:scale-95"
            >
              <Minus className="size-3.5" />
            </button>
          </div>

          <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
            {dayPresets.map((preset) => {
              const active = extraDays === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  disabled={isPurchasing}
                  onClick={() => onExtraDaysChange(preset.value)}
                  className={cn(
                    'shrink-0 cursor-pointer rounded-lg border px-2 py-1 text-[10.5px] leading-4 font-medium whitespace-nowrap transition-colors',
                    active
                      ? 'border-[#e6a42b]/80 bg-[#fff3d6] font-bold text-[#7f5201]'
                      : 'border-[#e8e5dd] bg-white text-neutral-70 hover:bg-[#faf9f6]',
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Slider Card 3: Extra Storage */}
      <section className="flex flex-col gap-3 rounded-xl border border-[#ebe8e0] bg-white px-3.5 py-3 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-neutral-90">
            فضای اضافه‌ی تصاویر
          </span>
          <span className="text-[11px] text-neutral-50 tabular-nums">
            مجموع {formatNumber(totalStorageMib)}MB
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={1500}
          step={STORAGE_STEP_MIB}
          value={Math.min(1500, extraStorageMib)}
          disabled={isPurchasing}
          onChange={(e) => onExtraStorageMibChange(Number(e.target.value))}
          aria-label="فضای اضافه‌ی تصاویر"
          style={{
            background: `linear-gradient(to left, #e6a42b 0%, #e6a42b ${
              (Math.min(1500, extraStorageMib) / 1500) * 100
            }%, #e7e5e4 ${
              (Math.min(1500, extraStorageMib) / 1500) * 100
            }%, #e7e5e4 100%)`,
          }}
          className="dorato-golden-slider w-full cursor-pointer"
        />

        <div className="grid grid-cols-4 gap-1.5">
          {storagePresets.map((preset) => {
            const active = extraStorageMib === preset.value;
            return (
              <button
                key={preset.value}
                type="button"
                disabled={isPurchasing}
                onClick={() => onExtraStorageMibChange(preset.value)}
                className={cn(
                  'cursor-pointer rounded-lg border px-1 py-1.5 text-center text-[10.5px] leading-4 font-medium whitespace-nowrap transition-colors',
                  active
                    ? 'border-[#e6a42b]/80 bg-[#fff3d6] font-bold text-[#7f5201]'
                    : 'border-[#e8e5dd] bg-white text-neutral-70 hover:bg-[#faf9f6]',
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Sticky-like Action Bar to Step 2 */}
      <div className="mt-1 flex items-center justify-between gap-3 rounded-2xl border border-[#f2d7ad] bg-white p-3 shadow-[0_6px_20px_-6px_rgba(0,0,0,0.10)]">
        <div className="flex flex-col text-right">
          <span className="text-[10.5px] text-neutral-60">هزینه کل پلن</span>
          <span className="text-sm font-bold text-primary-80 tabular-nums">
            {isQuoteLoading && !quote
              ? '...'
              : quote
                ? formatTokens(quote.priceTokens)
                : '—'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setStep('checkout')}
          className="m-0 flex h-10.5 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#e6a42b] px-4 text-xs font-bold text-[#4a2b00] shadow-xs transition-colors hover:bg-[#d89620] active:scale-95"
        >
          <span>ادامه و بررسی نهایی</span>
          <ArrowLeft className="size-4" />
        </button>
      </div>
    </div>
  );
}

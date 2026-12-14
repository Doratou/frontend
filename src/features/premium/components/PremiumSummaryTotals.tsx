import { Coins, Crown, Info, Wallet } from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/utils/format';
import {
  formatPerPersonTokens,
  formatPersianLongDate,
  formatShareTomanRange,
  formatTokens,
  formatToman,
} from '../format';
import type { PremiumQuote } from '../types';

export interface PremiumSummaryTotalsProps {
  memberLimit: number;
  quote: PremiumQuote | undefined;
  isQuoteFetching: boolean;
  onPurchase: () => void;
  onTopUpWallet: (neededTokens?: number) => void;
  isPurchasing: boolean;
}

export function PremiumSummaryTotals({
  memberLimit,
  quote,
  isQuoteFetching,
  onPurchase,
  onTopUpWallet,
  isPurchasing,
}: PremiumSummaryTotalsProps) {
  const hasEnoughBalance = quote ? quote.missingTokens <= 0 : true;
  const shareMemberCount = quote?.sharePreview.memberCount ?? memberLimit;

  return (
    <>
      <div
        aria-live="polite"
        aria-busy={isQuoteFetching}
        className={`flex items-center justify-between gap-3 transition-opacity ${
          isQuoteFetching ? 'opacity-60' : 'opacity-100'
        }`}
      >
        <span className="text-paragraph-sm font-medium text-neutral-70">
          هزینه‌ی کل
        </span>
        <div className="flex flex-col items-end">
          <div className="flex items-baseline gap-1.5">
            <span className="text-heading-2 font-bold text-primary-80 tabular-nums sm:text-heading-1">
              {quote ? formatNumber(quote.priceTokens) : '—'}
            </span>
            <span className="text-button-md text-accent-70">توکن</span>
          </div>
          <span className="min-h-4.5 text-caption text-neutral-70 tabular-nums">
            {quote && quote.amountToman > 0
              ? `حدود ${formatToman(quote.amountToman)}`
              : ''}
          </span>
        </div>
      </div>

      {/* Borderless tinted inset (no nested card) */}
      <div className="flex items-center justify-between gap-2.5 rounded-xl bg-accent-10/80 px-3 py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-accent-70"
          >
            <Coins className="size-4" />
          </span>
          <div className="min-w-0 flex-1 text-right">
            <p className="text-caption font-semibold text-accent-80">
              سهم هر نفر در دنگ
            </p>
            <p className="text-caption whitespace-nowrap text-accent-70">
              تقسیم در دنگ اختیاری است
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end text-end">
          <span className="text-button-md font-bold text-accent-80 tabular-nums">
            {quote
              ? formatPerPersonTokens(quote.priceTokens, shareMemberCount)
              : '—'}
          </span>
          <span className="min-h-4 text-caption whitespace-nowrap text-accent-70 tabular-nums">
            {quote && quote.sharePreview.maxShareToman > 0
              ? `حدود ${formatShareTomanRange(quote.sharePreview)}`
              : ''}
          </span>
        </div>
      </div>

      {/* Wallet & expiry details */}
      <div className="flex flex-col gap-2 rounded-xl border border-neutral-20/80 bg-neutral-10/60 px-3.5 py-3 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-caption font-medium text-neutral-70">
            اعتبار پریمیوم تا
          </span>
          <span className="font-bold text-primary-80 tabular-nums">
            {quote?.resultingPlan.premiumUntil
              ? formatPersianLongDate(quote.resultingPlan.premiumUntil)
              : '—'}
          </span>
        </div>

        <div className="h-px w-full bg-neutral-20/70" />

        {hasEnoughBalance ? (
          <div className="flex items-center justify-between gap-2">
            <span className="text-caption font-medium text-neutral-70">
              موجودی کیف پول
            </span>
            <div className="flex items-baseline gap-1.5 text-end">
              <span className="font-bold text-primary-80 tabular-nums">
                {quote ? formatTokens(quote.walletBalanceTokens) : '—'}
              </span>
              {quote && quote.walletAfterTokens !== null && (
                <span className="text-caption text-neutral-60 tabular-nums">
                  (مانده: {formatTokens(quote.walletAfterTokens)})
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <span className="text-caption font-medium text-danger-50">
              کمبود موجودی
            </span>
            <div className="flex items-baseline gap-1.5 text-end">
              <span className="font-bold text-danger-50 tabular-nums">
                {quote ? formatTokens(quote.missingTokens) : '—'}
              </span>
              <span className="text-caption text-neutral-60 tabular-nums">
                (موجودی: {quote ? formatTokens(quote.walletBalanceTokens) : '—'}
                )
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-auto flex flex-col gap-2">
        {hasEnoughBalance ? (
          <LoadingButton
            type="button"
            tone="accent"
            size="lg"
            radius="lg"
            isLoading={isPurchasing}
            loadingText="در حال فعال‌سازی…"
            disabled={!quote || isQuoteFetching}
            onClick={onPurchase}
            startIcon={<Crown className="size-5" />}
            className="w-full text-accent-80 hover:text-accent-80"
          >
            پریمیوم کردن اکیپ
          </LoadingButton>
        ) : (
          <Button
            type="button"
            tone="primary"
            size="lg"
            radius="lg"
            onClick={() => onTopUpWallet(quote?.missingTokens)}
            startIcon={<Wallet className="size-5" />}
            className="w-full"
          >
            افزایش موجودی توکن
          </Button>
        )}

        <p className="flex items-center gap-1.5 text-right text-caption text-neutral-70">
          <Info
            aria-hidden="true"
            className="size-3.5 shrink-0 text-neutral-60"
          />
          <span>
            {hasEnoughBalance
              ? 'پس از پایان پریمیوم، اکیپ وارد تسویه و آرشیو می‌شود.'
              : 'پس از شارژ کیف پول، با همین تنظیمات به این صفحه برمی‌گردی.'}
          </span>
        </p>
      </div>
    </>
  );
}

import { ReceiptText, Sparkles } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { formatNumber } from '@/utils/format';
import { BASE_STORAGE_MIB, INITIAL_FREE_HAMYAR_USES } from '../config';
import { formatMib, formatTokens } from '../format';
import type { PremiumQuote } from '../types';
import { PremiumQuoteErrorAlert } from './PremiumQuoteErrorAlert';
import { PremiumSummaryTotals } from './PremiumSummaryTotals';

export interface PremiumSummaryCardProps {
  memberLimit: number;
  extraDays: number;
  extraStorageMib: number;
  quote: PremiumQuote | undefined;
  isQuoteLoading: boolean;
  isQuoteFetching: boolean;
  quoteError: string | null;
  onRetryQuote: () => void;
  onPurchase: () => void;
  onTopUpWallet: (neededTokens?: number) => void;
  isPurchasing: boolean;
}

export function PremiumSummaryCard({
  memberLimit,
  extraDays,
  extraStorageMib,
  quote,
  isQuoteLoading,
  isQuoteFetching,
  quoteError,
  onRetryQuote,
  onPurchase,
  onTopUpWallet,
  isPurchasing,
}: PremiumSummaryCardProps) {
  const totalStorageMib = BASE_STORAGE_MIB + extraStorageMib;
  const discountTokens = quote?.discountTokens ?? 0;

  return (
    <section className="flex h-full w-full flex-col gap-3.5 rounded-2xl border border-accent-30 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-accent-30 bg-accent-10 text-accent-70"
          >
            <ReceiptText className="size-4.5" />
          </span>
          <h2 className="text-heading-5 text-primary-80">خلاصه‌ی پلن</h2>
        </div>

        {discountTokens > 0 && (
          <span className="shrink-0 rounded-full border border-success-30 bg-success-10 px-2.5 py-0.5 text-caption font-medium text-success-60 tabular-nums">
            {formatTokens(discountTokens)} تخفیف
          </span>
        )}
      </div>

      {/* Compact single-glance plan recap */}
      <div className="flex flex-wrap items-center gap-1.5 text-caption">
        <span className="rounded-lg bg-neutral-10 px-2.5 py-1 font-medium text-primary-80 tabular-nums">
          {formatNumber(memberLimit)} نفر
        </span>
        <span className="rounded-lg bg-neutral-10 px-2.5 py-1 font-medium text-primary-80 tabular-nums">
          {formatNumber(extraDays)} روز
        </span>
        <span className="rounded-lg bg-neutral-10 px-2.5 py-1 font-medium text-primary-80 tabular-nums">
          {formatMib(totalStorageMib)} فضا
        </span>
        <span className="inline-flex items-center gap-1 rounded-lg bg-success-10 px-2.5 py-1 font-medium text-success-60 tabular-nums">
          <Sparkles aria-hidden="true" className="size-3.5" />
          <span>{formatNumber(INITIAL_FREE_HAMYAR_USES)} همیار رایگان</span>
        </span>
      </div>

      <div className="h-px w-full bg-neutral-20" />

      {quoteError ? (
        <PremiumQuoteErrorAlert
          message={quoteError}
          onRetry={onRetryQuote}
          retryLabel="محاسبه مجدد قیمت"
          className="rounded-xl p-3.5"
        />
      ) : isQuoteLoading && !quote ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
      ) : (
        <PremiumSummaryTotals
          memberLimit={memberLimit}
          quote={quote}
          isQuoteFetching={isQuoteFetching}
          onPurchase={onPurchase}
          onTopUpWallet={onTopUpWallet}
          isPurchasing={isPurchasing}
        />
      )}
    </section>
  );
}

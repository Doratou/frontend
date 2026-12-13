import { ReceiptText } from 'lucide-react';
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

  return (
    <section className="flex w-full flex-col gap-4 rounded-2xl border border-accent-30 bg-white p-5">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-accent-30 bg-accent-10 text-accent-60"
        >
          <ReceiptText className="size-5.5" />
        </span>
        <div className="min-w-0 flex-1 text-right">
          <h2 className="text-heading-5 text-primary-80">خلاصه‌ی پلن</h2>
          <p className="text-caption text-neutral-70">
            قیمت با تغییر هر مورد به‌روز می‌شود
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-paragraph-sm text-neutral-70">تعداد نفرات</span>
          <span className="font-bold text-primary-80">
            {formatNumber(memberLimit)} نفر
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-paragraph-sm text-neutral-70">مدت پریمیوم</span>
          <span className="font-bold text-primary-80">
            {formatNumber(extraDays)} روز
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-paragraph-sm text-neutral-70">
            فضای اضافه‌ی تصاویر
          </span>
          <span className="font-bold text-primary-80">
            {formatMib(extraStorageMib)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-paragraph-sm text-neutral-70">
            مجموع فضا (با {formatNumber(BASE_STORAGE_MIB)} مگابایت رایگان)
          </span>
          <span className="font-bold text-primary-80">
            {formatMib(totalStorageMib)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-paragraph-sm text-neutral-70">
            همیار هوشمند
          </span>
          <span className="font-bold text-success-60">
            {formatNumber(INITIAL_FREE_HAMYAR_USES)} درخواست رایگان
          </span>
        </div>

        {quote && quote.discountTokens > 0 && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-paragraph-sm text-neutral-70">تخفیف پلن</span>
            <span className="font-bold text-success-60">
              {formatTokens(quote.discountTokens)} تخفیف
            </span>
          </div>
        )}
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
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-10.5 w-full rounded-xl" />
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

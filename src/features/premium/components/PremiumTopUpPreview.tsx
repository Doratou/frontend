import { Wallet } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { formatNumber } from '@/utils/format';
import {
  formatPerPersonTokens,
  formatShareTomanRange,
  formatTokens,
} from '../format';
import type { PremiumQuote } from '../types';
import { PremiumQuoteErrorAlert } from './PremiumQuoteErrorAlert';

export interface PremiumTopUpPreviewProps {
  newMetricLabel: string;
  newMetricValue: string;
  costLabel: string;
  afterBalanceLabel: string;
  fallbackMemberCount: number;
  quote: PremiumQuote | undefined;
  isLoading: boolean;
  isFetching: boolean;
  errorMessage: string | null;
  onRetry: () => void;
}

export function PremiumTopUpPreview({
  newMetricLabel,
  newMetricValue,
  costLabel,
  afterBalanceLabel,
  fallbackMemberCount,
  quote,
  isLoading,
  isFetching,
  errorMessage,
  onRetry,
}: PremiumTopUpPreviewProps) {
  if (errorMessage) {
    return <PremiumQuoteErrorAlert message={errorMessage} onRetry={onRetry} />;
  }

  if (isLoading && !quote) {
    return <Skeleton className="h-36 w-full rounded-2xl" />;
  }

  const hasEnoughBalance = quote ? quote.missingTokens <= 0 : true;
  const memberCount = quote?.sharePreview.memberCount || fallbackMemberCount;

  return (
    <div
      aria-live="polite"
      aria-busy={isFetching}
      className={`flex flex-col divide-y divide-[#f2e2be]/75 rounded-2xl border border-[#f2e2be] bg-[#fffaf0] px-4 py-1 text-sm transition-opacity ${
        isFetching ? 'opacity-60' : 'opacity-100'
      }`}
    >
      <div className="flex items-center justify-between gap-2 py-3">
        <span className="text-xs font-medium text-neutral-70">
          {newMetricLabel}
        </span>
        <span className="text-sm font-extrabold text-secondary-70 tabular-nums">
          {newMetricValue}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 py-3">
        <span className="text-xs font-medium text-neutral-70">{costLabel}</span>
        {quote ? (
          <div className="flex flex-col items-end text-end tabular-nums">
            <span className="text-xs font-extrabold text-neutral-80">
              {formatTokens(quote.priceTokens)}
            </span>
            {quote.amountToman > 0 && (
              <span className="text-[11px] font-medium text-neutral-60">
                {formatNumber(quote.amountToman)} تومان
              </span>
            )}
          </div>
        ) : (
          <span className="font-bold text-neutral-80">—</span>
        )}
      </div>

      {quote && quote.discountTokens > 0 && (
        <div className="flex items-center justify-between gap-2 py-3">
          <span className="text-xs font-medium text-neutral-70">
            تخفیف اعمال‌شده
          </span>
          <span className="text-xs font-extrabold text-success-60 tabular-nums">
            {formatTokens(quote.discountTokens)}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 py-3">
        <span className="text-xs font-medium text-neutral-70">
          سهم هر نفر (در صورت تقسیم)
        </span>
        {quote ? (
          <div className="flex flex-col items-end text-end tabular-nums">
            <span className="text-xs font-extrabold text-neutral-80">
              {formatPerPersonTokens(quote.priceTokens, memberCount)}
            </span>
            {quote.sharePreview.maxShareToman > 0 && (
              <span className="text-[11px] font-medium text-neutral-60">
                {formatShareTomanRange(quote.sharePreview)}
              </span>
            )}
          </div>
        ) : (
          <span className="font-bold text-neutral-80">—</span>
        )}
      </div>

      {hasEnoughBalance ? (
        <div className="flex items-center justify-between gap-2 py-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-70">
            <Wallet className="size-3.5 text-neutral-60" aria-hidden="true" />
            <span>{afterBalanceLabel}</span>
          </span>
          <span className="text-xs font-extrabold text-neutral-80 tabular-nums">
            {quote && quote.walletAfterTokens !== null
              ? formatTokens(quote.walletAfterTokens)
              : '—'}
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 py-3 text-danger-50">
          <span className="text-xs font-medium">کمبود موجودی</span>
          <span className="text-xs font-extrabold tabular-nums">
            {quote ? formatTokens(quote.missingTokens) : '—'}
          </span>
        </div>
      )}
    </div>
  );
}

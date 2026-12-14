import { Skeleton } from '@/components/ui/skeleton';
import {
  formatPerPersonTokens,
  formatShareTomanRange,
  formatTokens,
  formatTokensAndToman,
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
      className={`flex flex-col gap-3 rounded-2xl border border-accent-30 bg-accent-10 p-4 text-sm transition-opacity ${
        isFetching ? 'opacity-60' : 'opacity-100'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-paragraph-sm text-accent-70">
          {newMetricLabel}
        </span>
        <span className="font-bold text-accent-80 tabular-nums">
          {newMetricValue}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-paragraph-sm text-accent-70">{costLabel}</span>
        <span className="font-bold text-accent-80 tabular-nums">
          {quote
            ? formatTokensAndToman(
                quote.priceTokens,
                quote.amountToman > 0 ? quote.amountToman : null,
              )
            : '—'}
        </span>
      </div>

      {quote && quote.discountTokens > 0 && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-paragraph-sm text-accent-70">
            تخفیف اعمال‌شده
          </span>
          <span className="font-bold text-success-60 tabular-nums">
            {formatTokens(quote.discountTokens)}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <span className="text-paragraph-sm text-accent-70">
          سهم هر نفر در صورت تقسیم
        </span>
        <span className="font-bold text-accent-80 tabular-nums">
          {quote
            ? `${formatPerPersonTokens(quote.priceTokens, memberCount)}${
                quote.sharePreview.maxShareToman > 0
                  ? ` · ${formatShareTomanRange(quote.sharePreview)}`
                  : ''
              }`
            : '—'}
        </span>
      </div>

      {hasEnoughBalance ? (
        <div className="flex items-center justify-between gap-2">
          <span className="text-paragraph-sm text-accent-70">
            {afterBalanceLabel}
          </span>
          <span className="font-bold text-accent-80 tabular-nums">
            {quote && quote.walletAfterTokens !== null
              ? formatTokens(quote.walletAfterTokens)
              : '—'}
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 text-danger-50">
          <span className="text-paragraph-sm">کمبود موجودی</span>
          <span className="font-bold tabular-nums">
            {quote ? formatTokens(quote.missingTokens) : '—'}
          </span>
        </div>
      )}
    </div>
  );
}

import { Coins, Crown, Wallet } from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/utils/format';
import {
  formatPerPersonTokens,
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
        className={`flex items-center justify-between gap-3 transition-opacity ${
          isQuoteFetching ? 'opacity-65' : 'opacity-100'
        }`}
      >
        <span className="text-paragraph-sm text-neutral-70">
          هزینه‌ی کل پریمیوم
        </span>
        <div className="flex flex-col items-end">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[36px] leading-[48px] font-bold text-primary-80 sm:text-[40px] sm:leading-[56px]">
              {quote ? formatNumber(quote.priceTokens) : '—'}
            </span>
            <span className="text-heading-6 text-accent-60">توکن</span>
          </div>
          {quote && quote.amountToman > 0 && (
            <span className="text-paragraph-sm text-neutral-70">
              حدود {formatToman(quote.amountToman)}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-lg border border-accent-30 bg-accent-10 px-3.5 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-accent-30 bg-white text-accent-60"
          >
            <Coins className="size-5" />
          </span>
          <div className="min-w-0 flex-1 text-right">
            <p className="text-button-sm text-primary-80">
              سهم هر نفر در صورت تقسیم دنگ
            </p>
            <p className="text-caption text-neutral-70">
              ثبت در دنگ اختیاری است؛ هر وقت خواستی انجام بده
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end text-left">
          <span className="text-heading-6 text-accent-80">
            {quote
              ? formatPerPersonTokens(quote.priceTokens, shareMemberCount)
              : '—'}
          </span>
          {quote && quote.sharePreview.maxShareToman > 0 && (
            <span className="text-caption text-accent-70">
              حدود {formatShareTomanRange(quote.sharePreview)}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2.5 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-paragraph-sm text-neutral-70">
            موجودی توکن شما
          </span>
          <span className="font-bold text-primary-80">
            {quote ? formatTokens(quote.walletBalanceTokens) : '—'}
          </span>
        </div>

        {hasEnoughBalance ? (
          <div className="flex items-center justify-between gap-2">
            <span className="text-paragraph-sm text-neutral-70">
              موجودی بعد از پرداخت
            </span>
            <span className="font-bold text-primary-80">
              {quote && quote.walletAfterTokens !== null
                ? formatTokens(quote.walletAfterTokens)
                : '—'}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 text-danger-50">
            <span className="text-paragraph-sm">کمبود موجودی</span>
            <span className="font-bold">
              {quote ? formatTokens(quote.missingTokens) : '—'}
            </span>
          </div>
        )}
      </div>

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
          className="w-full text-primary-80 hover:text-primary-80"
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

      <p className="text-right text-caption text-neutral-70">
        {hasEnoughBalance
          ? 'پرداخت فقط از موجودی توکن تو کم می‌شود. تقسیم هزینه در دنگ بعداً و به انتخاب خودت انجام می‌شود.'
          : 'موجودی توکن برای این پلن کافی نیست. بعد از افزایش موجودی به همین صفحه برمی‌گردی.'}
      </p>
    </>
  );
}

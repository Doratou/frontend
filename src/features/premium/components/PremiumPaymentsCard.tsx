import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatNumber } from '@/utils/format';
import {
  formatPersianLongDate,
  formatTokens,
  formatToman,
  getPaymentKindTitle,
} from '../format';
import type { PremiumPaymentsResponse } from '../types';
import { PremiumQuoteErrorAlert } from './PremiumQuoteErrorAlert';

const COLLAPSED_LIMIT = 3;

export interface PremiumPaymentsCardProps {
  paymentsData: PremiumPaymentsResponse | undefined;
  isLoading: boolean;
  isError: boolean;
  errorMessage: string | null;
  onRetry: () => void;
}

export function PremiumPaymentsCard({
  paymentsData,
  isLoading,
  isError,
  errorMessage,
  onRetry,
}: PremiumPaymentsCardProps) {
  const [expanded, setExpanded] = useState(false);

  if (isLoading && !paymentsData) {
    return (
      <section className="flex w-full flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-5">
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-14 w-full rounded-xl" />
      </section>
    );
  }

  const items = paymentsData?.items ?? [];
  const visibleItems = expanded ? items : items.slice(0, COLLAPSED_LIMIT);
  const hiddenCount = Math.max(0, items.length - COLLAPSED_LIMIT);

  return (
    <section className="flex w-full flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="text-right">
          <h2 className="text-heading-6 text-primary-80">تاریخچه پرداخت‌ها</h2>
          <p className="text-caption text-neutral-70">
            پرداخت‌های پریمیوم این اکیپ
          </p>
        </div>

        {items.length > 0 && (
          <span className="shrink-0 rounded-full bg-neutral-10 px-2.5 py-0.5 text-caption font-medium text-neutral-70 tabular-nums">
            {formatNumber(items.length)} مورد
          </span>
        )}
      </div>

      {isError ? (
        <PremiumQuoteErrorAlert
          message={errorMessage ?? 'دریافت تاریخچه پرداخت‌ها انجام نشد.'}
          onRetry={onRetry}
          className="rounded-xl p-3.5"
        />
      ) : items.length > 0 ? (
        <>
          <div className="flex flex-col divide-y divide-neutral-20">
            {visibleItems.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 flex-1 text-right">
                  <p className="truncate text-button-sm text-primary-80">
                    {getPaymentKindTitle(payment)}
                  </p>
                  <p className="text-caption text-neutral-70">
                    {formatPersianLongDate(payment.purchasedAt)}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-end text-end">
                  <span className="text-sm font-bold text-primary-80 tabular-nums">
                    {formatTokens(payment.paidTokens)}
                  </span>
                  <span className="text-caption text-neutral-70 tabular-nums">
                    {payment.amountToman != null
                      ? formatToman(payment.amountToman)
                      : 'بدون نرخ ثبت‌شده'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {hiddenCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              tone="primary"
              size="md"
              onClick={() => setExpanded((prev) => !prev)}
              endIcon={
                expanded ? (
                  <ChevronUp className="size-4" />
                ) : (
                  <ChevronDown className="size-4" />
                )
              }
              className="w-full text-primary-70"
            >
              {expanded
                ? 'نمایش کمتر'
                : `مشاهده ${formatNumber(hiddenCount)} پرداخت دیگر`}
            </Button>
          )}
        </>
      ) : (
        <p className="rounded-xl bg-neutral-10 px-3.5 py-3 text-right text-caption text-neutral-70">
          هنوز پرداخت پریمیومی ثبت نشده است.
        </p>
      )}
    </section>
  );
}

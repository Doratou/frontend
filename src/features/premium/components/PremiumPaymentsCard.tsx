import { Skeleton } from '@/components/ui/skeleton';
import {
  formatPersianLongDate,
  formatTokens,
  formatTokensAndToman,
  formatToman,
  getPaymentKindTitle,
} from '../format';
import type { PremiumPaymentsResponse } from '../types';
import { PremiumDongExpenseCard } from './PremiumDongExpenseCard';

export interface PremiumPaymentsCardProps {
  paymentsData: PremiumPaymentsResponse | undefined;
  isLoading: boolean;
  canManage: boolean;
  ownerName?: string;
  onShareToDong: () => void;
  isSharing: boolean;
}

export function PremiumPaymentsCard({
  paymentsData,
  isLoading,
  canManage,
  ownerName,
  onShareToDong,
  isSharing,
}: PremiumPaymentsCardProps) {
  if (isLoading && !paymentsData) {
    return (
      <section className="flex w-full flex-col gap-3 rounded-2xl border border-accent-30 bg-white p-5">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-15 w-full rounded-lg" />
        <Skeleton className="h-15 w-full rounded-lg" />
        <Skeleton className="h-44 w-full rounded-2xl" />
      </section>
    );
  }

  const items = paymentsData?.items ?? [];
  const summary = paymentsData?.summary;

  return (
    <section className="flex w-full flex-col gap-3 rounded-2xl border border-accent-30 bg-white p-5">
      <div className="flex flex-col gap-0.5 text-right">
        <h2 className="text-heading-5 text-primary-80">پرداخت‌های پریمیوم</h2>
        <p className="text-caption text-neutral-70">
          همه‌ی پرداخت‌های پریمیوم این اکیپ
        </p>
      </div>

      {items.length > 0 ? (
        <div className="flex flex-col gap-2.5">
          {items.map((payment) => (
            <div
              key={payment.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-neutral-20 bg-neutral-10 px-3.5 py-3"
            >
              <div className="min-w-0 flex-1 text-right">
                <p className="truncate text-button-sm text-primary-80">
                  {getPaymentKindTitle(payment)}
                </p>
                <p className="text-caption text-neutral-70">
                  {formatPersianLongDate(payment.purchasedAt)}
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-end text-left">
                <span className="text-sm font-bold text-primary-80">
                  {formatTokens(payment.paidTokens)}
                </span>
                <span className="text-caption text-accent-70">
                  {payment.amountToman != null
                    ? formatToman(payment.amountToman)
                    : 'بدون نرخ ثبت‌شده'}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-neutral-20 bg-neutral-10 px-3.5 py-3 text-right text-caption text-neutral-70">
          هنوز پرداخت پریمیومی ثبت نشده است.
        </p>
      )}

      {summary && (
        <>
          <div className="h-px w-full bg-neutral-20" />

          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="text-paragraph-sm text-neutral-70">
              مجموع پرداخت‌شده
            </span>
            <span className="font-bold text-primary-80">
              {formatTokensAndToman(
                summary.totalTokens,
                summary.totalPricedToman > 0 ? summary.totalPricedToman : null,
              )}
            </span>
          </div>

          <PremiumDongExpenseCard
            summary={summary}
            canManage={canManage}
            ownerName={ownerName}
            onShareToDong={onShareToDong}
            isSharing={isSharing}
          />
        </>
      )}
    </section>
  );
}

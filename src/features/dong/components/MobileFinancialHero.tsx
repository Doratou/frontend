import type React from 'react';
import type { ReactNode } from 'react';
import { FileCheck, Plus } from 'lucide-react';
import statMyPaymentsImg from '@/assets/dong/stat-my-payments.webp';
import statMyShareImg from '@/assets/dong/stat-my-share.webp';
import statPendingReceiptsImg from '@/assets/dong/stat-pending-receipts.webp';
import statTotalExpensesImg from '@/assets/dong/stat-total-expenses.webp';
import { formatPersianDayMonthTime } from '@/lib/persian-date';
import { cn } from '@/lib/utils';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { ApiGroupStatus } from '../api/dong-api';
import type { ExpenseFilter } from '../types';

interface MobileFinancialHeroProps {
  groupName: string;
  groupStatus?: ApiGroupStatus;
  settlementDeadlineAt?: string | null;
  myNetBalance: number;
  totalGroupExpenses: number;
  myShareTotal: number;
  myPaidTotal: number;
  pendingReceiptsCount: number;
  canCreateExpenses?: boolean;
  canRegisterPayments?: boolean;
  settlementInstruction?: string;
  suggestedPayAmount?: number;
  suggestedReceiverName?: string;
  onRegisterReceipt: () => void;
  onRegisterExpense: () => void;
  onOpenExpenses: (filter: ExpenseFilter) => void;
  onOpenPendingReceipts: () => void;
}

/**
 * Mobile financial workspace hero following a flat, single-surface hierarchy:
 * uncontested net balance, contextual guidance, balanced
 * 44px+ primary actions, and a hairline-divided ledger strip (zero nested cards).
 */
export const MobileFinancialHero: React.FC<MobileFinancialHeroProps> = ({
  groupName,
  groupStatus,
  settlementDeadlineAt,
  myNetBalance,
  totalGroupExpenses,
  myShareTotal,
  myPaidTotal,
  pendingReceiptsCount,
  canCreateExpenses = true,
  canRegisterPayments = true,
  onRegisterReceipt,
  onRegisterExpense,
  onOpenExpenses,
  onOpenPendingReceipts,
}) => {
  const isDebtor = myNetBalance < 0;
  const hasPendingReceipts = pendingReceiptsCount > 0;

  return (
    <div className="flex flex-col gap-3 sm:hidden">
      <MobileBalanceCard
        groupName={groupName}
        groupStatus={groupStatus}
        settlementDeadlineAt={settlementDeadlineAt}
        myNetBalance={myNetBalance}
      >
        {/* Balanced Touch Actions (44px target height; contextual primary action) */}
        <div className="grid grid-cols-2 gap-2.5">
          {isDebtor ? (
            <>
              <button
                type="button"
                disabled={!canRegisterPayments}
                onClick={onRegisterReceipt}
                className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-linear-to-b from-[#ffd966] to-[#f4b738] px-3 py-2 text-xs font-bold text-[#281e62] shadow-[0_4px_12px_rgba(0,0,0,0.14)] transition-colors hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <FileCheck className="size-4 shrink-0" />
                <span>ثبت رسید پرداخت</span>
              </button>

              <button
                type="button"
                disabled={!canCreateExpenses}
                onClick={onRegisterExpense}
                className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/30 bg-white/12 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-97 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Plus className="size-4 shrink-0" />
                <span>ثبت هزینه‌ی جدید</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={!canCreateExpenses}
                onClick={onRegisterExpense}
                className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-linear-to-b from-[#ffd966] to-[#f4b738] px-3 py-2 text-xs font-bold text-[#281e62] shadow-[0_4px_12px_rgba(0,0,0,0.14)] transition-colors hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-97 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Plus className="size-4 shrink-0" />
                <span>ثبت هزینه‌ی جدید</span>
              </button>

              <button
                type="button"
                disabled={!canRegisterPayments}
                onClick={onRegisterReceipt}
                className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/30 bg-white/12 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <FileCheck className="size-4 shrink-0" />
                <span>ثبت رسید پرداخت</span>
              </button>
            </>
          )}
        </div>
      </MobileBalanceCard>

      {/* Separated 2x2 Summary Stat Cards */}
      <div className="grid grid-cols-2 gap-2.5">
        {(
          [
            {
              id: 'all-expenses',
              filter: 'all' as ExpenseFilter,
              title: 'کل هزینه‌های اکیپ',
              amount: formatNumber(totalGroupExpenses),
              ariaLabel: `کل هزینه‌های اکیپ: ${formatNumber(totalGroupExpenses)} تومان — مشاهده همه هزینه‌ها`,
              image: statTotalExpensesImg,
            },
            {
              id: 'my-share',
              filter: 'my_presence' as ExpenseFilter,
              title: 'سهم من از هزینه‌ها',
              amount: formatNumber(myShareTotal),
              ariaLabel: `سهم من از هزینه‌ها: ${formatNumber(myShareTotal)} تومان — مشاهده هزینه‌های با حضور شما`,
              image: statMyShareImg,
            },
            {
              id: 'my-paid',
              filter: 'created_by_me' as ExpenseFilter,
              title: 'پرداختی من',
              amount: formatNumber(myPaidTotal),
              ariaLabel: `پرداختی من: ${formatNumber(myPaidTotal)} تومان — مشاهده هزینه‌های ثبت‌شده توسط شما`,
              image: statMyPaymentsImg,
            },
          ] as const
        ).map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => onOpenExpenses(card.filter)}
            aria-label={card.ariaLabel}
            className="group flex min-h-28 w-full cursor-pointer flex-col justify-between gap-2 rounded-2xl border border-neutral-20/80 bg-white p-3 text-start shadow-2xs transition-all hover:border-secondary-30 hover:bg-secondary-10/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-60 active:scale-[0.98]"
          >
            <span className="inline-flex w-fit items-center rounded-full bg-secondary-10/70 px-2.5 py-0.5 text-[11px] font-bold text-neutral-80">
              {card.title}
            </span>
            <div className="flex w-full items-end justify-between gap-1">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-sm font-extrabold text-neutral-80 tabular-nums">
                  {card.amount}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-neutral-60">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-secondary-60"
                  />
                  تومان
                </span>
              </div>
              <img
                src={card.image}
                alt=""
                aria-hidden="true"
                className="size-14 shrink-0 object-contain transition-transform duration-200 group-hover:scale-105"
              />
            </div>
          </button>
        ))}

        <button
          type="button"
          onClick={onOpenPendingReceipts}
          aria-label={
            hasPendingReceipts
              ? `رسیدهای در انتظار: ${toPersianDigits(pendingReceiptsCount)} مورد نیازمند بررسی — مشاهده رسیدهای در انتظار`
              : 'رسیدهای در انتظار: ۰ مورد — مشاهده بخش رسیدها'
          }
          className={`group relative flex min-h-28 w-full cursor-pointer flex-col justify-between gap-2 rounded-2xl border p-3 text-start transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-60 active:scale-[0.98] ${
            hasPendingReceipts
              ? 'border-accent-40 bg-accent-10/25 shadow-[0_4px_14px_rgba(244,183,56,0.16)] hover:border-accent-50 hover:bg-accent-10/40'
              : 'border-neutral-20/80 bg-white shadow-2xs hover:border-secondary-30 hover:bg-secondary-10/15'
          }`}
        >
          <div className="flex w-full items-center justify-between gap-1.5">
            <span
              className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                hasPendingReceipts
                  ? 'bg-accent-20/80 text-accent-80'
                  : 'bg-secondary-10/70 text-neutral-80'
              }`}
            >
              رسیدهای در انتظار
            </span>
            {hasPendingReceipts && (
              <span
                aria-hidden="true"
                className="relative flex size-2 shrink-0"
              >
                <span className="absolute inline-flex size-full rounded-full bg-accent-50 opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex size-2 rounded-full bg-accent-60" />
              </span>
            )}
          </div>

          <div className="flex w-full items-end justify-between gap-1">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span
                className={`text-sm font-extrabold tabular-nums ${
                  hasPendingReceipts ? 'text-accent-80' : 'text-neutral-80'
                }`}
              >
                {toPersianDigits(pendingReceiptsCount)}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-neutral-60">
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-full ${
                    hasPendingReceipts ? 'bg-accent-50' : 'bg-secondary-60'
                  }`}
                />
                مورد
              </span>
            </div>
            <img
              src={statPendingReceiptsImg}
              alt=""
              aria-hidden="true"
              className="size-14 shrink-0 object-contain transition-transform duration-200 group-hover:scale-105"
            />
          </div>
        </button>
      </div>
    </div>
  );
};

export function MobileBalanceCard({
  groupName,
  groupStatus,
  settlementDeadlineAt,
  myNetBalance,
  compact = false,
  children,
}: Pick<
  MobileFinancialHeroProps,
  'groupName' | 'groupStatus' | 'settlementDeadlineAt' | 'myNetBalance'
> & { compact?: boolean; children: ReactNode }) {
  const absNet = Math.abs(myNetBalance);
  const isDebtor = myNetBalance < 0;
  const isCreditor = myNetBalance > 0;

  return (
    <section
      aria-label="خلاصه وضعیت مالی شما"
      className={cn(
        'relative flex min-w-0 flex-col justify-center overflow-hidden rounded-2xl bg-[linear-gradient(145deg,var(--color-secondary-70)_0%,color-mix(in_srgb,var(--color-secondary-70)_40%,var(--color-secondary-80))_100%)] px-4 py-5 text-white shadow-[0_10px_24px_rgba(0,102,91,0.22)]',
        compact && 'py-4 shadow-none',
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -left-8 size-36 rounded-full bg-white/10"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -bottom-14 size-44 rounded-full bg-white/8 ring-1 ring-white/12"
      />

      <div
        className={cn('relative z-10 flex flex-col gap-5', compact && 'gap-3')}
      >
        {/* Centered Context Title */}
        <p className="truncate px-2 text-center text-xs font-medium text-white/95">
          تراز شما در «{groupName}»
        </p>

        {/* Centered Status Pill + Balance Focal Block */}
        <div className="flex flex-col items-center">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span
              className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                isDebtor
                  ? 'bg-danger-10 text-danger-50'
                  : isCreditor
                    ? 'bg-success-10 text-success-60'
                    : 'bg-white text-secondary-80'
              }`}
            >
              {isDebtor ? 'بدهکار' : isCreditor ? 'طلبکار' : 'تسویه'}
            </span>

            <div className="flex items-baseline gap-1.5">
              <span
                className={cn(
                  'text-[28px] leading-none font-extrabold tracking-tight text-white tabular-nums',
                  compact && 'text-2xl',
                )}
              >
                {formatNumber(absNet)}
              </span>
              <span className="text-xs font-semibold text-white/95">تومان</span>
            </div>
          </div>

          {(groupStatus === 'SETTLING' || groupStatus === 'CLOSED') && (
            <span className="mt-2.5 inline-flex rounded-full bg-white/14 px-2.5 py-0.5 text-[11px] font-bold text-white/95">
              {groupStatus === 'CLOSED'
                ? 'وضعیت اکیپ: بسته‌شده'
                : settlementDeadlineAt
                  ? `مهلت تسویه تا ${toPersianDigits(formatPersianDayMonthTime(settlementDeadlineAt))}`
                  : 'وضعیت اکیپ: در حال تسویه'}
            </span>
          )}
        </div>

        {children}
      </div>
    </section>
  );
}

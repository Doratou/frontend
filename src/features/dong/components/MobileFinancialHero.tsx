import React from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  Coins,
  FileCheck,
  FileClock,
  HandCoins,
  Plus,
  UserRound,
} from 'lucide-react';
import { formatPersianDayMonthTime } from '@/lib/persian-date';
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
  const absNet = Math.abs(myNetBalance);
  const isDebtor = myNetBalance < 0;
  const isCreditor = myNetBalance > 0;
  const hasPendingReceipts = pendingReceiptsCount > 0;

  return (
    <div className="flex flex-col gap-3 sm:hidden">
      <section
        aria-label="خلاصه وضعیت مالی شما"
        className="relative overflow-hidden rounded-2xl bg-[linear-gradient(145deg,#018576_0%,#00665b_100%)] px-4 py-5 text-white shadow-[0_10px_24px_rgba(0,102,91,0.22)]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -left-8 size-36 rounded-full bg-white/10"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -bottom-14 size-44 rounded-full bg-white/8 ring-1 ring-white/12"
        />

        <div className="relative z-10 flex flex-col gap-5">
          {/* Centered Context Title */}
          <p className="truncate px-2 text-center text-xs font-medium text-white/95">
            تراز شما در «{groupName}»
          </p>

          {/* Centered Status Pill + Balance Focal Block */}
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-center gap-2.5">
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
                <span className="text-[28px] leading-none font-extrabold tracking-tight text-white tabular-nums">
                  {formatNumber(absNet)}
                </span>
                <span className="text-xs font-semibold text-white/95">
                  تومان
                </span>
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
        </div>
      </section>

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
              icon: <Coins className="size-4.5" strokeWidth={1.8} />,
            },
            {
              id: 'my-share',
              filter: 'my_presence' as ExpenseFilter,
              title: 'سهم من از هزینه‌ها',
              amount: formatNumber(myShareTotal),
              ariaLabel: `سهم من از هزینه‌ها: ${formatNumber(myShareTotal)} تومان — مشاهده هزینه‌های با حضور شما`,
              icon: <UserRound className="size-4.5" strokeWidth={1.8} />,
            },
            {
              id: 'my-paid',
              filter: 'created_by_me' as ExpenseFilter,
              title: 'پرداختی من',
              amount: formatNumber(myPaidTotal),
              ariaLabel: `پرداختی من: ${formatNumber(myPaidTotal)} تومان — مشاهده هزینه‌های ثبت‌شده توسط شما`,
              icon: <HandCoins className="size-4.5" strokeWidth={1.8} />,
            },
          ] as const
        ).map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => onOpenExpenses(card.filter)}
            aria-label={card.ariaLabel}
            className="group flex min-h-11 w-full cursor-pointer flex-col items-start gap-2 rounded-2xl border border-neutral-20/80 bg-card p-3.5 text-start shadow-2xs transition-all hover:border-secondary-30 hover:bg-secondary-10/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-full bg-secondary-10 text-secondary-70"
              >
                {card.icon}
              </span>
              <ChevronLeft
                aria-hidden="true"
                className="size-4 text-neutral-40 transition-transform group-hover:-translate-x-0.5 group-hover:text-secondary-70"
              />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-medium text-neutral-60">
                {card.title}
              </span>
              <span className="text-sm font-extrabold text-secondary-80 tabular-nums">
                {card.amount} <span className="text-xs font-bold">تومان</span>
              </span>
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
          className={`group relative flex min-h-11 w-full cursor-pointer flex-col items-start gap-2 rounded-2xl border p-3.5 text-start transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] ${
            hasPendingReceipts
              ? 'border-accent-40 bg-accent-10/25 shadow-[0_4px_14px_rgba(244,183,56,0.16)] hover:border-accent-50 hover:bg-accent-10/40'
              : 'border-neutral-20/80 bg-card shadow-2xs hover:border-secondary-30 hover:bg-secondary-10/15'
          }`}
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span aria-hidden="true" className="relative flex size-9">
              {hasPendingReceipts && (
                <span className="absolute inset-0 rounded-full bg-accent-40/40 motion-safe:animate-ping" />
              )}
              <motion.span
                animate={
                  hasPendingReceipts
                    ? {
                        rotate: [0, -10, 10, -6, 6, 0],
                        scale: [1, 1.07, 1],
                      }
                    : undefined
                }
                transition={
                  hasPendingReceipts
                    ? {
                        duration: 0.75,
                        ease: 'easeInOut',
                        repeat: Infinity,
                        repeatDelay: 2.6,
                      }
                    : undefined
                }
                className={`relative flex size-9 items-center justify-center rounded-full ${
                  hasPendingReceipts
                    ? 'bg-accent-20/85 text-accent-80 ring-1 ring-accent-40/60'
                    : 'bg-secondary-10 text-secondary-70'
                }`}
              >
                <FileClock className="size-4.5" strokeWidth={1.8} />
              </motion.span>
            </span>

            <div className="flex items-center gap-1.5">
              {hasPendingReceipts && (
                <span aria-hidden="true" className="relative flex size-2">
                  <span className="absolute inline-flex size-full rounded-full bg-accent-50 opacity-75 motion-safe:animate-ping" />
                  <span className="relative inline-flex size-2 rounded-full bg-accent-60" />
                </span>
              )}
              <ChevronLeft
                aria-hidden="true"
                className={`size-4 transition-transform group-hover:-translate-x-0.5 ${
                  hasPendingReceipts
                    ? 'text-accent-70'
                    : 'text-neutral-40 group-hover:text-secondary-70'
                }`}
              />
            </div>
          </div>

          <div className="flex flex-col gap-0.5">
            <span
              className={`text-xs font-medium ${
                hasPendingReceipts ? 'text-primary-80' : 'text-neutral-60'
              }`}
            >
              رسیدهای در انتظار
            </span>
            <span
              className={`text-sm font-extrabold tabular-nums ${
                hasPendingReceipts ? 'text-accent-80' : 'text-secondary-80'
              }`}
            >
              {toPersianDigits(pendingReceiptsCount)}{' '}
              <span className="text-xs font-bold">مورد</span>
            </span>
          </div>
        </button>
      </div>
    </div>
  );
};

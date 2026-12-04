import React, { Suspense, lazy, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BarChart3,
  ChevronDown,
  FileText,
  Tag,
  Wallet,
} from 'lucide-react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { ApiGroupStatus } from '../../api/dong-api';
import type {
  DongMember,
  Expense,
  Receipt,
  SettlementSuggestion,
} from '../../types';
import { MobileFinancialHero } from '../MobileFinancialHero';

const MemberBalancesChart = lazy(() =>
  import('../MemberBalancesChart').then((m) => ({
    default: m.MemberBalancesChart,
  })),
);

interface MobileOverviewSectionProps {
  groupName: string;
  groupStatus?: ApiGroupStatus;
  settlementDeadlineAt?: string | null;
  members: DongMember[];
  settlements: SettlementSuggestion[];
  recentExpenses: Expense[];
  pendingReceipts: Receipt[];
  resolvedPendingCount: number;
  totalGroupExpenses: number;
  myShareTotal: number;
  myPaidTotal: number;
  myNetBalance: number;
  absNet: number;
  isDebtor: boolean;
  canCreateExpenses: boolean;
  canRegisterPayments: boolean;
  settlementInstruction?: string;
  myFirstOutgoing?: SettlementSuggestion;
  topBalancePreview: string;
  busyReceiptIds?: Set<string>;
  onOpenRegisterReceipt: (receiverId?: string, amount?: number) => void;
  onRegisterNewExpense?: () => void;
  onOpenExpenseDetails: (expense: Expense) => void;
  onOpenReceiptDetails?: (receipt: Receipt) => void;
  onViewReports: () => void;
  onViewAllExpenses: () => void;
  onApproveReceipt: (receipt: Receipt) => void;
  onRejectReceipt: (receipt: Receipt) => void;
}

export const MobileOverviewSection: React.FC<MobileOverviewSectionProps> = ({
  groupName,
  groupStatus,
  settlementDeadlineAt,
  members,
  settlements,
  recentExpenses,
  pendingReceipts,
  resolvedPendingCount,
  totalGroupExpenses,
  myShareTotal,
  myPaidTotal,
  myNetBalance,
  absNet,
  isDebtor,
  canCreateExpenses,
  canRegisterPayments,
  settlementInstruction,
  myFirstOutgoing,
  topBalancePreview,
  busyReceiptIds,
  onOpenRegisterReceipt,
  onRegisterNewExpense,
  onOpenExpenseDetails,
  onOpenReceiptDetails,
  onViewReports,
  onViewAllExpenses,
  onApproveReceipt,
  onRejectReceipt,
}) => {
  const [mobilePendingOpen, setMobilePendingOpen] = useState(true);
  const [mobileSettlementsOpen, setMobileSettlementsOpen] = useState(true);
  const [mobileChartOpen, setMobileChartOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4 sm:hidden">
      <MobileFinancialHero
        groupName={groupName}
        groupStatus={groupStatus}
        settlementDeadlineAt={settlementDeadlineAt}
        myNetBalance={myNetBalance}
        totalGroupExpenses={totalGroupExpenses}
        myShareTotal={myShareTotal}
        myPaidTotal={myPaidTotal}
        pendingReceiptsCount={resolvedPendingCount}
        canCreateExpenses={canCreateExpenses}
        canRegisterPayments={canRegisterPayments}
        settlementInstruction={settlementInstruction}
        suggestedPayAmount={myFirstOutgoing?.amount}
        suggestedReceiverName={myFirstOutgoing?.toMember.name}
        onRegisterReceipt={() =>
          onOpenRegisterReceipt(
            myFirstOutgoing?.toMember.id,
            myFirstOutgoing?.amount ?? (isDebtor ? absNet : undefined),
          )
        }
        onRegisterExpense={() =>
          onRegisterNewExpense ? onRegisterNewExpense() : onViewAllExpenses()
        }
      />

      {/* Member Balance Chart Accordion */}
      <div className="rounded-2xl border border-neutral-20/80 bg-card">
        <button
          type="button"
          onClick={() => setMobileChartOpen((prev) => !prev)}
          aria-expanded={mobileChartOpen}
          className="flex min-h-13 w-full cursor-pointer items-center justify-between gap-2 rounded-2xl px-3.5 py-3 text-start focus-visible:outline-2 focus-visible:outline-ring"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
              <BarChart3 className="size-4" />
            </span>
            <div className="min-w-0">
              <h2 className="block text-sm font-bold text-primary-80">
                نمودار تراز اعضا
              </h2>
              {!mobileChartOpen && topBalancePreview && (
                <span className="block truncate text-[11px] text-neutral-60 tabular-nums">
                  {topBalancePreview}
                </span>
              )}
            </div>
          </div>
          <ChevronDown
            className={`size-4.5 shrink-0 text-neutral-60 transition-transform duration-200 ${
              mobileChartOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <AnimatePresence initial={false}>
          {mobileChartOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-neutral-20/70"
            >
              <div className="p-2">
                <Suspense
                  fallback={
                    <div className="h-44 animate-pulse rounded-xl bg-neutral-10" />
                  }
                >
                  <MemberBalancesChart
                    members={members}
                    onViewReports={onViewReports}
                  />
                </Suspense>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Urgent Actions: Pending Receipt Approvals */}
      {pendingReceipts.length > 0 && (
        <section
          aria-label="رسیدهای نیازمند بررسی"
          className="rounded-2xl border border-accent-30/80 bg-accent-10/35"
        >
          <button
            type="button"
            onClick={() => setMobilePendingOpen((prev) => !prev)}
            aria-expanded={mobilePendingOpen}
            className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-2xl p-3.5 text-start focus-visible:outline-2 focus-visible:outline-ring"
          >
            <div className="flex items-center gap-2">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent-20 text-accent-80">
                <FileText className="size-3.5" />
              </span>
              <h2 className="text-sm font-bold text-primary-80">
                نیازمند تأیید شما
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-accent-30 bg-accent-10 px-2.5 py-0.5 text-[11px] font-bold text-accent-80 tabular-nums">
                {toPersianDigits(pendingReceipts.length)} مورد
              </span>
              <ChevronDown
                className={`size-4 shrink-0 text-neutral-60 transition-transform duration-200 ${
                  mobilePendingOpen ? 'rotate-180' : ''
                }`}
              />
            </div>
          </button>

          <AnimatePresence initial={false}>
            {mobilePendingOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="flex flex-col gap-2 px-3.5 pb-3.5">
                  {pendingReceipts.map((receipt) => {
                    const isBusy = busyReceiptIds?.has(receipt.id) ?? false;
                    const canApprove = receipt.canConfirm ?? true;
                    const canReject = receipt.canReject ?? true;
                    return (
                      <div
                        key={receipt.id}
                        className="flex flex-col gap-2.5 rounded-2xl border border-neutral-20/80 bg-card p-3 shadow-2xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <UserAvatar
                              name={receipt.sender.name}
                              avatarUrl={receipt.sender.avatarUrl}
                              fallbackAvatarUrl={
                                receipt.sender.fallbackAvatarUrl
                              }
                              size="sm"
                              className="size-8.5 ring-1 ring-primary-20/80"
                            />
                            <div className="min-w-0">
                              <span className="block truncate text-caption font-bold text-primary-80">
                                {receipt.sender.name}
                              </span>
                              <span className="block text-[11px] text-neutral-60">
                                {toPersianDigits(receipt.date)}
                              </span>
                            </div>
                          </div>
                          <span className="shrink-0 text-sm font-extrabold text-primary-80 tabular-nums">
                            {formatNumber(receipt.amount)}{' '}
                            <span className="text-[11px] font-medium text-neutral-60">
                              تومان
                            </span>
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          {onOpenReceiptDetails ? (
                            <button
                              type="button"
                              onClick={() => onOpenReceiptDetails(receipt)}
                              className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-neutral-20 bg-card px-3 text-xs font-medium text-neutral-70 transition-colors hover:bg-neutral-10 focus-visible:outline-2 focus-visible:outline-ring"
                            >
                              جزئیات
                            </button>
                          ) : (
                            <span />
                          )}
                          <div className="flex items-center gap-2">
                            {canReject && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => onRejectReceipt(receipt)}
                                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-danger-30 bg-card px-3.5 text-xs font-bold text-danger-50 transition-colors hover:bg-danger-10 focus-visible:outline-2 focus-visible:outline-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                رد رسید
                              </button>
                            )}
                            {canApprove && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => onApproveReceipt(receipt)}
                                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-success-60 px-4 text-xs font-bold text-white transition-colors hover:bg-success-50 focus-visible:outline-2 focus-visible:outline-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                تأیید رسید
                              </button>
                            )}
                            {!canApprove && !canReject && (
                              <span className="rounded-full bg-warning-10 px-2.5 py-1 text-[11px] font-bold text-warning-60">
                                در انتظار
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      )}

      {/* Suggested Settlements */}
      <section
        aria-label="تسویه‌ی پیشنهادی"
        className="rounded-2xl border border-secondary-20/80 bg-card"
      >
        <button
          type="button"
          onClick={() => setMobileSettlementsOpen((prev) => !prev)}
          aria-expanded={mobileSettlementsOpen}
          className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-2xl p-3.5 text-start focus-visible:outline-2 focus-visible:outline-ring"
        >
          <div className="flex items-center gap-2">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
              <Wallet className="size-3.5" />
            </div>
            <h2 className="text-sm font-bold text-primary-80">
              تسویه‌ی پیشنهادی
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {settlements.length > 0 && (
              <span className="rounded-full bg-secondary-10 px-2.5 py-0.5 text-[11px] font-bold text-secondary-80 tabular-nums">
                {toPersianDigits(settlements.length)} پرداخت
              </span>
            )}
            <ChevronDown
              className={`size-4 shrink-0 text-neutral-60 transition-transform duration-200 ${
                mobileSettlementsOpen ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        <AnimatePresence initial={false}>
          {mobileSettlementsOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="px-3.5 pb-3.5">
                {settlements.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-secondary-20 bg-secondary-10/30 py-6 text-center text-caption font-medium text-secondary-80">
                    تمام حساب‌های این اکیپ تسویه شده است.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {settlements.map((item) => {
                      const isMyDebt = item.fromMember.isCurrentUser;
                      return (
                        <div
                          key={item.id}
                          className={`flex flex-col gap-2 rounded-2xl p-3 ${
                            isMyDebt
                              ? 'border border-secondary-60/70 bg-secondary-10/55'
                              : 'border border-neutral-20/80 bg-neutral-10/45'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-caption">
                            <div className="flex min-w-0 items-center gap-1.5">
                              <span
                                className={`truncate ${
                                  isMyDebt
                                    ? 'font-bold text-primary-80'
                                    : 'font-semibold text-neutral-80'
                                }`}
                              >
                                {item.fromMember.name}
                              </span>
                              <ArrowLeft className="size-3.5 shrink-0 text-secondary-70" />
                              <span className="truncate font-bold text-primary-80">
                                {item.toMember.name}
                              </span>
                            </div>
                            <span
                              className={`shrink-0 text-xs font-extrabold tabular-nums ${
                                isMyDebt ? 'text-danger-50' : 'text-primary-80'
                              }`}
                            >
                              {formatNumber(item.amount)} ت
                            </span>
                          </div>

                          {isMyDebt && (
                            <div className="flex justify-end">
                              <button
                                type="button"
                                disabled={!canRegisterPayments}
                                onClick={() =>
                                  onOpenRegisterReceipt(
                                    item.toMember.id,
                                    item.amount,
                                  )
                                }
                                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-secondary-70 px-3.5 text-xs font-bold text-white transition-colors hover:bg-secondary-80 focus-visible:outline-2 focus-visible:outline-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                ثبت رسید تسویه
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Recent Expenses */}
      <section
        aria-label="آخرین هزینه‌ها"
        className="rounded-2xl border border-neutral-20/80 bg-card p-3.5"
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
              <Tag className="size-3.5" />
            </div>
            <h2 className="text-sm font-bold text-primary-80">
              آخرین هزینه‌ها
            </h2>
          </div>
          <button
            type="button"
            onClick={onViewAllExpenses}
            className="min-h-11 cursor-pointer rounded-lg px-2 text-xs font-bold text-secondary-80 focus-visible:outline-2 focus-visible:outline-ring"
          >
            مشاهده همه
          </button>
        </div>

        {recentExpenses.length === 0 ? (
          <div className="py-6 text-center text-caption text-neutral-60">
            هنوز هزینه‌ای ثبت نشده است.
          </div>
        ) : (
          <div className="divide-y divide-neutral-20/70">
            {recentExpenses.slice(0, 4).map((expense) => (
              <button
                key={expense.id}
                type="button"
                onClick={() => onOpenExpenseDetails(expense)}
                className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-2.5 rounded-lg py-2.5 text-start transition-colors focus-visible:outline-2 focus-visible:outline-ring active:bg-secondary-10/30"
              >
                <div className="min-w-0 flex-1">
                  <span className="block truncate text-caption font-bold text-primary-80">
                    {expense.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-neutral-60">
                    {expense.payer.name} • {toPersianDigits(expense.date)}
                  </span>
                </div>
                <div className="shrink-0 text-end">
                  <span className="block text-xs font-extrabold text-primary-80 tabular-nums">
                    {formatNumber(expense.amount)} ت
                  </span>
                  <span className="mt-0.5 block text-[11px] font-semibold text-secondary-80 tabular-nums">
                    سهم من: {formatNumber(expense.myShare)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

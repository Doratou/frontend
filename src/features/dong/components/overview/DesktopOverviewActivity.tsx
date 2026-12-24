import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { Suspense, lazy, type FC } from 'react';
import { ArrowLeft, FileText, Wallet } from 'lucide-react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { useMediaQuery } from '@/hooks/use-media-query';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type {
  DongMember,
  Expense,
  Receipt,
  SettlementSuggestion,
} from '../../types';
import { RecentExpensesCard } from './RecentExpensesCard';

const MemberBalancesChart = lazy(() =>
  import('../MemberBalancesChart').then((m) => ({
    default: m.MemberBalancesChart,
  })),
);

interface DesktopOverviewActivityProps {
  members: DongMember[];
  settlements: SettlementSuggestion[];
  recentExpenses: Expense[];
  pendingReceipts: Receipt[];
  canRegisterPayments: boolean;
  busyReceiptIds?: Set<string>;
  onOpenRegisterReceipt: (receiverId?: string, amount?: number) => void;
  onOpenExpenseDetails: (expense: Expense) => void;
  onOpenReceiptDetails?: (receipt: Receipt) => void;
  onViewReports: () => void;
  onViewAllExpenses: () => void;
  onApproveReceipt: (receipt: Receipt) => void;
  onRejectReceipt: (receipt: Receipt) => void;
}

export const DesktopOverviewActivity: FC<
  DesktopOverviewActivityProps
> = ({
  members,
  settlements,
  recentExpenses,
  pendingReceipts,
  canRegisterPayments,
  busyReceiptIds,
  onOpenRegisterReceipt,
  onOpenExpenseDetails,
  onOpenReceiptDetails,
  onViewReports,
  onViewAllExpenses,
  onApproveReceipt,
  onRejectReceipt,
}) => {
  const admin = useGroupAdminMode();
  const isTabletOrDesktop = useMediaQuery('(min-width: 40rem)');
  return (
    <>
      {/* Middle Section: Suggested Settlement & Member Balance Chart */}
      <div className={`${admin ? 'grid' : 'hidden sm:grid'} grid-cols-1 items-start gap-4 @4xl/overview:grid-cols-12`}>
        <div className="flex flex-col rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs sm:max-h-[26rem] @4xl/overview:col-span-6">
          <div className="mb-4 flex shrink-0 items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary-10 text-secondary-70">
                <Wallet className="size-4" />
              </div>
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h2 className="text-heading-6 font-bold text-primary-80">
                  تسویه‌ی پیشنهادی
                </h2>
                <span className="text-[11px] font-medium text-neutral-60">
                  کمترین تعداد پرداخت
                </span>
              </div>
            </div>

            {settlements.length > 0 && (
              <span className="shrink-0 rounded-full bg-secondary-10 px-2.5 py-0.5 text-[11px] font-bold text-secondary-80">
                {toPersianDigits(settlements.length)} پرداخت
              </span>
            )}
          </div>

          {settlements.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-secondary-20 bg-secondary-10/30 py-10 text-center text-caption font-medium text-secondary-80">
              تمام حساب‌های این اکیپ تسویه شده است.
            </div>
          ) : (
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pe-1">
              <div className="flex flex-col gap-2.5">
                {settlements.map((item) => {
                  const isMyDebt = item.fromMember.isCurrentUser;
                  return (
                    <div
                      key={item.id}
                      className={`flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 transition-all ${
                        isMyDebt
                          ? 'border border-secondary-60/70 bg-secondary-10/60 shadow-2xs'
                          : 'border border-neutral-20/80 bg-neutral-10/50 hover:border-secondary-20 hover:bg-white'
                      }`}
                    >
                      <div className="flex min-w-0 flex-wrap items-center gap-2 text-caption">
                        <div className="flex min-w-0 items-center gap-2">
                          <UserAvatar
                            name={item.fromMember.name}
                            avatarUrl={item.fromMember.avatarUrl}
                            fallbackAvatarUrl={
                              item.fromMember.fallbackAvatarUrl
                            }
                            size="sm"
                            className={
                              isMyDebt
                                ? 'ring-1 ring-secondary-60/30'
                                : 'ring-1 ring-primary-20/70'
                            }
                          />
                          <span
                            className={`truncate ${
                              isMyDebt
                                ? 'font-bold text-primary-80'
                                : 'font-semibold text-neutral-80'
                            }`}
                          >
                            {item.fromMember.name}
                          </span>
                        </div>

                        <ArrowLeft className="size-4 shrink-0 text-secondary-70" />

                        <div className="flex min-w-0 items-center gap-2">
                          <UserAvatar
                            name={item.toMember.name}
                            avatarUrl={item.toMember.avatarUrl}
                            fallbackAvatarUrl={item.toMember.fallbackAvatarUrl}
                            size="sm"
                            className="ring-1 ring-primary-20/70"
                          />
                          <span className="truncate font-bold text-primary-80">
                            {item.toMember.name}
                          </span>
                        </div>
                      </div>

                      <div className="ms-auto flex shrink-0 items-center gap-2">
                        {isMyDebt && (
                          <button
                            type="button"
                            disabled={!canRegisterPayments}
                            onClick={() =>
                              onOpenRegisterReceipt(
                                item.toMember.id,
                                item.amount,
                              )
                            }
                            className="cursor-pointer rounded-sm bg-secondary-70 px-3.5 py-1.5 text-xs font-bold whitespace-nowrap text-white shadow-xs transition-all hover:bg-secondary-80 active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            ثبت رسید
                          </button>
                        )}
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-bold whitespace-nowrap tabular-nums ${
                            isMyDebt
                              ? 'border-danger-30 bg-white text-danger-50'
                              : 'border-neutral-20 bg-white text-neutral-70'
                          }`}
                        >
                          {formatNumber(item.amount)} تومان
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {isTabletOrDesktop && (
          <Suspense
            fallback={
              <div className="h-72 animate-pulse rounded-2xl border border-secondary-20/70 bg-card p-5 @4xl/overview:col-span-6" />
            }
          >
            <MemberBalancesChart
              members={members}
              onViewReports={onViewReports}
            />
          </Suspense>
        )}
      </div>

      {/* Bottom Section: Pending Receipts + Recent Expenses */}
      <div className={`${admin ? 'grid' : 'hidden sm:grid'} grid-cols-1 items-start gap-4 @4xl/overview:grid-cols-12`}>
        <div className="rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs @4xl/overview:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                <FileText className="size-4" />
              </div>
              <h2 className="text-heading-6 font-bold text-primary-80">
                رسیدهای نیازمند بررسی
              </h2>
            </div>
            <span className="rounded-full border border-accent-30 bg-accent-10 px-2 py-0.5 text-[11px] font-bold text-accent-80">
              {toPersianDigits(pendingReceipts.length)} مورد
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {pendingReceipts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-secondary-20 bg-secondary-10/25 py-8 text-center text-caption text-neutral-60">
                رسیدی در انتظار تأیید نیست.
              </div>
            ) : (
              pendingReceipts.map((receipt) => {
                const isBusy = busyReceiptIds?.has(receipt.id) ?? false;
                const canApprove = !admin && (receipt.canConfirm ?? true);
                const canReject = !admin && (receipt.canReject ?? true);
                return (
                  <div
                    key={receipt.id}
                    className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-neutral-20/80 bg-neutral-10/40 px-3.5 py-2.5 transition-colors hover:border-secondary-20 hover:bg-white"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <UserAvatar
                        name={receipt.sender.name}
                        avatarUrl={receipt.sender.avatarUrl}
                        fallbackAvatarUrl={receipt.sender.fallbackAvatarUrl}
                        size="md"
                        className="size-9 ring-1 ring-primary-20/80"
                      />
                      <div className="min-w-0 text-start">
                        <span className="block truncate text-caption font-bold text-primary-80">
                          {receipt.sender.name}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-neutral-60 tabular-nums">
                          {formatNumber(receipt.amount)} تومان •{' '}
                          {toPersianDigits(receipt.date)}
                        </span>
                      </div>
                    </div>

                    <div className="ms-auto flex shrink-0 items-center gap-1.5">
                      {canApprove && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onApproveReceipt(receipt)}
                          className="cursor-pointer rounded-sm bg-success-60 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-success-50 focus-visible:outline-2 focus-visible:outline-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          تأیید
                        </button>
                      )}
                      {canReject && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onRejectReceipt(receipt)}
                          className="cursor-pointer rounded-sm border border-danger-30 bg-white px-3.5 py-1.5 text-xs font-bold text-danger-50 transition-colors hover:bg-danger-10 focus-visible:outline-2 focus-visible:outline-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          رد
                        </button>
                      )}
                      {!canApprove && !canReject && (
                        <span className="rounded-full bg-warning-10 px-2.5 py-1 text-[11px] font-bold text-warning-60">
                          در انتظار
                        </span>
                      )}
                      {onOpenReceiptDetails && (
                        <button
                          type="button"
                          onClick={() => onOpenReceiptDetails(receipt)}
                          className="cursor-pointer rounded-sm border border-neutral-20 bg-white px-3 py-1.5 text-xs font-medium text-neutral-70 transition-colors hover:border-secondary-40 hover:bg-secondary-10/40 hover:text-primary-80 focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          جزئیات
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <RecentExpensesCard
          expenses={recentExpenses}
          hidePersonal={admin}
          onViewAll={onViewAllExpenses}
          onOpenExpense={onOpenExpenseDetails}
          className="@4xl/overview:col-span-7"
        />
      </div>
    </>
  );
};

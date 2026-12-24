import { lazy, Suspense, useState } from 'react';
import { Coins, FileCheck, FileText, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { MobileBalanceCard } from '@/features/dong/components/MobileFinancialHero';
import { RecentExpensesCard } from '@/features/dong/components/overview/RecentExpensesCard';
import { EXPENSES_PAGE_SIZE } from '@/features/dong/constants';
import {
  useActiveRecipients,
  useCreateSettlement,
  useExpenseParticipants,
  useExpenses,
  useFinancialOverview,
} from '@/features/dong/hooks/use-dong';
import {
  mapActiveRecipientsToMembers,
  mapApiExpense,
} from '@/features/dong/mappers';
import type { Expense } from '@/features/dong/types';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { DashboardCard, DashboardMessage } from './dashboard-card';

const RegisterReceiptModal = lazy(() =>
  import('@/features/dong/components/RegisterReceiptModal').then((module) => ({
    default: module.RegisterReceiptModal,
  })),
);
const ExpenseDetailsModal = lazy(() =>
  import('@/features/dong/components/ExpenseDetailsModal').then((module) => ({
    default: module.ExpenseDetailsModal,
  })),
);

export function DashboardFinance({
  groupId,
  groupName,
}: {
  groupId: string;
  groupName: string;
}) {
  const navigate = useNavigate();
  const [receiptAmount, setReceiptAmount] = useState<number | null>(null);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const overview = useFinancialOverview(groupId);
  const expenses = useExpenses(groupId, 'all', 1, EXPENSES_PAGE_SIZE);
  const finance = overview.data;
  const balance = finance?.net_amount_toman ?? 0;
  const pendingCount = finance?.receipt_counts.incoming.pending ?? 0;
  const recent = expenses.data?.items
    .slice(0, 3)
    .map((expense) =>
      mapApiExpense(expense, new Map(), finance?.viewer_member_id),
    );

  const canRegisterReceipt = finance?.can_register_payments;
  const canRegisterExpense = finance?.can_create_expenses;
  const showReceiptAction =
    canRegisterReceipt && (balance < 0 || !canRegisterExpense);
  const hasRecentExpenses = (recent?.length ?? 0) > 0;
  const showExpensesPreview = hasRecentExpenses || !recent;

  return (
    <DashboardCard
      title="هزینه‌ها و دنگ"
      icon={Coins}
      iconClassName="bg-secondary-10 text-secondary-70"
      to="coins"
      linkLabel="مشاهده همه"
    >
      <div className="@container/finance">
        <div
          className={cn(
            'grid min-w-0 gap-2.5',
            showExpensesPreview &&
              '@min-[26rem]/finance:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]',
          )}
        >
          {finance ? (
            <MobileBalanceCard
              compact
              groupName={groupName}
              groupStatus={finance.group_status}
              settlementDeadlineAt={finance.settlement_deadline_at}
              myNetBalance={balance}
            >
              <div className="flex flex-wrap items-center justify-center gap-2">
                <p className="flex flex-wrap items-baseline justify-center gap-x-1.5 text-center text-[11px] font-medium text-secondary-10">
                  <span>کل هزینه‌ها</span>
                  <bdi className="font-bold tabular-nums">
                    {formatNumber(finance.group_expenses_toman)} تومان
                  </bdi>
                </p>
                {showReceiptAction ? (
                  <Button
                    tone="accent"
                    className="max-w-full text-xs text-primary-80"
                    startIcon={<FileCheck className="size-4" />}
                    onClick={() => setReceiptAmount(Math.max(0, -balance))}
                  >
                    ثبت رسید پرداخت
                  </Button>
                ) : (
                  canRegisterExpense && (
                    <Button
                      asChild
                      tone="accent"
                      className="max-w-full text-xs text-primary-80"
                      startIcon={<Plus className="size-4" />}
                    >
                      <Link to="coins?tab=expenses&action=create">
                        ثبت هزینهٔ جدید
                      </Link>
                    </Button>
                  )
                )}
              </div>
            </MobileBalanceCard>
          ) : (
            <DashboardMessage
              pending={overview.isPending}
              retry={
                overview.isError ? () => void overview.refetch() : undefined
              }
            >
              دریافت خلاصهٔ مالی انجام نشد.
            </DashboardMessage>
          )}
          {showExpensesPreview &&
            (recent ? (
              <RecentExpensesCard
                compact
                expenses={recent}
                onViewAll={() => void navigate('coins?tab=expenses')}
                onOpenExpense={setSelectedExpense}
              />
            ) : (
              <DashboardMessage
                pending={expenses.isPending}
                retry={
                  expenses.isError ? () => void expenses.refetch() : undefined
                }
              >
                دریافت آخرین هزینه‌ها انجام نشد.
              </DashboardMessage>
            ))}
        </div>
      </div>
      {recent?.length === 0 && (
        <p className="px-1 text-caption text-neutral-60">
          هنوز هزینه‌ای ثبت نشده است.
        </p>
      )}
      {pendingCount > 0 && (
        <Button
          asChild
          variant="outline"
          tone="accent"
          className="mt-auto min-h-9 w-full justify-start gap-2 bg-accent-10 px-2.5 text-xs text-accent-80"
          startIcon={<FileText className="size-4" />}
        >
          <Link to="coins?tab=receipts&status=pending">
            {formatNumber(pendingCount)} رسید نیازمند بررسی
          </Link>
        </Button>
      )}
      {receiptAmount !== null && finance?.can_register_payments && (
        <ReceiptDialog
          groupId={groupId}
          viewerMemberId={finance.viewer_member_id}
          defaultAmount={receiptAmount}
          onOpenChange={(open) => {
            if (!open) setReceiptAmount(null);
          }}
        />
      )}
      {selectedExpense && (
        <Suspense fallback={null}>
          <ExpenseDetailsModal
            expense={selectedExpense}
            open
            onOpenChange={(open) => {
              if (!open) setSelectedExpense(null);
            }}
          />
        </Suspense>
      )}
    </DashboardCard>
  );
}

function ReceiptDialog({
  groupId,
  viewerMemberId,
  defaultAmount,
  onOpenChange,
}: {
  groupId: string;
  viewerMemberId: number;
  defaultAmount: number;
  onOpenChange: (open: boolean) => void;
}) {
  const recipients = useActiveRecipients(groupId);
  const participants = useExpenseParticipants(groupId);
  const create = useCreateSettlement(groupId);
  const members = mapActiveRecipientsToMembers(
    recipients.data ?? [],
    participants.data?.items,
    [],
    viewerMemberId,
  );

  return (
    <Suspense fallback={null}>
      <RegisterReceiptModal
        open
        onOpenChange={onOpenChange}
        groupId={groupId}
        members={members}
        defaultAmount={defaultAmount}
        onCreateSettlement={create.mutateAsync}
      />
    </Suspense>
  );
}

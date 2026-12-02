import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ErrorState } from '@/components/custom/error-state';
import { PageLoading } from '@/components/custom/page-loading';
import { toast } from '@/components/custom/toast';
import { useGroupId } from '@/hooks/use-group-id';
import { getApiErrorMessage } from '@/lib/api/error';
import { formatNumber } from '@/utils/format';
import {
  useActiveRecipients,
  useConfirmSettlement,
  useCreateExpense,
  useCreateSettlement,
  useDeleteExpense,
  useDeleteSettlement,
  useExpenseParticipants,
  useExpenses,
  useFinancialOverview,
  useMinimumSettlementGraph,
  useMySettlementPlan,
  useRawExpenseGraph,
  useRejectSettlement,
  useSettlement,
  useSettlements,
  useUpdateExpense,
} from '../hooks/use-dong';
import {
  layoutGraphNodes,
  mapActiveRecipientsToMembers,
  mapApiExpense,
  mapApiSettlementToReceipt,
  mapParticipantsToMembers,
  mapRawGraphLinks,
  mapSettlementGraphToSuggestions,
  mapSimplifiedGraphLinks,
  mergeApiGraphNodes,
} from '../mappers';
import type { DongTab, Expense, Receipt } from '../types';
import { DongExpensesTab } from './DongExpensesTab';
import { DongHeader, DongTabsBar } from './DongHeader';
import { DongOverviewTab } from './DongOverviewTab';
import { DongReceiptsTab } from './DongReceiptsTab';
import { DongRegisterExpenseView } from './DongRegisterExpenseView';
import { DongReportsTab } from './DongReportsTab';
import { ExpenseDetailsModal } from './ExpenseDetailsModal';
import { ReceiptDetailsModal } from './ReceiptDetailsModal';
import { RegisterReceiptModal } from './RegisterReceiptModal';

export interface DongViewProps {
  groupName?: string;
}

export const DongView: React.FC<DongViewProps> = ({ groupName = 'اکیپ' }) => {
  const groupId = useGroupId();
  const [activeTab, setActiveTab] = useState<DongTab>('overview');
  const [isRegisteringExpense, setIsRegisteringExpense] = useState(false);

  // Modals state
  const [registerReceiptOpen, setRegisterReceiptOpen] = useState(false);
  const [registerReceiptReceiverId, setRegisterReceiptReceiverId] = useState<
    string | undefined
  >(undefined);
  const [registerReceiptAmount, setRegisterReceiptAmount] = useState<
    number | undefined
  >(undefined);

  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [receiptDetailsOpen, setReceiptDetailsOpen] = useState(false);

  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [expenseDetailsOpen, setExpenseDetailsOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  // API Queries
  const overviewQuery = useFinancialOverview(groupId);
  const participantsQuery = useExpenseParticipants(groupId);
  const activeRecipientsQuery = useActiveRecipients(groupId);
  const expensesQuery = useExpenses(groupId, 'all', 1, 100);
  const incomingSettlementsQuery = useSettlements(
    groupId,
    'incoming',
    undefined,
    1,
    50,
  );
  const outgoingSettlementsQuery = useSettlements(
    groupId,
    'outgoing',
    undefined,
    1,
    50,
  );
  const minGraphQuery = useMinimumSettlementGraph(groupId);
  const rawGraphQuery = useRawExpenseGraph(groupId);
  const myPlanQuery = useMySettlementPlan(groupId);
  const selectedSettlementQuery = useSettlement(
    groupId,
    selectedReceipt ? Number(selectedReceipt.id) : null,
    receiptDetailsOpen && Boolean(selectedReceipt),
  );

  // Mutations
  const createExpenseMutation = useCreateExpense(groupId);
  const updateExpenseMutation = useUpdateExpense(groupId);
  const deleteExpenseMutation = useDeleteExpense(groupId);
  const createSettlementMutation = useCreateSettlement(groupId);
  const confirmSettlementMutation = useConfirmSettlement(groupId);
  const rejectSettlementMutation = useRejectSettlement(groupId);
  const deleteSettlementMutation = useDeleteSettlement(groupId);

  const viewerMemberId =
    overviewQuery.data?.viewer_member_id ??
    myPlanQuery.data?.viewer_member_id ??
    minGraphQuery.data?.viewer_member_id ??
    rawGraphQuery.data?.viewer_member_id;

  const members = useMemo(
    () =>
      mapParticipantsToMembers(
        participantsQuery.data?.items ?? [],
        minGraphQuery.data?.nodes ?? [],
        viewerMemberId,
      ),
    [participantsQuery.data?.items, minGraphQuery.data?.nodes, viewerMemberId],
  );

  const activeRecipientMembers = useMemo(
    () =>
      activeRecipientsQuery.data
        ? mapActiveRecipientsToMembers(
            activeRecipientsQuery.data,
            participantsQuery.data?.items ?? [],
            minGraphQuery.data?.nodes ?? [],
            viewerMemberId,
          )
        : members.filter((m) => !m.isFormerMember),
    [
      activeRecipientsQuery.data,
      participantsQuery.data?.items,
      minGraphQuery.data?.nodes,
      members,
      viewerMemberId,
    ],
  );

  const membersById = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members],
  );

  const expenses = useMemo(
    () =>
      (expensesQuery.data?.items ?? []).map((item) =>
        mapApiExpense(item, membersById, viewerMemberId),
      ),
    [expensesQuery.data?.items, membersById, viewerMemberId],
  );

  const receivedReceipts = useMemo(
    () =>
      (incomingSettlementsQuery.data?.items ?? []).map((item) =>
        mapApiSettlementToReceipt(item, viewerMemberId),
      ),
    [incomingSettlementsQuery.data?.items, viewerMemberId],
  );

  const sentReceipts = useMemo(
    () =>
      (outgoingSettlementsQuery.data?.items ?? []).map((item) =>
        mapApiSettlementToReceipt(item, viewerMemberId),
      ),
    [outgoingSettlementsQuery.data?.items, viewerMemberId],
  );

  const settlements = useMemo(
    () =>
      minGraphQuery.data
        ? mapSettlementGraphToSuggestions(minGraphQuery.data)
        : [],
    [minGraphQuery.data],
  );

  const graphNodes = useMemo(
    () =>
      layoutGraphNodes(
        mergeApiGraphNodes(
          rawGraphQuery.data?.nodes,
          minGraphQuery.data?.nodes,
          participantsQuery.data?.items,
        ),
        viewerMemberId,
      ),
    [
      rawGraphQuery.data?.nodes,
      minGraphQuery.data?.nodes,
      participantsQuery.data?.items,
      viewerMemberId,
    ],
  );

  const fullGraphLinks = useMemo(
    () => (rawGraphQuery.data ? mapRawGraphLinks(rawGraphQuery.data) : []),
    [rawGraphQuery.data],
  );

  const simplifiedGraphLinks = useMemo(
    () =>
      minGraphQuery.data ? mapSimplifiedGraphLinks(minGraphQuery.data) : [],
    [minGraphQuery.data],
  );

  // Totals & Permissions (prefer server financial overview across all pages)
  const fallbackTotalExpenses = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses],
  );
  const fallbackMyShare = useMemo(
    () => expenses.reduce((sum, e) => sum + e.myShare, 0),
    [expenses],
  );
  const fallbackMyPaid = useMemo(
    () =>
      expenses
        .filter(
          (e) => viewerMemberId != null && e.payerId === String(viewerMemberId),
        )
        .reduce((sum, e) => sum + e.amount, 0),
    [expenses, viewerMemberId],
  );

  const totalGroupExpenses =
    overviewQuery.data?.group_expenses_toman ?? fallbackTotalExpenses;
  const myShareTotal =
    overviewQuery.data?.my_expense_share_toman ?? fallbackMyShare;
  const myPaidTotal =
    overviewQuery.data?.my_expense_paid_toman ?? fallbackMyPaid;
  const myNetPaidTotal =
    overviewQuery.data?.my_net_paid_toman ?? fallbackMyPaid;
  const myNetBalance =
    overviewQuery.data?.net_amount_toman ??
    myPlanQuery.data?.net_amount_toman ??
    0;

  const canCreateExpenses = overviewQuery.data?.can_create_expenses ?? true;
  const canRegisterPayments =
    overviewQuery.data?.can_register_payments ??
    myPlanQuery.data?.can_register_payments ??
    true;

  const resolvedSelectedReceipt = useMemo(
    () =>
      selectedSettlementQuery.data
        ? mapApiSettlementToReceipt(selectedSettlementQuery.data, viewerMemberId)
        : selectedReceipt,
    [selectedSettlementQuery.data, selectedReceipt, viewerMemberId],
  );

  // Handlers
  const handleOpenRegisterReceipt = (receiverId?: string, amount?: number) => {
    if (!canRegisterPayments) {
      toast.info('امکان ثبت رسید جدید در وضعیت فعلی اکیپ وجود ندارد.');
      return;
    }
    setRegisterReceiptReceiverId(receiverId);
    setRegisterReceiptAmount(amount);
    setRegisterReceiptOpen(true);
  };

  const handleOpenRegisterExpense = () => {
    if (!canCreateExpenses) {
      toast.info('امکان ثبت هزینه جدید در وضعیت فعلی اکیپ وجود ندارد.');
      return;
    }
    setEditingExpense(null);
    setIsRegisteringExpense(true);
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setIsRegisteringExpense(true);
  };

  const handleDeleteExpense = async (expense: Expense) => {
    try {
      await deleteExpenseMutation.mutateAsync(Number(expense.id));
      setExpenseDetailsOpen(false);
      toast.success('هزینه حذف شد', {
        description: `هزینه «${expense.title}» با موفقیت حذف گردید.`,
      });
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, { fallback: 'حذف هزینه انجام نشد.' }),
      );
    }
  };

  const handleDeleteReceipt = async (receipt: Receipt) => {
    try {
      await deleteSettlementMutation.mutateAsync(Number(receipt.id));
      toast.success('رسید لغو و حذف شد', {
        description: `رسید مبلغ ${formatNumber(receipt.amount)} تومان حذف گردید.`,
      });
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, { fallback: 'حذف رسید انجام نشد.' }),
      );
    }
  };

  const handleOpenReceiptDetails = (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    setReceiptDetailsOpen(true);
  };

  const handleOpenExpenseDetails = (expense: Expense) => {
    setSelectedExpense(expense);
    setExpenseDetailsOpen(true);
  };

  const handleApproveReceipt = async (receipt: Receipt) => {
    try {
      const confirmed = await confirmSettlementMutation.mutateAsync(
        Number(receipt.id),
      );
      toast.success('رسید تأیید شد', {
        description: `رسید مبلغ ${formatNumber(receipt.amount)} تومان با موفقیت تأیید گردید.`,
      });
      if (
        confirmed.warnings?.some(
          (w) => w.code === 'SETTLEMENT_BALANCE_CHANGED',
        )
      ) {
        toast.info('تراز گروه به‌روزرسانی شد', {
          description:
            'پس از ثبت این رسید تراز اعضا تغییر کرده بود؛ برنامه تسویه با ارقام جدید به‌روز شد.',
        });
      }
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, { fallback: 'تأیید رسید انجام نشد.' }),
      );
    }
  };

  const handleRejectReceipt = async (receipt: Receipt) => {
    try {
      await rejectSettlementMutation.mutateAsync(Number(receipt.id));
      toast.info('رسید رد شد', {
        description: `رسید مبلغ ${formatNumber(receipt.amount)} تومان رد گردید.`,
      });
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, { fallback: 'رد رسید انجام نشد.' }),
      );
    }
  };

  const isLoading =
    overviewQuery.isLoading ||
    participantsQuery.isLoading ||
    expensesQuery.isLoading ||
    myPlanQuery.isLoading;

  const firstError =
    overviewQuery.error ??
    participantsQuery.error ??
    expensesQuery.error ??
    myPlanQuery.error;

  if (isLoading) {
    return <PageLoading />;
  }

  if (firstError) {
    return (
      <ErrorState
        error={firstError}
        title="خطا در دریافت اطلاعات دنگ و هزینه‌های اکیپ"
        onRetry={() => {
          void overviewQuery.refetch();
          void participantsQuery.refetch();
          void activeRecipientsQuery.refetch();
          void expensesQuery.refetch();
          void myPlanQuery.refetch();
          void minGraphQuery.refetch();
          void rawGraphQuery.refetch();
          void incomingSettlementsQuery.refetch();
          void outgoingSettlementsQuery.refetch();
        }}
      />
    );
  }

  const pendingReceived = receivedReceipts.filter(
    (r) => r.status === 'pending',
  );
  const pendingIncomingCount =
    overviewQuery.data?.receipt_counts.incoming.pending ??
    pendingReceived.length;

  return (
    <div className="flex flex-col gap-3 p-2.5 sm:p-4 md:p-0">
      <DongHeader />

      <div className="flex flex-col gap-4 rounded-2xl border border-secondary-60/75 p-2.5 sm:gap-6 sm:rounded-3xl sm:border-secondary-60 sm:p-6">
        {isRegisteringExpense ? (
          <DongRegisterExpenseView
            key={editingExpense?.id ?? 'new-expense'}
            groupId={groupId}
            members={members}
            initialExpense={editingExpense}
            onBack={() => {
              setIsRegisteringExpense(false);
              setEditingExpense(null);
            }}
            onCreateExpense={(payload) =>
              createExpenseMutation.mutateAsync(payload)
            }
            onUpdateExpense={(expenseId, payload) =>
              updateExpenseMutation.mutateAsync({ expenseId, payload })
            }
            onSubmitSuccess={() => {
              setIsRegisteringExpense(false);
              setEditingExpense(null);
              setActiveTab('expenses');
            }}
          />
        ) : (
          <>
            <DongTabsBar
              activeTab={activeTab}
              onTabChange={(tab) => {
                setActiveTab(tab);
                setIsRegisteringExpense(false);
              }}
            />

            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeTab === 'overview' && (
                <DongOverviewTab
                  groupName={groupName}
                  members={members}
                  settlements={settlements}
                  recentExpenses={expenses}
                  pendingReceipts={pendingReceived}
                  pendingReceiptsCount={pendingIncomingCount}
                  totalGroupExpenses={totalGroupExpenses}
                  myShareTotal={myShareTotal}
                  myPaidTotal={myNetPaidTotal}
                  myNetBalance={myNetBalance}
                  canCreateExpenses={canCreateExpenses}
                  canRegisterPayments={canRegisterPayments}
                  onOpenRegisterReceipt={handleOpenRegisterReceipt}
                  onRegisterNewExpense={handleOpenRegisterExpense}
                  onOpenExpenseDetails={handleOpenExpenseDetails}
                  onViewReports={() => setActiveTab('reports')}
                  onViewAllExpenses={() => setActiveTab('expenses')}
                  onApproveReceipt={(r) => void handleApproveReceipt(r)}
                  onRejectReceipt={(r) => void handleRejectReceipt(r)}
                />
              )}

              {activeTab === 'expenses' && (
                <DongExpensesTab
                  expenses={expenses}
                  totalGroupExpenses={totalGroupExpenses}
                  myShareTotal={myShareTotal}
                  myPaidTotal={myPaidTotal}
                  totalCount={expensesQuery.data?.pagination.total}
                  canCreateExpenses={canCreateExpenses}
                  onRegisterNewExpense={handleOpenRegisterExpense}
                  onOpenExpenseDetails={handleOpenExpenseDetails}
                />
              )}

              {activeTab === 'receipts' && (
                <DongReceiptsTab
                  receivedReceipts={receivedReceipts}
                  sentReceipts={sentReceipts}
                  canRegisterPayments={canRegisterPayments}
                  onRegisterNewReceipt={() => handleOpenRegisterReceipt()}
                  onOpenReceiptDetails={handleOpenReceiptDetails}
                  onApproveReceipt={(r) => void handleApproveReceipt(r)}
                  onRejectReceipt={(r) => void handleRejectReceipt(r)}
                  onDeleteReceipt={(r) => void handleDeleteReceipt(r)}
                />
              )}

              {activeTab === 'reports' && (
                <DongReportsTab
                  nodes={graphNodes}
                  fullLinks={fullGraphLinks}
                  simplifiedLinks={simplifiedGraphLinks}
                  myNetBalance={myNetBalance}
                />
              )}
            </motion.div>
          </>
        )}
      </div>

      {/* Modals */}
      <RegisterReceiptModal
        key={`${registerReceiptReceiverId ?? ''}-${registerReceiptAmount ?? ''}-${String(registerReceiptOpen)}`}
        open={registerReceiptOpen}
        onOpenChange={setRegisterReceiptOpen}
        groupId={groupId}
        members={activeRecipientMembers}
        defaultReceiverId={registerReceiptReceiverId}
        defaultAmount={registerReceiptAmount}
        onCreateSettlement={(payload) =>
          createSettlementMutation.mutateAsync(payload)
        }
      />

      <ReceiptDetailsModal
        receipt={resolvedSelectedReceipt}
        open={receiptDetailsOpen}
        onOpenChange={setReceiptDetailsOpen}
        onApprove={(r) => void handleApproveReceipt(r)}
        onReject={(r) => void handleRejectReceipt(r)}
        onDelete={(r) => handleDeleteReceipt(r)}
        isDeleting={deleteSettlementMutation.isPending}
      />

      <ExpenseDetailsModal
        expense={selectedExpense}
        members={members}
        open={expenseDetailsOpen}
        onOpenChange={setExpenseDetailsOpen}
        onEdit={handleEditExpense}
        onDelete={handleDeleteExpense}
        isDeleting={deleteExpenseMutation.isPending}
      />
    </div>
  );
};

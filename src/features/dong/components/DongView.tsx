import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ErrorState } from '@/components/custom/error-state';
import { PageLoading } from '@/components/custom/page-loading';
import { toast } from '@/components/custom/toast';
import { useGroupId } from '@/hooks/use-group-id';
import { getApiErrorMessage } from '@/lib/api/error';
import { formatNumber } from '@/utils/format';
import {
  useConfirmSettlement,
  useCreateExpense,
  useCreateSettlement,
  useExpenseParticipants,
  useExpenses,
  useMinimumSettlementGraph,
  useMySettlementPlan,
  useRawExpenseGraph,
  useRejectSettlement,
  useSettlements,
} from '../hooks/use-dong';
import {
  layoutGraphNodes,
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

  // API Queries
  const participantsQuery = useExpenseParticipants(groupId);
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

  // Mutations
  const createExpenseMutation = useCreateExpense(groupId);
  const createSettlementMutation = useCreateSettlement(groupId);
  const confirmSettlementMutation = useConfirmSettlement(groupId);
  const rejectSettlementMutation = useRejectSettlement(groupId);

  const viewerMemberId =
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

  const membersById = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members],
  );

  const expenses = useMemo(
    () =>
      (expensesQuery.data?.items ?? []).map((item) =>
        mapApiExpense(item, membersById),
      ),
    [expensesQuery.data?.items, membersById],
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

  // Totals
  const totalGroupExpenses = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses],
  );
  const myShareTotal = useMemo(
    () => expenses.reduce((sum, e) => sum + e.myShare, 0),
    [expenses],
  );
  const myPaidTotal = useMemo(
    () =>
      expenses
        .filter(
          (e) => viewerMemberId != null && e.payerId === String(viewerMemberId),
        )
        .reduce((sum, e) => sum + e.amount, 0),
    [expenses, viewerMemberId],
  );
  const myNetBalance = myPlanQuery.data?.net_amount_toman ?? 0;

  // Handlers
  const handleOpenRegisterReceipt = (receiverId?: string, amount?: number) => {
    setRegisterReceiptReceiverId(receiverId);
    setRegisterReceiptAmount(amount);
    setRegisterReceiptOpen(true);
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
      await confirmSettlementMutation.mutateAsync(Number(receipt.id));
      toast.success('رسید تأیید شد', {
        description: `رسید مبلغ ${formatNumber(receipt.amount)} تومان با موفقیت تأیید گردید.`,
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'تأیید رسید انجام نشد.'));
    }
  };

  const handleRejectReceipt = async (receipt: Receipt) => {
    try {
      await rejectSettlementMutation.mutateAsync(Number(receipt.id));
      toast.info('رسید رد شد', {
        description: `رسید مبلغ ${formatNumber(receipt.amount)} تومان رد گردید.`,
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'رد رسید انجام نشد.'));
    }
  };

  const isLoading =
    participantsQuery.isLoading ||
    expensesQuery.isLoading ||
    myPlanQuery.isLoading;

  const firstError =
    participantsQuery.error ?? expensesQuery.error ?? myPlanQuery.error;

  if (isLoading) {
    return <PageLoading />;
  }

  if (firstError) {
    return (
      <ErrorState
        message={getApiErrorMessage(
          firstError,
          'خطا در دریافت اطلاعات دنگ و هزینه‌های اکیپ.',
        )}
        onRetry={() => {
          void participantsQuery.refetch();
          void expensesQuery.refetch();
          void myPlanQuery.refetch();
        }}
      />
    );
  }

  const pendingReceived = receivedReceipts.filter(
    (r) => r.status === 'pending',
  );

  return (
    <div className="flex flex-col gap-3 p-4 md:p-0">
      <DongHeader />

      <div className="flex flex-col gap-6 rounded-3xl border border-secondary-60 p-3 sm:p-6">
        {isRegisteringExpense ? (
          <DongRegisterExpenseView
            groupId={groupId}
            members={members}
            onBack={() => setIsRegisteringExpense(false)}
            onCreateExpense={(payload) =>
              createExpenseMutation.mutateAsync(payload)
            }
            onSubmitSuccess={() => {
              setIsRegisteringExpense(false);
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
                  totalGroupExpenses={totalGroupExpenses}
                  myShareTotal={myShareTotal}
                  myPaidTotal={myPaidTotal}
                  myNetBalance={myNetBalance}
                  onOpenRegisterReceipt={handleOpenRegisterReceipt}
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
                  onRegisterNewExpense={() => setIsRegisteringExpense(true)}
                  onOpenExpenseDetails={handleOpenExpenseDetails}
                />
              )}

              {activeTab === 'receipts' && (
                <DongReceiptsTab
                  receivedReceipts={receivedReceipts}
                  sentReceipts={sentReceipts}
                  onRegisterNewReceipt={() => handleOpenRegisterReceipt()}
                  onOpenReceiptDetails={handleOpenReceiptDetails}
                  onApproveReceipt={(r) => void handleApproveReceipt(r)}
                  onRejectReceipt={(r) => void handleRejectReceipt(r)}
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
        members={members}
        defaultReceiverId={registerReceiptReceiverId}
        defaultAmount={registerReceiptAmount}
        onCreateSettlement={(payload) =>
          createSettlementMutation.mutateAsync(payload)
        }
      />

      <ReceiptDetailsModal
        receipt={selectedReceipt}
        open={receiptDetailsOpen}
        onOpenChange={setReceiptDetailsOpen}
        onApprove={(r) => void handleApproveReceipt(r)}
        onReject={(r) => void handleRejectReceipt(r)}
      />

      <ExpenseDetailsModal
        expense={selectedExpense}
        members={members}
        open={expenseDetailsOpen}
        onOpenChange={setExpenseDetailsOpen}
      />
    </div>
  );
};

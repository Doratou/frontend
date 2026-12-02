import { useMemo, useState } from 'react';
import { toast } from '@/components/custom/toast';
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
} from './use-dong';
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

export function useDongWorkspace(groupId: string) {
  const [activeTab, setActiveTab] = useState<DongTab>('overview');
  const [isRegisteringExpense, setIsRegisteringExpense] = useState(false);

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
  const [busyReceiptIds, setBusyReceiptIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [pendingReceiptConfirm, setPendingReceiptConfirm] = useState<{
    action: 'approve' | 'reject';
    receipt: Receipt;
  } | null>(null);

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
        ? mapApiSettlementToReceipt(
            selectedSettlementQuery.data,
            viewerMemberId,
          )
        : selectedReceipt,
    [selectedSettlementQuery.data, selectedReceipt, viewerMemberId],
  );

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

  const handleDeleteExpense = async (expense: Expense): Promise<boolean> => {
    try {
      await deleteExpenseMutation.mutateAsync(Number(expense.id));
      setExpenseDetailsOpen(false);
      toast.success('هزینه حذف شد', {
        description: `هزینه «${expense.title}» با موفقیت حذف گردید.`,
      });
      return true;
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, { fallback: 'حذف هزینه انجام نشد.' }),
      );
      return false;
    }
  };

  const handleDeleteReceipt = async (receipt: Receipt): Promise<boolean> => {
    try {
      await deleteSettlementMutation.mutateAsync(Number(receipt.id));
      toast.success('رسید لغو و حذف شد', {
        description: `رسید مبلغ ${formatNumber(receipt.amount)} تومان حذف گردید.`,
      });
      return true;
    } catch (err) {
      toast.error(getApiErrorMessage(err, { fallback: 'حذف رسید انجام نشد.' }));
      return false;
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

  const runBusyReceiptAction = async (
    receiptId: string,
    action: () => Promise<void>,
  ) => {
    setBusyReceiptIds((prev) => {
      const next = new Set(prev);
      next.add(receiptId);
      return next;
    });
    try {
      await action();
    } finally {
      setBusyReceiptIds((prev) => {
        const next = new Set(prev);
        next.delete(receiptId);
        return next;
      });
    }
  };

  const handleApproveReceipt = (receipt: Receipt) =>
    runBusyReceiptAction(receipt.id, async () => {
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
    });

  const handleRejectReceipt = (receipt: Receipt) =>
    runBusyReceiptAction(receipt.id, async () => {
      try {
        await rejectSettlementMutation.mutateAsync(Number(receipt.id));
        toast.info('رسید رد شد', {
          description: `رسید مبلغ ${formatNumber(receipt.amount)} تومان رد گردید.`,
        });
      } catch (err) {
        toast.error(getApiErrorMessage(err, { fallback: 'رد رسید انجام نشد.' }));
      }
    });

  const requestApproveReceipt = (receipt: Receipt) => {
    setPendingReceiptConfirm({ action: 'approve', receipt });
  };

  const requestRejectReceipt = (receipt: Receipt) => {
    setPendingReceiptConfirm({ action: 'reject', receipt });
  };

  const handleConfirmPendingReceiptAction = async () => {
    if (!pendingReceiptConfirm) return;
    const { action, receipt } = pendingReceiptConfirm;
    if (action === 'approve') {
      await handleApproveReceipt(receipt);
    } else {
      await handleRejectReceipt(receipt);
    }
    setPendingReceiptConfirm(null);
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

  const refetchAll = () => {
    void overviewQuery.refetch();
    void participantsQuery.refetch();
    void activeRecipientsQuery.refetch();
    void expensesQuery.refetch();
    void myPlanQuery.refetch();
    void minGraphQuery.refetch();
    void rawGraphQuery.refetch();
    void incomingSettlementsQuery.refetch();
    void outgoingSettlementsQuery.refetch();
  };

  const refetchOverviewSecondary = () => {
    void minGraphQuery.refetch();
    void incomingSettlementsQuery.refetch();
  };

  const refetchReceipts = () => {
    void incomingSettlementsQuery.refetch();
    void outgoingSettlementsQuery.refetch();
  };

  const refetchReports = () => {
    void minGraphQuery.refetch();
    void rawGraphQuery.refetch();
  };

  const pendingReceived = receivedReceipts.filter(
    (r) => r.status === 'pending',
  );
  const pendingIncomingCount =
    overviewQuery.data?.receipt_counts.incoming.pending ??
    pendingReceived.length;

  return {
    activeTab,
    setActiveTab,
    isRegisteringExpense,
    setIsRegisteringExpense,
    registerReceiptOpen,
    setRegisterReceiptOpen,
    registerReceiptReceiverId,
    registerReceiptAmount,
    receiptDetailsOpen,
    setReceiptDetailsOpen,
    selectedExpense,
    expenseDetailsOpen,
    setExpenseDetailsOpen,
    editingExpense,
    setEditingExpense,
    busyReceiptIds,
    pendingReceiptConfirm,
    setPendingReceiptConfirm,
    members,
    activeRecipientMembers,
    expenses,
    totalExpensesCount: expensesQuery.data?.pagination.total,
    receivedReceipts,
    sentReceipts,
    pendingReceived,
    pendingIncomingCount,
    settlements,
    graphNodes,
    fullGraphLinks,
    simplifiedGraphLinks,
    totalGroupExpenses,
    myShareTotal,
    myPaidTotal,
    myNetPaidTotal,
    myNetBalance,
    canCreateExpenses,
    canRegisterPayments,
    resolvedSelectedReceipt,
    isLoading,
    firstError,
    overviewSecondaryError: minGraphQuery.error ?? incomingSettlementsQuery.error,
    receiptsLoading:
      incomingSettlementsQuery.isLoading || outgoingSettlementsQuery.isLoading,
    receiptsError:
      incomingSettlementsQuery.error ?? outgoingSettlementsQuery.error,
    reportsLoading: minGraphQuery.isLoading || rawGraphQuery.isLoading,
    reportsError: minGraphQuery.error ?? rawGraphQuery.error,
    createExpense: createExpenseMutation.mutateAsync,
    updateExpense: (expenseId: number, payload: Parameters<typeof updateExpenseMutation.mutateAsync>[0]['payload']) =>
      updateExpenseMutation.mutateAsync({ expenseId, payload }),
    createSettlement: createSettlementMutation.mutateAsync,
    isDeletingExpense: deleteExpenseMutation.isPending,
    isDeletingReceipt: deleteSettlementMutation.isPending,
    isConfirmingOrRejectingReceipt:
      confirmSettlementMutation.isPending || rejectSettlementMutation.isPending,
    handleOpenRegisterReceipt,
    handleOpenRegisterExpense,
    handleEditExpense,
    handleDeleteExpense,
    handleDeleteReceipt,
    handleOpenReceiptDetails,
    handleOpenExpenseDetails,
    requestApproveReceipt,
    requestRejectReceipt,
    handleConfirmPendingReceiptAction,
    refetchAll,
    refetchOverviewSecondary,
    refetchReceipts,
    refetchReports,
  };
}

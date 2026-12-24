import { useMemo } from 'react';
import { EXPENSES_PAGE_SIZE } from '../constants';
import {
  layoutGraphNodes,
  mapApiExpense,
  mapApiSettlementToReceipt,
  mapRawGraphLinks,
  mapSettlementGraphToSuggestions,
  mapSimplifiedGraphLinks,
  mergeApiGraphNodes,
} from '../mappers';
import type { DongTab, ReceiptTabFilter } from '../types';
import {
  useExpenseParticipants,
  useExpenses,
  useFinancialOverview,
  useMinimumSettlementGraph,
  useRawExpenseGraph,
  useSettlements,
} from './use-dong';
import { useDongListQueries } from './use-dong-list-queries';
import { useDongMembers } from './use-dong-members';

export function useDongTabData(
  groupId: string,
  activeTab: DongTab,
  admin: boolean,
  initialReceivedFilter?: ReceiptTabFilter,
) {
  const {
    expensesQuery,
    incomingSettlementsQuery,
    outgoingSettlementsQuery,
    pagination,
  } = useDongListQueries(groupId, activeTab, admin, initialReceivedFilter);

  const overviewQuery = useFinancialOverview(groupId);
  const participantsQuery = useExpenseParticipants(groupId);

  const recentExpensesQuery = useExpenses(
    groupId,
    'all',
    1,
    EXPENSES_PAGE_SIZE,
    activeTab === 'overview',
  );
  const pendingIncomingCountFromOverview = admin
    ? overviewQuery.data?.group_receipt_counts?.pending
    : overviewQuery.data?.receipt_counts.incoming.pending;
  const shouldFetchPendingIncoming =
    activeTab === 'overview' && (pendingIncomingCountFromOverview ?? 0) > 0;
  const pendingIncomingQuery = useSettlements(
    groupId,
    'incoming',
    'PENDING',
    1,
    20,
    shouldFetchPendingIncoming,
  );
  const minGraphQuery = useMinimumSettlementGraph(
    groupId,
    activeTab === 'overview' || activeTab === 'reports',
  );
  const rawGraphQuery = useRawExpenseGraph(groupId, activeTab === 'reports');

  const viewerMemberId = admin
    ? undefined
    : (overviewQuery.data?.viewer_member_id ??
      minGraphQuery.data?.viewer_member_id ??
      rawGraphQuery.data?.viewer_member_id);

  const participantItems = participantsQuery.data?.items;

  const rawGraphNodes = rawGraphQuery.data?.nodes;
  const minGraphNodes = minGraphQuery.data?.nodes;
  const recentExpenseItems = recentExpensesQuery.data?.items;
  const expenseItems = expensesQuery.data?.items;
  const pendingIncomingItems = pendingIncomingQuery.data?.items;
  const incomingSettlementItems = incomingSettlementsQuery.data?.items;
  const outgoingSettlementItems = outgoingSettlementsQuery.data?.items;

  const {
    members,
    activeRecipientMembers,
    membersById,
    avatarLookup,
    refetchSharedGroupMembers,
  } = useDongMembers(groupId, {
    participantItems,
    rawGraphNodes,
    minGraphNodes,
    recentExpenseItems,
    expenseItems,
    pendingIncomingItems,
    incomingSettlementItems,
    outgoingSettlementItems,
    viewerMemberId,
  });

  const recentExpenses = useMemo(
    () =>
      (recentExpenseItems ?? [])
        .slice(0, 4)
        .map((item) =>
          mapApiExpense(item, membersById, viewerMemberId, avatarLookup),
        ),
    [recentExpenseItems, membersById, viewerMemberId, avatarLookup],
  );

  const expenses = useMemo(
    () =>
      (expenseItems ?? []).map((item) =>
        mapApiExpense(item, membersById, viewerMemberId, avatarLookup),
      ),
    [expenseItems, membersById, viewerMemberId, avatarLookup],
  );

  const pendingReceived = useMemo(
    () =>
      (pendingIncomingItems ?? []).map((item) =>
        mapApiSettlementToReceipt(item, viewerMemberId, avatarLookup),
      ),
    [pendingIncomingItems, viewerMemberId, avatarLookup],
  );

  const receivedReceipts = useMemo(
    () =>
      (incomingSettlementItems ?? []).map((item) =>
        mapApiSettlementToReceipt(item, viewerMemberId, avatarLookup),
      ),
    [incomingSettlementItems, viewerMemberId, avatarLookup],
  );

  const sentReceipts = useMemo(
    () =>
      (outgoingSettlementItems ?? []).map((item) =>
        mapApiSettlementToReceipt(item, viewerMemberId, avatarLookup),
      ),
    [outgoingSettlementItems, viewerMemberId, avatarLookup],
  );

  const settlements = useMemo(
    () =>
      minGraphQuery.data
        ? mapSettlementGraphToSuggestions(minGraphQuery.data, avatarLookup)
        : [],
    [minGraphQuery.data, avatarLookup],
  );

  const graphNodes = useMemo(
    () =>
      layoutGraphNodes(
        mergeApiGraphNodes(rawGraphNodes, minGraphNodes, participantItems),
        viewerMemberId,
        avatarLookup,
      ),
    [
      rawGraphNodes,
      minGraphNodes,
      participantItems,
      viewerMemberId,
      avatarLookup,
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
    () => recentExpenses.reduce((sum, e) => sum + e.amount, 0),
    [recentExpenses],
  );
  const fallbackMyShare = useMemo(
    () => recentExpenses.reduce((sum, e) => sum + e.myShare, 0),
    [recentExpenses],
  );
  const fallbackMyPaid = useMemo(
    () =>
      recentExpenses
        .filter(
          (e) => viewerMemberId != null && e.payerId === String(viewerMemberId),
        )
        .reduce((sum, e) => sum + e.amount, 0),
    [recentExpenses, viewerMemberId],
  );

  const totalGroupExpenses =
    overviewQuery.data?.group_expenses_toman ?? fallbackTotalExpenses;
  const myShareTotal =
    overviewQuery.data?.my_expense_share_toman ?? fallbackMyShare;
  const myPaidTotal =
    overviewQuery.data?.my_expense_paid_toman ?? fallbackMyPaid;
  const myNetBalance = overviewQuery.data?.net_amount_toman ?? 0;

  const groupStatus = overviewQuery.data?.group_status;
  const settlementDeadlineAt =
    overviewQuery.data?.settlement_deadline_at ?? null;
  const canCreateExpenses =
    !admin && (overviewQuery.data?.can_create_expenses ?? true);
  const canRegisterPayments =
    !admin && (overviewQuery.data?.can_register_payments ?? true);

  const isLoading =
    overviewQuery.isLoading ||
    participantsQuery.isLoading ||
    recentExpensesQuery.isLoading;

  const firstError =
    overviewQuery.error ?? participantsQuery.error ?? recentExpensesQuery.error;

  const refetchAll = () => {
    void overviewQuery.refetch();
    if (!admin) void participantsQuery.refetch();
    void refetchSharedGroupMembers();
    if (activeTab === 'overview') {
      void recentExpensesQuery.refetch();
      if (shouldFetchPendingIncoming) {
        void pendingIncomingQuery.refetch();
      }
    }
    if (activeTab === 'expenses') {
      void expensesQuery.refetch();
    }
    if (activeTab === 'overview' || activeTab === 'reports') {
      void minGraphQuery.refetch();
    }
    if (activeTab === 'reports') {
      void rawGraphQuery.refetch();
    }
    if (activeTab === 'receipts') {
      void incomingSettlementsQuery.refetch();
      if (!admin) void outgoingSettlementsQuery.refetch();
    }
  };

  const refetchOverviewSecondary = () => {
    void minGraphQuery.refetch();
    if (shouldFetchPendingIncoming) {
      void pendingIncomingQuery.refetch();
    }
  };

  const refetchReceipts = () => {
    void incomingSettlementsQuery.refetch();
    if (!admin) void outgoingSettlementsQuery.refetch();
  };

  const refetchReports = () => {
    void minGraphQuery.refetch();
    void rawGraphQuery.refetch();
  };

  const refetchExpenses = () => {
    void expensesQuery.refetch();
  };

  const pendingIncomingCount =
    pendingIncomingCountFromOverview ?? pendingReceived.length;

  return {
    membersById,
    viewerMemberId,
    avatarLookup,
    view: {
      ...pagination,

      members,
      activeRecipientMembers,
      recentExpenses,
      expenses,
      isExpensesFetching: expensesQuery.isFetching,
      totalExpensesCount:
        expensesQuery.data?.pagination.total ?? expenses.length,
      receivedReceipts,
      sentReceipts,
      isReceivedReceiptsFetching: incomingSettlementsQuery.isFetching,
      isSentReceiptsFetching: outgoingSettlementsQuery.isFetching,
      receivedTotalCount:
        incomingSettlementsQuery.data?.pagination.total ??
        receivedReceipts.length,
      sentTotalCount:
        outgoingSettlementsQuery.data?.pagination.total ?? sentReceipts.length,
      receivedCounts: admin
        ? (incomingSettlementsQuery.data?.group_counts ??
          overviewQuery.data?.group_receipt_counts)
        : (incomingSettlementsQuery.data?.counts?.incoming ??
          overviewQuery.data?.receipt_counts.incoming),
      sentCounts:
        outgoingSettlementsQuery.data?.counts?.outgoing ??
        overviewQuery.data?.receipt_counts.outgoing,
      pendingReceived,
      pendingIncomingCount,
      settlements,
      graphNodes,
      fullGraphLinks,
      simplifiedGraphLinks,
      rawSummary: rawGraphQuery.data?.summary,
      settlementSummary: minGraphQuery.data?.summary,
      isOptimal: minGraphQuery.data?.is_optimal,
      isFinal: minGraphQuery.data?.is_final,
      totalGroupExpenses,
      myShareTotal,
      myPaidTotal,
      myNetBalance,
      groupStatus,
      settlementDeadlineAt,
      canCreateExpenses,
      canRegisterPayments,

      isLoading,
      firstError,
      overviewSecondaryError: minGraphQuery.error ?? pendingIncomingQuery.error,
      expensesLoading: expensesQuery.isLoading,
      expensesError: expensesQuery.error,
      receiptsLoading:
        incomingSettlementsQuery.isLoading ||
        outgoingSettlementsQuery.isLoading,
      receiptsError:
        incomingSettlementsQuery.error ?? outgoingSettlementsQuery.error,
      reportsLoading: minGraphQuery.isLoading || rawGraphQuery.isLoading,
      reportsError: minGraphQuery.error ?? rawGraphQuery.error,

      refetchAll,
      refetchOverviewSecondary,
      refetchExpenses,
      refetchReceipts,
      refetchReports,
    },
  };
}

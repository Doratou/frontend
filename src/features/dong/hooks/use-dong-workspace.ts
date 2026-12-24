import { useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import { useBatchAttachmentUrls } from '@/hooks/use-batch-attachment-urls';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { getApiErrorMessage } from '@/lib/api/error';
import { resolveLightweightAvatarUrl } from '@/lib/avatar-cache';
import { formatNumber } from '@/utils/format';
import type {
  ApiActiveRecipient,
  ApiExpenseScope,
  ApiSettlementStatus,
} from '../api/dong-api';
import { dongKeys } from '../api/query-keys';
import { EXPENSES_PAGE_SIZE, RECEIPTS_PAGE_SIZE } from '../constants';
import type { ExpenseFilter, ReceiptTabFilter } from '../types';
import {
  useConfirmSettlement,
  useCreateExpense,
  useCreateSettlement,
  useDeleteExpense,
  useDeleteSettlement,
  useExpense,
  useExpenseParticipants,
  useExpenses,
  useFinancialOverview,
  useMinimumSettlementGraph,
  useRawExpenseGraph,
  useRejectSettlement,
  useSettlement,
  useSettlements,
  useUpdateExpense,
} from './use-dong';
import {
  buildMemberAvatarLookup,
  collectMissingAvatarAttachmentIds,
  layoutGraphNodes,
  mapActiveRecipientsToMembers,
  mapApiExpense,
  mapApiSettlementToReceipt,
  mapParticipantsToMembers,
  mapRawGraphLinks,
  mapSettlementGraphToSuggestions,
  mapSimplifiedGraphLinks,
  mergeApiGraphNodes,
  type DongAvatarSources,
} from '../mappers';
import type { DongTab, Expense, Receipt } from '../types';

function mapExpenseFilterToScope(filter: ExpenseFilter): ApiExpenseScope {
  switch (filter) {
    case 'created_by_me':
      return 'created_by_me';
    case 'my_presence':
      return 'participated_by_me';
    case 'all':
    default:
      return 'all';
  }
}

function mapReceiptFilterToStatus(
  filter: ReceiptTabFilter,
): ApiSettlementStatus | undefined {
  switch (filter) {
    case 'pending':
      return 'PENDING';
    case 'approved':
      return 'SUCCESS';
    case 'rejected':
      return 'REJECT';
    case 'canceled':
      return 'CANCELED';
    case 'all':
    default:
      return undefined;
  }
}

function useClampQueryPage<T extends { pagination: { total: number } }>(
  page: number,
  setPage: (next: number) => void,
  query: { data?: T; isPlaceholderData: boolean },
  pageSize: number,
) {
  useEffect(() => {
    if (query.isPlaceholderData || !query.data) return;
    const totalPages = Math.max(
      1,
      Math.ceil(query.data.pagination.total / pageSize),
    );
    if (page > totalPages) {
      queueMicrotask(() => setPage(totalPages));
    }
  }, [query.data, query.isPlaceholderData, page, pageSize, setPage]);
}

export interface DongWorkspaceEntry {
  tab?: DongTab;
  receivedFilter?: ReceiptTabFilter;
  registerExpense?: boolean;
}

export function useDongWorkspace(groupId: string, entry?: DongWorkspaceEntry) {
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<DongTab>(entry?.tab ?? 'overview');
  const [registerExpenseRequested, setIsRegisteringExpense] = useState(
    entry?.registerExpense ?? false,
  );

  const [expenseFilter, setExpenseFilter] = useState<ExpenseFilter>('all');
  const [expensePage, setExpensePage] = useState(1);

  const [receivedFilter, setReceivedFilter] = useState<ReceiptTabFilter>(
    entry?.receivedFilter ?? 'all',
  );
  const [receivedPage, setReceivedPage] = useState(1);
  const [sentFilter, setSentFilter] = useState<ReceiptTabFilter>('all');
  const [sentPage, setSentPage] = useState(1);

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
  const {
    members: sharedGroupMembers,
    byMemberId: sharedMembersById,
    hasData: hasSharedGroupMembers,
    refetch: refetchSharedGroupMembers,
  } = useGroupMembersCache(groupId);
  const recentExpensesQuery = useExpenses(
    groupId,
    'all',
    1,
    EXPENSES_PAGE_SIZE,
    activeTab === 'overview',
  );
  const expensesQuery = useExpenses(
    groupId,
    mapExpenseFilterToScope(expenseFilter),
    expensePage,
    EXPENSES_PAGE_SIZE,
    activeTab === 'expenses',
  );
  const pendingIncomingCountFromOverview =
    overviewQuery.data?.receipt_counts.incoming.pending;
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
  const incomingSettlementsQuery = useSettlements(
    groupId,
    'incoming',
    mapReceiptFilterToStatus(receivedFilter),
    receivedPage,
    RECEIPTS_PAGE_SIZE,
    activeTab === 'receipts',
  );
  const outgoingSettlementsQuery = useSettlements(
    groupId,
    'outgoing',
    mapReceiptFilterToStatus(sentFilter),
    sentPage,
    RECEIPTS_PAGE_SIZE,
    activeTab === 'receipts',
  );

  useClampQueryPage(
    expensePage,
    setExpensePage,
    expensesQuery,
    EXPENSES_PAGE_SIZE,
  );
  useClampQueryPage(
    receivedPage,
    setReceivedPage,
    incomingSettlementsQuery,
    RECEIPTS_PAGE_SIZE,
  );
  useClampQueryPage(
    sentPage,
    setSentPage,
    outgoingSettlementsQuery,
    RECEIPTS_PAGE_SIZE,
  );
  const minGraphQuery = useMinimumSettlementGraph(
    groupId,
    activeTab === 'overview' || activeTab === 'reports',
  );
  const rawGraphQuery = useRawExpenseGraph(groupId, activeTab === 'reports');

  const selectedExpenseQuery = useExpense(
    groupId,
    selectedExpense ? Number(selectedExpense.id) : null,
    expenseDetailsOpen && Boolean(selectedExpense),
  );
  const selectedSettlementQuery = useSettlement(
    groupId,
    selectedReceipt ? Number(selectedReceipt.id) : null,
    receiptDetailsOpen && Boolean(selectedReceipt),
  );
  const pendingConfirmSettlementQuery = useSettlement(
    groupId,
    pendingReceiptConfirm ? Number(pendingReceiptConfirm.receipt.id) : null,
    Boolean(pendingReceiptConfirm),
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
    minGraphQuery.data?.viewer_member_id ??
    rawGraphQuery.data?.viewer_member_id;

  const participantItems = participantsQuery.data?.items;
  const activeRecipientsData = useMemo<ApiActiveRecipient[] | undefined>(() => {
    if (!hasSharedGroupMembers) return undefined;
    return sharedGroupMembers.map((m) => {
      const parsedAttachmentId = m.avatarAttachmentId
        ? Number(m.avatarAttachmentId)
        : NaN;
      return {
        member_id: Number(m.memberId),
        user_id: Number(m.userId),
        name: m.name,
        role: m.role.toUpperCase() === 'OWNER' ? 'OWNER' : 'MEMBER',
        joined_at: m.joinedAt ?? '',
        avatar_attachment_id:
          Number.isInteger(parsedAttachmentId) && parsedAttachmentId > 0
            ? parsedAttachmentId
            : null,
        avatar_url: m.avatarUrl ?? null,
      };
    });
  }, [hasSharedGroupMembers, sharedGroupMembers]);
  const rawGraphNodes = rawGraphQuery.data?.nodes;
  const minGraphNodes = minGraphQuery.data?.nodes;
  const recentExpenseItems = recentExpensesQuery.data?.items;
  const expenseItems = expensesQuery.data?.items;
  const pendingIncomingItems = pendingIncomingQuery.data?.items;
  const incomingSettlementItems = incomingSettlementsQuery.data?.items;
  const outgoingSettlementItems = outgoingSettlementsQuery.data?.items;

  const avatarSources = useMemo<DongAvatarSources>(
    () => ({
      participants: participantItems,
      activeRecipients: activeRecipientsData,
      rawNodes: rawGraphNodes,
      minNodes: minGraphNodes,
      expenses: [...(recentExpenseItems ?? []), ...(expenseItems ?? [])],
      settlements: [
        ...(pendingIncomingItems ?? []),
        ...(incomingSettlementItems ?? []),
        ...(outgoingSettlementItems ?? []),
      ],
    }),
    [
      participantItems,
      activeRecipientsData,
      rawGraphNodes,
      minGraphNodes,
      recentExpenseItems,
      expenseItems,
      pendingIncomingItems,
      incomingSettlementItems,
      outgoingSettlementItems,
    ],
  );

  const missingAvatarAttachmentIds = useMemo(
    () => collectMissingAvatarAttachmentIds(avatarSources),
    [avatarSources],
  );
  const batchAvatarUrls = useBatchAttachmentUrls(missingAvatarAttachmentIds);
  const avatarLookup = useMemo(
    () => buildMemberAvatarLookup(avatarSources, batchAvatarUrls),
    [avatarSources, batchAvatarUrls],
  );

  const members = useMemo(
    () =>
      mapParticipantsToMembers(
        participantItems ?? [],
        minGraphNodes ?? [],
        viewerMemberId,
        avatarLookup,
      ),
    [participantItems, minGraphNodes, viewerMemberId, avatarLookup],
  );

  const activeRecipientMembers = useMemo(
    () =>
      activeRecipientsData
        ? mapActiveRecipientsToMembers(
            activeRecipientsData,
            participantItems ?? [],
            minGraphNodes ?? [],
            viewerMemberId,
            avatarLookup,
          )
        : members.filter((m) => !m.isFormerMember),
    [
      activeRecipientsData,
      participantItems,
      minGraphNodes,
      members,
      viewerMemberId,
      avatarLookup,
    ],
  );

  const membersById = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members],
  );

  // Active members are already warmed by GroupLayout; only warm former-member
  // avatars that only appear in Dong expense participants.
  useEffect(() => {
    const targets = members
      .filter((m) => !sharedMembersById.has(m.id))
      .slice(0, 12)
      .map((m) => m.avatarUrl ?? m.fallbackAvatarUrl)
      .filter((url): url is string => Boolean(url));
    if (targets.length === 0) return;

    const runWarmup = () => {
      for (const targetUrl of targets) {
        void resolveLightweightAvatarUrl(targetUrl, 'low');
      }
    };

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const idleId = window.requestIdleCallback(runWarmup, { timeout: 1000 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timerId = setTimeout(runWarmup, 350);
    return () => clearTimeout(timerId);
  }, [members, sharedMembersById]);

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
  const canCreateExpenses = overviewQuery.data?.can_create_expenses ?? true;
  const canRegisterPayments = overviewQuery.data?.can_register_payments ?? true;

  const resolvedSelectedExpense = useMemo(
    () =>
      selectedExpenseQuery.data
        ? mapApiExpense(
            selectedExpenseQuery.data,
            membersById,
            viewerMemberId,
            avatarLookup,
          )
        : selectedExpense,
    [
      selectedExpenseQuery.data,
      selectedExpense,
      membersById,
      viewerMemberId,
      avatarLookup,
    ],
  );

  const resolvedSelectedReceipt = useMemo(
    () =>
      selectedSettlementQuery.data
        ? mapApiSettlementToReceipt(
            selectedSettlementQuery.data,
            viewerMemberId,
            avatarLookup,
          )
        : selectedReceipt,
    [
      selectedSettlementQuery.data,
      selectedReceipt,
      viewerMemberId,
      avatarLookup,
    ],
  );

  const resolvedPendingConfirmReceipt = useMemo(() => {
    if (!pendingReceiptConfirm) return null;
    return pendingConfirmSettlementQuery.data
      ? mapApiSettlementToReceipt(
          pendingConfirmSettlementQuery.data,
          viewerMemberId,
          avatarLookup,
        )
      : pendingReceiptConfirm.receipt;
  }, [
    pendingReceiptConfirm,
    pendingConfirmSettlementQuery.data,
    viewerMemberId,
    avatarLookup,
  ]);

  const handleExpenseFilterChange = (nextFilter: ExpenseFilter) => {
    setExpenseFilter(nextFilter);
    setExpensePage(1);
  };

  const handleReceivedFilterChange = (nextFilter: ReceiptTabFilter) => {
    setReceivedFilter(nextFilter);
    setReceivedPage(1);
  };

  const handleSentFilterChange = (nextFilter: ReceiptTabFilter) => {
    setSentFilter(nextFilter);
    setSentPage(1);
  };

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

  const deletingExpenseRef = useRef(false);
  const busyReceiptIdsRef = useRef<Set<string>>(new Set());
  const confirmingReceiptRef = useRef(false);

  const handleDeleteExpense = async (expense: Expense): Promise<boolean> => {
    if (deletingExpenseRef.current) return false;
    deletingExpenseRef.current = true;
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
    } finally {
      deletingExpenseRef.current = false;
    }
  };

  const runBusyReceiptAction = async (
    receiptId: string,
    action: () => Promise<void>,
  ) => {
    if (busyReceiptIdsRef.current.has(receiptId)) return;
    busyReceiptIdsRef.current.add(receiptId);
    setBusyReceiptIds((prev) => {
      const next = new Set(prev);
      next.add(receiptId);
      return next;
    });
    try {
      await action();
    } finally {
      busyReceiptIdsRef.current.delete(receiptId);
      setBusyReceiptIds((prev) => {
        const next = new Set(prev);
        next.delete(receiptId);
        return next;
      });
    }
  };

  const handleDeleteReceipt = async (receipt: Receipt): Promise<boolean> => {
    let deleted = false;
    await runBusyReceiptAction(receipt.id, async () => {
      try {
        await deleteSettlementMutation.mutateAsync(Number(receipt.id));
        toast.success('رسید لغو و حذف شد', {
          description: `رسید مبلغ ${formatNumber(receipt.amount)} تومان حذف گردید.`,
        });
        deleted = true;
      } catch (err) {
        toast.error(
          getApiErrorMessage(err, { fallback: 'حذف رسید انجام نشد.' }),
        );
      }
    });
    return deleted;
  };

  const handleOpenReceiptDetails = (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    setReceiptDetailsOpen(true);
  };

  const handleOpenExpenseDetails = (expense: Expense) => {
    setSelectedExpense(expense);
    setExpenseDetailsOpen(true);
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
        toast.error(
          getApiErrorMessage(err, { fallback: 'رد رسید انجام نشد.' }),
        );
      }
    });

  const ensureFreshSettlement = (receiptId: string) => {
    const parsedId = Number(receiptId);
    if (!Number.isSafeInteger(parsedId) || parsedId <= 0) return;
    const state = qc.getQueryState(dongKeys.settlement(groupId, parsedId));
    if (state && Date.now() - state.dataUpdatedAt > 5_000) {
      void qc.invalidateQueries({
        queryKey: dongKeys.settlement(groupId, parsedId),
      });
    }
  };

  const requestApproveReceipt = (receipt: Receipt) => {
    ensureFreshSettlement(receipt.id);
    setPendingReceiptConfirm({ action: 'approve', receipt });
  };

  const requestRejectReceipt = (receipt: Receipt) => {
    ensureFreshSettlement(receipt.id);
    setPendingReceiptConfirm({ action: 'reject', receipt });
  };

  const handleConfirmPendingReceiptAction = async () => {
    if (!pendingReceiptConfirm || confirmingReceiptRef.current) return;
    confirmingReceiptRef.current = true;
    try {
      const target =
        resolvedPendingConfirmReceipt ?? pendingReceiptConfirm.receipt;
      if (pendingReceiptConfirm.action === 'approve') {
        await handleApproveReceipt(target);
      } else {
        await handleRejectReceipt(target);
      }
      setPendingReceiptConfirm(null);
    } finally {
      confirmingReceiptRef.current = false;
    }
  };

  const isLoading =
    overviewQuery.isLoading ||
    participantsQuery.isLoading ||
    recentExpensesQuery.isLoading;

  const firstError =
    overviewQuery.error ?? participantsQuery.error ?? recentExpensesQuery.error;

  const refetchAll = () => {
    void overviewQuery.refetch();
    void participantsQuery.refetch();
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
      void outgoingSettlementsQuery.refetch();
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
    void outgoingSettlementsQuery.refetch();
  };

  const refetchReports = () => {
    void minGraphQuery.refetch();
    void rawGraphQuery.refetch();
  };

  const refetchExpenses = () => {
    void expensesQuery.refetch();
  };

  const pendingIncomingCount =
    overviewQuery.data?.receipt_counts.incoming.pending ??
    pendingReceived.length;

  return {
    activeTab,
    setActiveTab,
    isRegisteringExpense:
      registerExpenseRequested &&
      (editingExpense !== null || canCreateExpenses),
    setIsRegisteringExpense,
    expenseFilter,
    expensePage,
    setExpensePage,
    handleExpenseFilterChange,
    receivedFilter,
    receivedPage,
    setReceivedPage,
    handleReceivedFilterChange,
    sentFilter,
    sentPage,
    setSentPage,
    handleSentFilterChange,
    registerReceiptOpen,
    setRegisterReceiptOpen,
    registerReceiptReceiverId,
    registerReceiptAmount,
    receiptDetailsOpen,
    setReceiptDetailsOpen,
    expenseDetailsOpen,
    setExpenseDetailsOpen,
    editingExpense,
    setEditingExpense,
    busyReceiptIds,
    pendingReceiptConfirm,
    setPendingReceiptConfirm,
    resolvedPendingConfirmReceipt,
    isCheckingPendingReceipt: pendingConfirmSettlementQuery.isFetching,
    pendingConfirmError: pendingConfirmSettlementQuery.error,
    members,
    activeRecipientMembers,
    recentExpenses,
    expenses,
    isExpensesFetching: expensesQuery.isFetching,
    totalExpensesCount: expensesQuery.data?.pagination.total ?? expenses.length,
    receivedReceipts,
    sentReceipts,
    isReceivedReceiptsFetching: incomingSettlementsQuery.isFetching,
    isSentReceiptsFetching: outgoingSettlementsQuery.isFetching,
    receivedTotalCount:
      incomingSettlementsQuery.data?.pagination.total ??
      receivedReceipts.length,
    sentTotalCount:
      outgoingSettlementsQuery.data?.pagination.total ?? sentReceipts.length,
    receivedCounts:
      incomingSettlementsQuery.data?.counts?.incoming ??
      overviewQuery.data?.receipt_counts.incoming,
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
    resolvedSelectedExpense,
    resolvedSelectedReceipt,
    isLoading,
    firstError,
    overviewSecondaryError: minGraphQuery.error ?? pendingIncomingQuery.error,
    expensesLoading: expensesQuery.isLoading,
    expensesError: expensesQuery.error,
    receiptsLoading:
      incomingSettlementsQuery.isLoading || outgoingSettlementsQuery.isLoading,
    receiptsError:
      incomingSettlementsQuery.error ?? outgoingSettlementsQuery.error,
    reportsLoading: minGraphQuery.isLoading || rawGraphQuery.isLoading,
    reportsError: minGraphQuery.error ?? rawGraphQuery.error,
    createExpense: createExpenseMutation.mutateAsync,
    updateExpense: (
      expenseId: number,
      payload: Parameters<
        typeof updateExpenseMutation.mutateAsync
      >[0]['payload'],
    ) => updateExpenseMutation.mutateAsync({ expenseId, payload }),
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
    refetchExpenses,
    refetchReceipts,
    refetchReports,
  };
}

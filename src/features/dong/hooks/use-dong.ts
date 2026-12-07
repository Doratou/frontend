import {
  keepPreviousData,
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  confirmSettlement,
  createExpense,
  createSettlement,
  deleteExpense,
  deleteSettlement,
  getActiveRecipients,
  getExpense,
  getExpenseParticipants,
  getExpenses,
  getFinancialOverview,
  getMinimumSettlementGraph,
  getMySettlementPlan,
  getRawExpenseGraph,
  getSettlement,
  getSettlements,
  rejectSettlement,
  updateExpense,
  type ApiExpenseScope,
  type ApiSettlementDirection,
  type ApiSettlementStatus,
  type CreateExpensePayload,
  type CreateSettlementPayload,
  type UpdateExpensePayload,
} from '../api/dong-api';
import { dongKeys } from '../api/query-keys';

export function useFinancialOverview(groupId: string) {
  return useQuery({
    queryKey: dongKeys.overview(groupId),
    queryFn: ({ signal }) => getFinancialOverview(groupId, signal),
    enabled: Boolean(groupId),
    refetchOnWindowFocus: true,
  });
}

export function useExpenseParticipants(groupId: string) {
  return useQuery({
    queryKey: dongKeys.participants(groupId),
    queryFn: ({ signal }) => getExpenseParticipants(groupId, 1, 100, signal),
    enabled: Boolean(groupId),
    refetchOnWindowFocus: true,
  });
}

export function useActiveRecipients(groupId: string) {
  return useQuery({
    queryKey: dongKeys.activeRecipients(groupId),
    queryFn: ({ signal }) => getActiveRecipients(groupId, signal),
    enabled: Boolean(groupId),
    refetchOnWindowFocus: true,
  });
}

export function useExpenses(
  groupId: string,
  scope: ApiExpenseScope = 'all',
  page = 1,
  limit = 20,
  enabled = true,
) {
  return useQuery({
    queryKey: dongKeys.expenses(groupId, scope, page, limit),
    queryFn: ({ signal }) =>
      getExpenses(groupId, { page, limit, scope }, signal),
    enabled: Boolean(groupId) && enabled,
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  });
}

export function useExpense(
  groupId: string,
  expenseId: number | null | undefined,
  enabled = true,
) {
  const isReady =
    Boolean(groupId) && expenseId != null && expenseId > 0 && enabled;
  return useQuery({
    queryKey: dongKeys.expense(groupId, expenseId ?? 0),
    queryFn: isReady
      ? ({ signal }) => getExpense(groupId, expenseId, signal)
      : skipToken,
  });
}

export function useCreateExpense(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateExpensePayload) =>
      createExpense(groupId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: dongKeys.group(groupId) });
    },
  });
}

export function useUpdateExpense(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      expenseId,
      payload,
    }: {
      expenseId: number;
      payload: UpdateExpensePayload;
    }) => updateExpense(groupId, expenseId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: dongKeys.group(groupId) });
    },
  });
}

export function useDeleteExpense(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (expenseId: number) => deleteExpense(groupId, expenseId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: dongKeys.group(groupId) });
    },
  });
}

export function useSettlements(
  groupId: string,
  direction: ApiSettlementDirection = 'all',
  status?: ApiSettlementStatus,
  page = 1,
  limit = 20,
  enabled = true,
) {
  return useQuery({
    queryKey: dongKeys.settlements(groupId, direction, status, page, limit),
    queryFn: ({ signal }) =>
      getSettlements(groupId, { page, limit, direction, status }, signal),
    enabled: Boolean(groupId) && enabled,
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  });
}

export function useSettlement(
  groupId: string,
  settlementId: number | null | undefined,
  enabled = true,
) {
  const isReady =
    Boolean(groupId) && settlementId != null && settlementId > 0 && enabled;
  return useQuery({
    queryKey: dongKeys.settlement(groupId, settlementId ?? 0),
    queryFn: isReady
      ? ({ signal }) => getSettlement(groupId, settlementId, signal)
      : skipToken,
  });
}

export function useCreateSettlement(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSettlementPayload) =>
      createSettlement(groupId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: dongKeys.group(groupId) });
    },
  });
}

export function useConfirmSettlement(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (settlementId: number) =>
      confirmSettlement(groupId, settlementId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: dongKeys.group(groupId) });
    },
  });
}

export function useRejectSettlement(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (settlementId: number) =>
      rejectSettlement(groupId, settlementId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: dongKeys.group(groupId) });
    },
  });
}

export function useDeleteSettlement(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (settlementId: number) =>
      deleteSettlement(groupId, settlementId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: dongKeys.group(groupId) });
    },
  });
}

export function useMinimumSettlementGraph(groupId: string) {
  return useQuery({
    queryKey: dongKeys.settlementGraph(groupId),
    queryFn: ({ signal }) => getMinimumSettlementGraph(groupId, signal),
    enabled: Boolean(groupId),
    refetchOnWindowFocus: true,
  });
}

export function useRawExpenseGraph(groupId: string, enabled = true) {
  return useQuery({
    queryKey: dongKeys.rawExpenseGraph(groupId),
    queryFn: ({ signal }) => getRawExpenseGraph(groupId, signal),
    enabled: Boolean(groupId) && enabled,
    refetchOnWindowFocus: true,
  });
}

export function useMySettlementPlan(groupId: string) {
  return useQuery({
    queryKey: dongKeys.mySettlementPlan(groupId),
    queryFn: ({ signal }) => getMySettlementPlan(groupId, signal),
    enabled: Boolean(groupId),
    refetchOnWindowFocus: true,
  });
}

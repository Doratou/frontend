import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import {
  keepPreviousData,
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { sharedGroupMembersQueryOptions } from '@/lib/api/group-members';
import { financialMutation } from '@/lib/api/financial-mutation';
import {
  confirmSettlement,
  createExpense,
  createSettlement,
  deleteExpense,
  deleteSettlement,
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
import { dongAdminKey, dongKeys, invalidateDongQuery } from '../api/query-keys';
import { mapSharedMemberToActiveRecipient } from '../mappers';

function toPositiveInt(id: number | null | undefined): number {
  return id != null && Number.isSafeInteger(id) && id > 0 ? id : 0;
}

function invalidateAfterExpenseChange(qc: QueryClient, groupId: string) {
  invalidateDongQuery(qc, dongKeys.overview(groupId));
  invalidateDongQuery(qc, dongKeys.participants(groupId));
  invalidateDongQuery(qc, [...dongKeys.group(groupId), 'expenses']);
  invalidateDongQuery(qc, dongKeys.settlementGraph(groupId));
  invalidateDongQuery(qc, dongKeys.rawExpenseGraph(groupId));
  invalidateDongQuery(qc, dongKeys.mySettlementPlan(groupId));
}

function invalidateAfterSettlementChange(
  qc: QueryClient,
  groupId: string,
  { affectsBalances }: { affectsBalances: boolean },
) {
  invalidateDongQuery(qc, dongKeys.overview(groupId));
  invalidateDongQuery(qc, [...dongKeys.group(groupId), 'settlements']);
  if (affectsBalances) {
    invalidateDongQuery(qc, dongKeys.settlementGraph(groupId));
    invalidateDongQuery(qc, dongKeys.rawExpenseGraph(groupId));
    invalidateDongQuery(qc, dongKeys.mySettlementPlan(groupId));
  }
}

export function useFinancialOverview(groupId: string) {
  const admin = useGroupAdminMode();
  return useQuery({
    queryKey: dongAdminKey(dongKeys.overview(groupId), admin),
    queryFn: ({ signal }) => getFinancialOverview(groupId, signal, admin),
    enabled: Boolean(groupId),
  });
}

export function useExpenseParticipants(groupId: string) {
  const admin = useGroupAdminMode();
  return useQuery({
    queryKey: dongAdminKey(dongKeys.participants(groupId), admin),
    queryFn: ({ signal }) => getExpenseParticipants(groupId, 1, 100, signal),
    enabled: Boolean(groupId) && !admin,
  });
}

export function useActiveRecipients(groupId: string) {
  return useQuery({
    ...sharedGroupMembersQueryOptions(groupId),
    select: (members) => members.map(mapSharedMemberToActiveRecipient),
  });
}

export function useExpenses(
  groupId: string,
  scope: ApiExpenseScope = 'all',
  page = 1,
  limit = 20,
  enabled = true,
) {
  const admin = useGroupAdminMode();
  return useQuery({
    queryKey: dongAdminKey(
      dongKeys.expenses(groupId, scope, page, limit),
      admin,
    ),
    queryFn: ({ signal }) =>
      getExpenses(
        groupId,
        { page, limit, scope: admin ? 'all' : scope },
        signal,
        admin,
      ),
    enabled: Boolean(groupId) && enabled,
    placeholderData: keepPreviousData,
  });
}

export function useExpense(
  groupId: string,
  expenseId: number | null | undefined,
  enabled = true,
) {
  const validExpenseId = toPositiveInt(expenseId);
  const isReady = Boolean(groupId) && validExpenseId > 0 && enabled;
  const admin = useGroupAdminMode();
  return useQuery({
    queryKey: dongAdminKey(dongKeys.expense(groupId, validExpenseId), admin),
    queryFn: isReady
      ? ({ signal }) => getExpense(groupId, validExpenseId, signal, admin)
      : skipToken,
  });
}

export function useCreateExpense(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    ...financialMutation((payload: CreateExpensePayload) =>
      createExpense(groupId, payload),
    ),
    onSuccess: (created) => {
      qc.setQueryData(dongKeys.expense(groupId, created.id), created);
      invalidateAfterExpenseChange(qc, groupId);
    },
  });
}

export function useUpdateExpense(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    ...financialMutation(
      ({
        expenseId,
        payload,
      }: {
        expenseId: number;
        payload: UpdateExpensePayload;
      }) => updateExpense(groupId, expenseId, payload),
    ),
    onSuccess: (updated, { expenseId }) => {
      const key = dongKeys.expense(groupId, expenseId);
      qc.setQueryData(key, updated);
      void qc.invalidateQueries({ queryKey: dongAdminKey(key, true) });
      invalidateAfterExpenseChange(qc, groupId);
    },
  });
}

export function useDeleteExpense(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    ...financialMutation((expenseId: number) =>
      deleteExpense(groupId, expenseId),
    ),
    onSuccess: (_, expenseId) => {
      const key = dongKeys.expense(groupId, expenseId);
      qc.removeQueries({ queryKey: key, exact: true });
      qc.removeQueries({ queryKey: dongAdminKey(key, true), exact: true });
      invalidateAfterExpenseChange(qc, groupId);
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
  const admin = useGroupAdminMode();
  return useQuery({
    queryKey: dongAdminKey(
      dongKeys.settlements(groupId, direction, status, page, limit),
      admin,
    ),
    queryFn: ({ signal }) =>
      getSettlements(
        groupId,
        { page, limit, direction: admin ? 'all' : direction, status },
        signal,
        admin,
      ),
    enabled: Boolean(groupId) && enabled,
    placeholderData: keepPreviousData,
  });
}

export function useSettlement(
  groupId: string,
  settlementId: number | null | undefined,
  enabled = true,
) {
  const validSettlementId = toPositiveInt(settlementId);
  const isReady = Boolean(groupId) && validSettlementId > 0 && enabled;
  const admin = useGroupAdminMode();
  return useQuery({
    queryKey: dongAdminKey(
      dongKeys.settlement(groupId, validSettlementId),
      admin,
    ),
    queryFn: isReady
      ? ({ signal }) => getSettlement(groupId, validSettlementId, signal, admin)
      : skipToken,
  });
}

export function useCreateSettlement(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    ...financialMutation((payload: CreateSettlementPayload) =>
      createSettlement(groupId, payload),
    ),
    onSuccess: (created) => {
      qc.setQueryData(dongKeys.settlement(groupId, created.id), created);
      invalidateAfterSettlementChange(qc, groupId, { affectsBalances: false });
    },
  });
}

export function useConfirmSettlement(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    ...financialMutation((settlementId: number) =>
      confirmSettlement(groupId, settlementId),
    ),
    onSuccess: (updated, settlementId) => {
      const key = dongKeys.settlement(groupId, settlementId);
      qc.setQueryData(key, updated);
      void qc.invalidateQueries({ queryKey: dongAdminKey(key, true) });
      invalidateAfterSettlementChange(qc, groupId, { affectsBalances: true });
    },
  });
}

export function useRejectSettlement(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    ...financialMutation((settlementId: number) =>
      rejectSettlement(groupId, settlementId),
    ),
    onSuccess: (updated, settlementId) => {
      const key = dongKeys.settlement(groupId, settlementId);
      qc.setQueryData(key, updated);
      void qc.invalidateQueries({ queryKey: dongAdminKey(key, true) });
      invalidateAfterSettlementChange(qc, groupId, { affectsBalances: false });
    },
  });
}

export function useDeleteSettlement(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    ...financialMutation((settlementId: number) =>
      deleteSettlement(groupId, settlementId),
    ),
    onSuccess: (_, settlementId) => {
      const key = dongKeys.settlement(groupId, settlementId);
      qc.removeQueries({ queryKey: key, exact: true });
      qc.removeQueries({ queryKey: dongAdminKey(key, true), exact: true });
      invalidateAfterSettlementChange(qc, groupId, { affectsBalances: false });
    },
  });
}

export function useMinimumSettlementGraph(groupId: string, enabled = true) {
  const admin = useGroupAdminMode();
  return useQuery({
    queryKey: dongAdminKey(dongKeys.settlementGraph(groupId), admin),
    queryFn: ({ signal }) => getMinimumSettlementGraph(groupId, signal, admin),
    enabled: Boolean(groupId) && enabled,
  });
}

export function useRawExpenseGraph(groupId: string, enabled = true) {
  const admin = useGroupAdminMode();
  return useQuery({
    queryKey: dongAdminKey(dongKeys.rawExpenseGraph(groupId), admin),
    queryFn: ({ signal }) => getRawExpenseGraph(groupId, signal, admin),
    enabled: Boolean(groupId) && enabled,
  });
}

export function useMySettlementPlan(groupId: string) {
  return useQuery({
    queryKey: dongKeys.mySettlementPlan(groupId),
    queryFn: ({ signal }) => getMySettlementPlan(groupId, signal),
    enabled: Boolean(groupId),
  });
}

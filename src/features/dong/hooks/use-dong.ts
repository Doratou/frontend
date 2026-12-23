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
  type ApiActiveRecipient,
  type ApiExpenseScope,
  type ApiSettlementDirection,
  type ApiSettlementStatus,
  type CreateExpensePayload,
  type CreateSettlementPayload,
  type UpdateExpensePayload,
} from '../api/dong-api';
import { dongKeys } from '../api/query-keys';

function toPositiveInt(id: number | null | undefined): number {
  return id != null && Number.isSafeInteger(id) && id > 0 ? id : 0;
}

function invalidateAfterExpenseChange(qc: QueryClient, groupId: string) {
  void qc.invalidateQueries({ queryKey: dongKeys.overview(groupId) });
  void qc.invalidateQueries({ queryKey: dongKeys.participants(groupId) });
  void qc.invalidateQueries({
    queryKey: [...dongKeys.group(groupId), 'expenses'],
  });
  void qc.invalidateQueries({ queryKey: dongKeys.settlementGraph(groupId) });
  void qc.invalidateQueries({ queryKey: dongKeys.rawExpenseGraph(groupId) });
  void qc.invalidateQueries({ queryKey: dongKeys.mySettlementPlan(groupId) });
}

function invalidateAfterSettlementChange(
  qc: QueryClient,
  groupId: string,
  { affectsBalances }: { affectsBalances: boolean },
) {
  void qc.invalidateQueries({ queryKey: dongKeys.overview(groupId) });
  void qc.invalidateQueries({
    queryKey: [...dongKeys.group(groupId), 'settlements'],
  });
  if (affectsBalances) {
    void qc.invalidateQueries({ queryKey: dongKeys.settlementGraph(groupId) });
    void qc.invalidateQueries({ queryKey: dongKeys.rawExpenseGraph(groupId) });
    void qc.invalidateQueries({
      queryKey: dongKeys.mySettlementPlan(groupId),
    });
  }
}

export function useFinancialOverview(groupId: string) {
  const admin = useGroupAdminMode();
  return useQuery({
    queryKey: [...(admin ? ['admin-groups'] : []), ...dongKeys.overview(groupId)],
    queryFn: ({ signal }) => getFinancialOverview(groupId, signal, admin),
    enabled: Boolean(groupId),
  });
}

export function useExpenseParticipants(groupId: string) {
  const admin = useGroupAdminMode();
  return useQuery({
    queryKey: [...(admin ? ['admin-groups'] : []), ...dongKeys.participants(groupId)],
    queryFn: ({ signal }) => getExpenseParticipants(groupId, 1, 100, signal),
    enabled: Boolean(groupId) && !admin,
  });
}

export function useActiveRecipients(groupId: string) {
  return useQuery({
    ...sharedGroupMembersQueryOptions(groupId),
    select: (members): ApiActiveRecipient[] =>
      members.map((m) => {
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
      }),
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
    queryKey: [...(admin ? ['admin-groups'] : []), ...dongKeys.expenses(groupId, scope, page, limit)],
    queryFn: ({ signal }) =>
      getExpenses(groupId, { page, limit, scope: admin ? 'all' : scope }, signal, admin),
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
    queryKey: [...(admin ? ['admin-groups'] : []), ...dongKeys.expense(groupId, validExpenseId)],
    queryFn: isReady
      ? ({ signal }) => getExpense(groupId, validExpenseId, signal, admin)
      : skipToken,
  });
}

export function useCreateExpense(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateExpensePayload) =>
      createExpense(groupId, payload),
    onSuccess: (created) => {
      qc.setQueryData(dongKeys.expense(groupId, created.id), created);
      invalidateAfterExpenseChange(qc, groupId);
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
    onSuccess: (updated, { expenseId }) => {
      qc.setQueryData(dongKeys.expense(groupId, expenseId), updated);
      invalidateAfterExpenseChange(qc, groupId);
    },
  });
}

export function useDeleteExpense(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (expenseId: number) => deleteExpense(groupId, expenseId),
    onSuccess: (_, expenseId) => {
      qc.removeQueries({
        queryKey: dongKeys.expense(groupId, expenseId),
        exact: true,
      });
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
    queryKey: [...(admin ? ['admin-groups'] : []), ...dongKeys.settlements(groupId, direction, status, page, limit)],
    queryFn: ({ signal }) =>
      getSettlements(groupId, { page, limit, direction: admin ? 'all' : direction, status }, signal, admin),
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
    queryKey: [...(admin ? ['admin-groups'] : []), ...dongKeys.settlement(groupId, validSettlementId)],
    queryFn: isReady
      ? ({ signal }) => getSettlement(groupId, validSettlementId, signal, admin)
      : skipToken,
  });
}

export function useCreateSettlement(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSettlementPayload) =>
      createSettlement(groupId, payload),
    onSuccess: (created) => {
      qc.setQueryData(dongKeys.settlement(groupId, created.id), created);
      invalidateAfterSettlementChange(qc, groupId, { affectsBalances: false });
    },
  });
}

export function useConfirmSettlement(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (settlementId: number) =>
      confirmSettlement(groupId, settlementId),
    onSuccess: (updated, settlementId) => {
      qc.setQueryData(dongKeys.settlement(groupId, settlementId), updated);
      invalidateAfterSettlementChange(qc, groupId, { affectsBalances: true });
    },
  });
}

export function useRejectSettlement(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (settlementId: number) =>
      rejectSettlement(groupId, settlementId),
    onSuccess: (updated, settlementId) => {
      qc.setQueryData(dongKeys.settlement(groupId, settlementId), updated);
      invalidateAfterSettlementChange(qc, groupId, { affectsBalances: false });
    },
  });
}

export function useDeleteSettlement(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (settlementId: number) =>
      deleteSettlement(groupId, settlementId),
    onSuccess: (_, settlementId) => {
      qc.removeQueries({
        queryKey: dongKeys.settlement(groupId, settlementId),
        exact: true,
      });
      invalidateAfterSettlementChange(qc, groupId, { affectsBalances: false });
    },
  });
}

export function useMinimumSettlementGraph(groupId: string, enabled = true) {
  const admin = useGroupAdminMode();
  return useQuery({
    queryKey: [...(admin ? ['admin-groups'] : []), ...dongKeys.settlementGraph(groupId)],
    queryFn: ({ signal }) => getMinimumSettlementGraph(groupId, signal, admin),
    enabled: Boolean(groupId) && enabled,
  });
}

export function useRawExpenseGraph(groupId: string, enabled = true) {
  const admin = useGroupAdminMode();
  return useQuery({
    queryKey: [...(admin ? ['admin-groups'] : []), ...dongKeys.rawExpenseGraph(groupId)],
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

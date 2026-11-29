import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  confirmSettlement,
  createExpense,
  createSettlement,
  deleteExpense,
  deleteSettlement,
  getExpenseParticipants,
  getExpenses,
  getMinimumSettlementGraph,
  getMySettlementPlan,
  getRawExpenseGraph,
  getSettlements,
  rejectSettlement,
  type ApiExpenseScope,
  type ApiSettlementDirection,
  type ApiSettlementStatus,
  type CreateExpensePayload,
  type CreateSettlementPayload,
} from '../api/dong-api';
import { dongKeys } from '../api/query-keys';

export function useExpenseParticipants(groupId: string) {
  return useQuery({
    queryKey: dongKeys.participants(groupId),
    queryFn: ({ signal }) => getExpenseParticipants(groupId, 1, 100, signal),
    enabled: Boolean(groupId),
  });
}

export function useExpenses(
  groupId: string,
  scope: ApiExpenseScope = 'all',
  page = 1,
  limit = 20,
) {
  return useQuery({
    queryKey: dongKeys.expenses(groupId, scope, page),
    queryFn: ({ signal }) =>
      getExpenses(groupId, { page, limit, scope }, signal),
    enabled: Boolean(groupId),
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
) {
  return useQuery({
    queryKey: dongKeys.settlements(groupId, direction, status, page),
    queryFn: ({ signal }) =>
      getSettlements(groupId, { page, limit, direction, status }, signal),
    enabled: Boolean(groupId),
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
  });
}

export function useRawExpenseGraph(groupId: string) {
  return useQuery({
    queryKey: dongKeys.rawExpenseGraph(groupId),
    queryFn: ({ signal }) => getRawExpenseGraph(groupId, signal),
    enabled: Boolean(groupId),
  });
}

export function useMySettlementPlan(groupId: string) {
  return useQuery({
    queryKey: dongKeys.mySettlementPlan(groupId),
    queryFn: ({ signal }) => getMySettlementPlan(groupId, signal),
    enabled: Boolean(groupId),
  });
}

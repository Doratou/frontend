import type { QueryClient, QueryKey } from '@tanstack/react-query';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';

export const dongKeys = {
  all: ROOT_QUERY_KEYS.dong,
  group: ROOT_QUERY_KEYS.dongGroup,
  overview: (groupId: string) =>
    [...dongKeys.group(groupId), 'overview'] as const,
  participants: (groupId: string) =>
    [...dongKeys.group(groupId), 'participants'] as const,
  activeRecipients: (groupId: string) =>
    [...dongKeys.group(groupId), 'active-recipients'] as const,
  expenses: (groupId: string, scope?: string, page?: number, limit?: number) =>
    [...dongKeys.group(groupId), 'expenses', { scope, page, limit }] as const,
  expense: (groupId: string, expenseId: number) =>
    [...dongKeys.group(groupId), 'expense', expenseId] as const,
  settlements: (
    groupId: string,
    direction?: string,
    status?: string,
    page?: number,
    limit?: number,
  ) =>
    [
      ...dongKeys.group(groupId),
      'settlements',
      { direction, status, page, limit },
    ] as const,
  settlement: (groupId: string, settlementId: number) =>
    [...dongKeys.group(groupId), 'settlement', settlementId] as const,
  settlementGraph: (groupId: string) =>
    [...dongKeys.group(groupId), 'settlement-graph'] as const,
  rawExpenseGraph: (groupId: string) =>
    [...dongKeys.group(groupId), 'raw-expense-graph'] as const,
  mySettlementPlan: (groupId: string) =>
    [...dongKeys.group(groupId), 'my-settlement-plan'] as const,
};

export function dongAdminKey(key: QueryKey, admin: boolean) {
  return admin ? ['admin-groups', ...key] : key;
}

export function invalidateDongQuery(client: QueryClient, key: QueryKey) {
  void client.invalidateQueries({ queryKey: key });
  void client.invalidateQueries({ queryKey: dongAdminKey(key, true) });
}

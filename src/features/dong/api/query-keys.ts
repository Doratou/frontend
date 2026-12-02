export const dongKeys = {
  all: ['dong'] as const,
  group: (groupId: string) => [...dongKeys.all, groupId] as const,
  overview: (groupId: string) =>
    [...dongKeys.group(groupId), 'overview'] as const,
  participants: (groupId: string) =>
    [...dongKeys.group(groupId), 'participants'] as const,
  activeRecipients: (groupId: string) =>
    [...dongKeys.group(groupId), 'active-recipients'] as const,
  expenses: (groupId: string, scope?: string, page?: number) =>
    [...dongKeys.group(groupId), 'expenses', { scope, page }] as const,
  expense: (groupId: string, expenseId: number) =>
    [...dongKeys.group(groupId), 'expense', expenseId] as const,
  settlements: (
    groupId: string,
    direction?: string,
    status?: string,
    page?: number,
  ) =>
    [
      ...dongKeys.group(groupId),
      'settlements',
      { direction, status, page },
    ] as const,
  settlement: (groupId: string, settlementId: number) =>
    [...dongKeys.group(groupId), 'settlement', settlementId] as const,
  settlementGraph: (groupId: string) =>
    [...dongKeys.group(groupId), 'settlement-graph'] as const,
  rawExpenseGraph: (groupId: string) =>
    [...dongKeys.group(groupId), 'raw-expense-graph'] as const,
  mySettlementPlan: (groupId: string) =>
    [...dongKeys.group(groupId), 'my-settlement-plan'] as const,
  sharesOwedByMe: (groupId: string, page?: number) =>
    [...dongKeys.group(groupId), 'shares-owed-by-me', { page }] as const,
  sharesOwedToMe: (groupId: string, page?: number) =>
    [...dongKeys.group(groupId), 'shares-owed-to-me', { page }] as const,
};

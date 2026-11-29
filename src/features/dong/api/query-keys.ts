export const dongKeys = {
  all: ['dong'] as const,
  group: (groupId: string) => [...dongKeys.all, groupId] as const,
  participants: (groupId: string) =>
    [...dongKeys.group(groupId), 'participants'] as const,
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
  settlementGraph: (groupId: string) =>
    [...dongKeys.group(groupId), 'settlement-graph'] as const,
  rawExpenseGraph: (groupId: string) =>
    [...dongKeys.group(groupId), 'raw-expense-graph'] as const,
  mySettlementPlan: (groupId: string) =>
    [...dongKeys.group(groupId), 'my-settlement-plan'] as const,
};

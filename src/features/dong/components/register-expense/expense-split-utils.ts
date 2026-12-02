import type { SplitMethod } from '../../types';

export const SPLIT_METHOD_OPTIONS: { id: SplitMethod; label: string }[] = [
  { id: 'equal', label: 'مساوی' },
  { id: 'percentage', label: 'درصدی' },
  { id: 'amount', label: 'مبلغ' },
  { id: 'weight', label: 'وزنی' },
];

export interface PendingFile {
  file: File;
  name: string;
  size: string;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function buildEqualPercentages(ids: string[]): Record<string, number> {
  if (ids.length === 0) return {};
  const base = Math.floor(10000 / ids.length);
  const remainder = 10000 - base * ids.length;
  const next: Record<string, number> = {};
  ids.forEach((id, index) => {
    next[id] = (base + (index < remainder ? 1 : 0)) / 100;
  });
  return next;
}

export function buildExpenseSharesPayload(params: {
  selectedMemberIds: string[];
  splitMethod: SplitMethod;
  percentages: Record<string, number>;
  weights: Record<string, number>;
  customAmounts: Record<string, number>;
}) {
  const {
    selectedMemberIds,
    splitMethod,
    percentages,
    weights,
    customAmounts,
  } = params;
  return selectedMemberIds.map((id) => {
    const member_id = Number(id);
    if (splitMethod === 'equal') return { member_id };
    if (splitMethod === 'percentage') {
      return { member_id, value: percentages[id] || 0 };
    }
    if (splitMethod === 'weight') {
      return { member_id, value: weights[id] ?? 1 };
    }
    return { member_id, value: customAmounts[id] || 0 };
  });
}

export function calculateMemberShare(params: {
  memberId: string;
  splitMethod: SplitMethod;
  numTotal: number;
  selectedCount: number;
  totalWeight: number;
  percentages: Record<string, number>;
  weights: Record<string, number>;
  customAmounts: Record<string, number>;
}): number {
  const {
    memberId,
    splitMethod,
    numTotal,
    selectedCount,
    totalWeight,
    percentages,
    weights,
    customAmounts,
  } = params;

  if (splitMethod === 'percentage') {
    return Math.round((numTotal * (percentages[memberId] || 0)) / 100);
  }
  if (splitMethod === 'equal') {
    return Math.round(numTotal / (selectedCount || 1));
  }
  if (splitMethod === 'weight') {
    if (totalWeight <= 0) return 0;
    return Math.round((numTotal * (weights[memberId] ?? 1)) / totalWeight);
  }
  return customAmounts[memberId] || 0;
}

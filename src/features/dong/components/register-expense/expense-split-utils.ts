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

export function calculateExpenseSplit(params: {
  selectedMemberIds: readonly string[];
  splitMethod: SplitMethod;
  numTotal: number;
  percentages: Record<string, number>;
  weights: Record<string, number>;
  customAmounts: Record<string, number>;
}) {
  const {
    selectedMemberIds,
    splitMethod,
    numTotal,
    percentages,
    weights,
    customAmounts,
  } = params;
  const amounts = new Map<string, number>();
  if (
    !Number.isSafeInteger(numTotal) ||
    numTotal <= 0 ||
    !selectedMemberIds.length
  ) {
    return { amounts, totalAllocated: 0, isComplete: false };
  }

  if (splitMethod === 'amount') {
    let totalAllocated = 0;
    let valid = true;
    for (const id of selectedMemberIds) {
      const amount = customAmounts[id] ?? 0;
      if (!Number.isSafeInteger(amount) || amount < 0) {
        valid = false;
        continue;
      }
      amounts.set(id, amount);
      totalAllocated += amount;
    }
    return {
      amounts,
      totalAllocated,
      isComplete: valid && totalAllocated === numTotal,
    };
  }

  const units = selectedMemberIds.map((id) => ({
    id,
    value:
      splitMethod === 'percentage'
        ? Math.round((percentages[id] ?? 0) * 100)
        : splitMethod === 'weight'
          ? (weights[id] ?? 1)
          : 1,
  }));
  if (units.some(({ value }) => !Number.isSafeInteger(value) || value < 0)) {
    return { amounts, totalAllocated: 0, isComplete: false };
  }
  const totalUnits = units.reduce((sum, { value }) => sum + BigInt(value), 0n);
  const denominator = splitMethod === 'percentage' ? 10000n : totalUnits;
  if (denominator === 0n)
    return { amounts, totalAllocated: 0, isComplete: false };

  const total = BigInt(numTotal);
  const target = (total * totalUnits + denominator / 2n) / denominator;
  const remainders = units.map(({ id, value }) => {
    const numerator = total * BigInt(value);
    const amount = numerator / denominator;
    amounts.set(id, Number(amount));
    return { id, amount, remainder: numerator % denominator };
  });
  const allocated = remainders.reduce((sum, share) => sum + share.amount, 0n);
  // Equal remainders follow the selected member order.
  remainders.sort((a, b) => Number(b.remainder - a.remainder));
  for (const share of remainders.slice(0, Number(target - allocated))) {
    amounts.set(share.id, Number(share.amount + 1n));
  }
  return {
    amounts,
    totalAllocated: Number(target),
    isComplete: totalUnits === denominator,
  };
}

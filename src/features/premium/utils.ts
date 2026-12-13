import { BYTES_PER_MIB } from './config';
import type { DongShareState, PremiumPaymentsSummary } from './types';

export function bytesToMib(bytes: number): number {
  if (!Number.isFinite(bytes) || bytes <= 0) return 0;
  return Math.round(bytes / BYTES_PER_MIB);
}

export function clampPercent(used: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((used / total) * 100)));
}

export function generateIdempotencyKey(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return `prem-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function resolveDongShareState(
  summary: PremiumPaymentsSummary,
): DongShareState {
  const hasExpenses = summary.expenseIds.length > 0;
  if (summary.shareableCount > 0) {
    return hasExpenses ? 'outdated' : 'notAdded';
  }
  if (hasExpenses) {
    return 'synced';
  }
  return 'unavailable';
}

import type { ApiSettlementDirectionCounts } from '../../api/dong-api';
import type { Receipt } from '../../types';

export type ReceiptTabFilter =
  'all' | 'approved' | 'rejected' | 'pending' | 'canceled';

export const RECEIPTS_PAGE_SIZE = 5;

const STATUS_PRIORITY: Record<Receipt['status'], number> = {
  pending: 0,
  approved: 1,
  rejected: 2,
};

export function sortPendingFirst(items: Receipt[]): Receipt[] {
  return [...items].sort(
    (a, b) => STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status],
  );
}

export function computeReceiptCounts(
  receipts: Receipt[],
  serverCounts?: ApiSettlementDirectionCounts,
): Record<ReceiptTabFilter, number> {
  if (serverCounts) {
    const all =
      serverCounts.pending +
      serverCounts.confirmed +
      serverCounts.rejected +
      serverCounts.canceled;
    return {
      all,
      pending: serverCounts.pending,
      approved: serverCounts.confirmed,
      rejected: serverCounts.rejected,
      canceled: serverCounts.canceled,
    };
  }
  return {
    all: receipts.length,
    pending: receipts.filter((r) => r.status === 'pending').length,
    approved: receipts.filter((r) => r.status === 'approved').length,
    rejected: receipts.filter(
      (r) => r.status === 'rejected' && r.rawStatus !== 'CANCELED',
    ).length,
    canceled: receipts.filter((r) => r.rawStatus === 'CANCELED').length,
  };
}

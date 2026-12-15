import type { ApiSettlementDirectionCounts } from '../../api/dong-api';
import { RECEIPTS_PAGE_SIZE } from '../../constants';
import type { Receipt, ReceiptTabFilter } from '../../types';

export { RECEIPTS_PAGE_SIZE, type ReceiptTabFilter };

const STATUS_PRIORITY: Record<Receipt['status'], number> = {
  pending: 0,
  approved: 1,
  rejected: 2,
  canceled: 3,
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
    rejected: receipts.filter((r) => r.status === 'rejected').length,
    canceled: receipts.filter((r) => r.status === 'canceled').length,
  };
}

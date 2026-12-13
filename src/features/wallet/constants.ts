import type { SegmentedOption } from '@/components/custom/segmented-switch';
import type { WalletApiTransactionType } from './api/contracts';
import type { WalletTransactionFilter } from './types';

export const CUSTOM_TOKEN_DEFAULT = 20;
export const CUSTOM_TOKEN_PRESETS = [10, 20, 50, 100] as const;

export const TRANSACTION_FILTER_OPTIONS: readonly SegmentedOption<WalletTransactionFilter>[] =
  [
    { id: 'all', label: 'همه' },
    { id: 'purchase', label: 'خرید' },
    { id: 'usage', label: 'مصرف' },
    { id: 'gift', label: 'هدیه' },
  ];

export const TRANSACTIONS_PAGE_SIZE = 10;

export function mapFilterToApiType(
  filter: WalletTransactionFilter,
): WalletApiTransactionType | undefined {
  switch (filter) {
    case 'purchase':
      return 'PURCHASE';
    case 'usage':
      return 'SPEND';
    case 'gift':
      return 'REWARD';
    default:
      return undefined;
  }
}

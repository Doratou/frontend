import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import type { WalletApiTransactionType } from './contracts';

export const walletKeys = {
  all: ROOT_QUERY_KEYS.wallet,
  summary: () => [...walletKeys.all, 'summary'] as const,
  offers: () => [...walletKeys.all, 'offers'] as const,
  transactions: () => [...walletKeys.all, 'transactions'] as const,
  transactionsList: (type?: WalletApiTransactionType) =>
    [...walletKeys.transactions(), { type: type ?? 'ALL' }] as const,
};

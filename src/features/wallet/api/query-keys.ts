import type { WalletApiTransactionType } from './contracts';

export const walletKeys = {
  all: ['wallet'] as const,
  summary: () => [...walletKeys.all, 'summary'] as const,
  offers: () => [...walletKeys.all, 'offers'] as const,
  transactions: () => [...walletKeys.all, 'transactions'] as const,
  transactionsList: (type?: WalletApiTransactionType) =>
    [...walletKeys.transactions(), { type: type ?? 'ALL' }] as const,
};

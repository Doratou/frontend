import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import type { PremiumQuoteRequest } from '../types';

export const premiumKeys = {
  all: ROOT_QUERY_KEYS.premium,
  group: (groupId: string) => ROOT_QUERY_KEYS.premiumGroup(groupId),
  plan: (groupId: string) => [...premiumKeys.group(groupId), 'plan'] as const,
  payments: (groupId: string) =>
    [...premiumKeys.group(groupId), 'payments'] as const,
  quotesPrefix: (groupId: string) =>
    [...premiumKeys.group(groupId), 'quote'] as const,
  quote: (groupId: string, request: PremiumQuoteRequest | null) =>
    [
      ...premiumKeys.quotesPrefix(groupId),
      request?.member_limit ?? null,
      request?.extra_days ?? 0,
      request?.extra_storage_mib ?? 0,
      request?.extra_hamyar_uses ?? 0,
    ] as const,
};

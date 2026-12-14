import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { premiumKeys } from '../api/query-keys';
import { quoteGroupPremium } from '../api/quote-premium';
import type { PremiumQuoteRequest } from '../types';

export function usePremiumQuote(
  groupId: string,
  request: PremiumQuoteRequest | null,
  enabled = true,
) {
  return useQuery({
    queryKey: premiumKeys.quote(groupId, request),
    queryFn: ({ signal }) => quoteGroupPremium(groupId, request!, signal),
    enabled: Boolean(groupId) && Boolean(request) && enabled,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    gcTime: 2 * 60_000,
    retry: false,
  });
}

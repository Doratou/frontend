import { useQuery } from '@tanstack/react-query';
import { getGroupPremiumPayments } from '../api/get-premium-payments';
import { premiumKeys } from '../api/query-keys';
import { PAYMENTS_PAGE_SIZE } from '../config';

export function usePremiumPayments(groupId: string, enabled = true) {
  return useQuery({
    queryKey: premiumKeys.payments(groupId),
    queryFn: ({ signal }) =>
      getGroupPremiumPayments(
        groupId,
        { page: 1, limit: PAYMENTS_PAGE_SIZE },
        signal,
      ),
    enabled: Boolean(groupId) && enabled,
    staleTime: 30_000,
  });
}

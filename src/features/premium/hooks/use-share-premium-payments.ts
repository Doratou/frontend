import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import { premiumKeys } from '../api/query-keys';
import { shareGroupPremiumPayments } from '../api/share-premium-payments';

export function useSharePremiumPayments(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => shareGroupPremiumPayments(groupId),
    onSuccess: (updated) => {
      queryClient.setQueryData(premiumKeys.payments(groupId), updated);
      void queryClient.invalidateQueries({
        queryKey: premiumKeys.payments(groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: ROOT_QUERY_KEYS.dongGroup(groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: ROOT_QUERY_KEYS.dongOverview(groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: ROOT_QUERY_KEYS.dongSettlements(groupId),
      });
    },
  });
}

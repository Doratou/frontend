import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import { isStaleQuoteError } from '../api/premium-error';
import { purchaseGroupPremium } from '../api/purchase-premium';
import { premiumKeys } from '../api/query-keys';
import { generateIdempotencyKey } from '../utils';

export function usePurchasePremium(groupId: string) {
  const queryClient = useQueryClient();
  const keyByQuoteIdRef = useRef<Map<string, string>>(new Map());

  return useMutation({
    mutationFn: async (quoteId: string) => {
      let idempotencyKey = keyByQuoteIdRef.current.get(quoteId);
      if (!idempotencyKey) {
        idempotencyKey = generateIdempotencyKey();
        keyByQuoteIdRef.current.set(quoteId, idempotencyKey);
      }
      return purchaseGroupPremium(groupId, quoteId, idempotencyKey);
    },
    onSuccess: (result, quoteId) => {
      keyByQuoteIdRef.current.delete(quoteId);
      queryClient.setQueryData(premiumKeys.plan(groupId), result.plan);
      void queryClient.invalidateQueries({
        queryKey: premiumKeys.plan(groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: premiumKeys.payments(groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: ROOT_QUERY_KEYS.groupSettings(groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: ROOT_QUERY_KEYS.groups,
      });
      void queryClient.invalidateQueries({
        queryKey: ROOT_QUERY_KEYS.assistantGroup(groupId),
      });
    },
    onError: (error, quoteId) => {
      if (isStaleQuoteError(error)) {
        keyByQuoteIdRef.current.delete(quoteId);
        void queryClient.invalidateQueries({
          queryKey: premiumKeys.quotesPrefix(groupId),
        });
      }
    },
  });
}

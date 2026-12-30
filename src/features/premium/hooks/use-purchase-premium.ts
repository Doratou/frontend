import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createIdempotencyKey } from '@/lib/api/idempotency';
import {
  financialMutationPolicy,
  runFinancialMutation,
} from '@/lib/api/financial-mutation';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import { useAuthStore } from '@/stores/auth-store';
import { isStaleQuoteError } from '../api/premium-error';
import { purchaseGroupPremium } from '../api/purchase-premium';
import { premiumKeys } from '../api/query-keys';

export function usePurchasePremium(groupId: string) {
  const queryClient = useQueryClient();
  const keyByQuoteIdRef = useRef<Map<string, string>>(new Map());

  return useMutation({
    ...financialMutationPolicy,
    mutationFn: (quoteId: string) =>
      runFinancialMutation(() => {
        let idempotencyKey = keyByQuoteIdRef.current.get(quoteId);
        if (!idempotencyKey) {
          idempotencyKey = createIdempotencyKey('prem');
          keyByQuoteIdRef.current.set(quoteId, idempotencyKey);
        }
        return purchaseGroupPremium(groupId, quoteId, idempotencyKey);
      }),
    onSuccess: (result, quoteId) => {
      keyByQuoteIdRef.current.delete(quoteId);
      const currentUser = useAuthStore.getState().user;
      if (currentUser) {
        useAuthStore.getState().setUser({
          ...currentUser,
          wallet: result.walletTransaction.balanceAfter,
        });
      }
      queryClient.setQueryData(premiumKeys.plan(groupId), result.plan);
      void queryClient.invalidateQueries({
        queryKey: premiumKeys.plan(groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: premiumKeys.payments(groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: premiumKeys.quotesPrefix(groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: ROOT_QUERY_KEYS.wallet,
      });
      void queryClient.invalidateQueries({
        queryKey: ROOT_QUERY_KEYS.profile,
      });
      void queryClient.invalidateQueries({
        queryKey: ROOT_QUERY_KEYS.groupSettings(groupId),
      });
      void queryClient.invalidateQueries({
        queryKey: ROOT_QUERY_KEYS.groupLists,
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

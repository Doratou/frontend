import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import { telegramKeys } from '../api/query-keys';
import {
  createTelegramLinkToken,
  getTelegramStatus,
  unlinkTelegramAccount,
} from '../api/telegram-api';
import type { TelegramStatus } from '../types';

export function useTelegramStatusQuery(options?: {
  enabled?: boolean;
  refetchInterval?: number | false;
}) {
  return useQuery({
    queryKey: telegramKeys.status(),
    queryFn: ({ signal }) => getTelegramStatus(signal),
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval,
    staleTime: 30_000,
  });
}

export function useCreateTelegramLinkTokenMutation() {
  return useMutation({
    mutationFn: () => createTelegramLinkToken(),
  });
}

export function useUnlinkTelegramMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => unlinkTelegramAccount(),
    onSuccess: () => {
      queryClient.setQueryData<TelegramStatus>(
        telegramKeys.status(),
        (prev) => ({
          linked: false,
          telegramUserId: null,
          telegramChatId: null,
          botUsername: prev?.botUsername ?? null,
        }),
      );
      void queryClient.invalidateQueries({ queryKey: ROOT_QUERY_KEYS.profile });
      void queryClient.invalidateQueries({ queryKey: ROOT_QUERY_KEYS.wallet });
    },
  });
}

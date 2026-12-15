import {
  useMutation,
  useQueryClient,
  type QueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import { acceptFriendRequest } from '@/features/friends/api/accept-friend-request';
import { cancelFriendRequest } from '@/features/friends/api/cancel-friend-request';
import { FriendshipError } from '@/features/friends/api/friendship-error';
import { friendKeys } from '@/features/friends/api/query-keys';
import { rejectFriendRequest } from '@/features/friends/api/reject-friend-request';
import { removeFriend } from '@/features/friends/api/remove-friend';
import { sendFriendRequest } from '@/features/friends/api/send-friend-request';
import { getApiErrorMessage } from '@/lib/api/error';

const STALE_RESOURCE_CODES = new Set([
  'FRIENDSHIP_NOT_FOUND',
  'FRIENDSHIP_INVALID_STATUS',
]);

const STALE_SEND_CODES = new Set([
  'FRIEND_REQUEST_ALREADY_EXISTS',
  'ALREADY_FRIENDS',
  'FRIENDSHIP_ALREADY_EXISTS',
]);

// Coalesces delayed invalidations per query key so rapid back-to-back actions
// trigger a single refetch after the last animation finishes instead of N storms.
const pendingRefreshTimers = new Map<string, number>();

function invalidateKeys(queryClient: QueryClient, keys: readonly QueryKey[]) {
  for (const queryKey of keys) {
    void queryClient.invalidateQueries({ queryKey });
  }
}

function scheduleKeyRefresh(
  queryClient: QueryClient,
  keys: readonly QueryKey[],
  delayMs = 0,
) {
  for (const queryKey of keys) {
    const cacheKey = JSON.stringify(queryKey);
    const existingTimer = pendingRefreshTimers.get(cacheKey);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
      pendingRefreshTimers.delete(cacheKey);
    }

    if (delayMs > 0) {
      const timerId = window.setTimeout(() => {
        pendingRefreshTimers.delete(cacheKey);
        void queryClient.invalidateQueries({ queryKey });
      }, delayMs);
      pendingRefreshTimers.set(cacheKey, timerId);
    } else {
      void queryClient.invalidateQueries({ queryKey });
    }
  }
}

function refreshIfStaleError(
  queryClient: QueryClient,
  error: unknown,
  keys: readonly QueryKey[],
) {
  if (
    error instanceof FriendshipError &&
    STALE_RESOURCE_CODES.has(error.code)
  ) {
    scheduleKeyRefresh(queryClient, keys, 0);
  }
}

interface RequestMutationOptions {
  refreshDelayMs?: number;
}

/** Sends a request to the user found by friend code; the variable is `data.id`. */
export function useSendFriendRequest() {
  const queryClient = useQueryClient();
  const affectedKeys = [friendKeys.requests('outgoing')];

  return useMutation({
    mutationFn: (receiverUserId: string) => sendFriendRequest(receiverUserId),
    onSuccess: () => {
      toast.success('درخواست دوستی ارسال شد');
      invalidateKeys(queryClient, affectedKeys);
    },
    onError: (error) => {
      toast.error('ارسال درخواست انجام نشد', {
        description: getApiErrorMessage(error),
      });
      if (
        error instanceof FriendshipError &&
        (STALE_RESOURCE_CODES.has(error.code) ||
          STALE_SEND_CODES.has(error.code))
      ) {
        scheduleKeyRefresh(
          queryClient,
          [
            friendKeys.list(),
            friendKeys.requests('incoming'),
            friendKeys.requests('outgoing'),
          ],
          0,
        );
      }
    },
  });
}

interface RequestActionConfig {
  mutationFn: (requestId: string) => Promise<unknown>;
  successMessage: string;
  errorTitle: string;
  affectedKeys: readonly QueryKey[];
  refreshDelayMs?: number;
}

function useRequestActionMutation({
  mutationFn,
  successMessage,
  errorTitle,
  affectedKeys,
  refreshDelayMs,
}: RequestActionConfig) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      toast.success(successMessage);
      scheduleKeyRefresh(queryClient, affectedKeys, refreshDelayMs);
    },
    onError: (error) => {
      toast.error(errorTitle, {
        description: getApiErrorMessage(error),
      });
      refreshIfStaleError(queryClient, error, affectedKeys);
    },
  });
}

export function useAcceptFriendRequest(options?: RequestMutationOptions) {
  return useRequestActionMutation({
    mutationFn: (requestId) => acceptFriendRequest(requestId),
    successMessage: 'درخواست دوستی پذیرفته شد',
    errorTitle: 'پذیرفتن درخواست انجام نشد',
    affectedKeys: [friendKeys.list(), friendKeys.requests('incoming')],
    refreshDelayMs: options?.refreshDelayMs,
  });
}

export function useRejectFriendRequest(options?: RequestMutationOptions) {
  return useRequestActionMutation({
    mutationFn: (requestId) => rejectFriendRequest(requestId),
    successMessage: 'درخواست دوستی رد شد',
    errorTitle: 'رد درخواست انجام نشد',
    affectedKeys: [friendKeys.requests('incoming')],
    refreshDelayMs: options?.refreshDelayMs,
  });
}

export function useCancelFriendRequest(options?: RequestMutationOptions) {
  return useRequestActionMutation({
    mutationFn: (requestId) => cancelFriendRequest(requestId),
    successMessage: 'درخواست دوستی لغو شد',
    errorTitle: 'لغو درخواست انجام نشد',
    affectedKeys: [friendKeys.requests('outgoing')],
    refreshDelayMs: options?.refreshDelayMs,
  });
}

export function useRemoveFriend() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (friendshipId: string) => removeFriend(friendshipId),
    onSuccess: (_data, friendshipId) => {
      toast.success('دوست حذف شد');
      queryClient.removeQueries({
        queryKey: friendKeys.mutualGroups(friendshipId),
      });
      invalidateKeys(queryClient, [friendKeys.list()]);
    },
    onError: (error) => {
      toast.error('حذف دوست انجام نشد', {
        description: getApiErrorMessage(error),
      });
      refreshIfStaleError(queryClient, error, [friendKeys.list()]);
    },
  });
}

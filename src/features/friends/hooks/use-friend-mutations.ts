import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import { acceptFriendRequest } from '@/features/friends/api/accept-friend-request';
import { cancelFriendRequest } from '@/features/friends/api/cancel-friend-request';
import { friendKeys } from '@/features/friends/api/query-keys';
import { rejectFriendRequest } from '@/features/friends/api/reject-friend-request';
import { removeFriend } from '@/features/friends/api/remove-friend';
import { sendFriendRequest } from '@/features/friends/api/send-friend-request';
import { getApiErrorMessage } from '@/lib/api/error';

// Every write refreshes all friend data: lists and counts depend on each other.
function useRefreshFriends() {
  const queryClient = useQueryClient();
  return () => {
    // Not returned on purpose: dialogs should close without waiting for refetches.
    void queryClient.invalidateQueries({ queryKey: friendKeys.all });
  };
}

/** Sends a request to the user found by friend code; the variable is `data.id`. */
export function useSendFriendRequest() {
  const refresh = useRefreshFriends();
  return useMutation({
    mutationFn: (receiverUserId: string) => sendFriendRequest(receiverUserId),
    onSuccess: () => {
      toast.success('درخواست دوستی ارسال شد');
      refresh();
    },
    onError: (error) =>
      toast.error('ارسال درخواست انجام نشد', {
        description: getApiErrorMessage(error),
      }),
  });
}

export function useAcceptFriendRequest() {
  const refresh = useRefreshFriends();
  return useMutation({
    mutationFn: (requestId: string) => acceptFriendRequest(requestId),
    onSuccess: () => {
      toast.success('درخواست دوستی پذیرفته شد');
      refresh();
    },
    onError: (error) =>
      toast.error('پذیرفتن درخواست انجام نشد', {
        description: getApiErrorMessage(error),
      }),
  });
}

export function useRejectFriendRequest() {
  const refresh = useRefreshFriends();
  return useMutation({
    mutationFn: (requestId: string) => rejectFriendRequest(requestId),
    onSuccess: () => {
      toast.success('درخواست دوستی رد شد');
      refresh();
    },
    onError: (error) =>
      toast.error('رد درخواست انجام نشد', {
        description: getApiErrorMessage(error),
      }),
  });
}

export function useCancelFriendRequest() {
  const refresh = useRefreshFriends();
  return useMutation({
    mutationFn: (requestId: string) => cancelFriendRequest(requestId),
    onSuccess: () => {
      toast.success('درخواست دوستی لغو شد');
      refresh();
    },
    onError: (error) =>
      toast.error('لغو درخواست انجام نشد', {
        description: getApiErrorMessage(error),
      }),
  });
}

export function useRemoveFriend() {
  const refresh = useRefreshFriends();
  return useMutation({
    mutationFn: (friendshipId: string) => removeFriend(friendshipId),
    onSuccess: () => {
      toast.success('دوست حذف شد');
      refresh();
    },
    onError: (error) =>
      toast.error('حذف دوست انجام نشد', {
        description: getApiErrorMessage(error),
      }),
  });
}

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import { closePoll } from '@/features/poll/api/close-poll';
import { deletePoll } from '@/features/poll/api/delete-poll';
import { pollKeys } from '@/features/poll/api/query-keys';
import { getApiErrorMessage } from '@/lib/api/error';

function usePollActionMutation(
  groupId: string,
  action: (input: { groupId: string; pollId: string }) => Promise<void>,
  messages: { success: string; errorTitle: string },
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (pollId: string) => action({ groupId, pollId }),
    onSuccess: () => {
      toast.success(messages.success);
      void queryClient.invalidateQueries({
        queryKey: pollKeys.group(groupId),
      });
    },
    onError: (error) =>
      toast.error(messages.errorTitle, {
        description: getApiErrorMessage(error),
      }),
  });
}

/** Ends a poll (owner only). The poll becomes read-only for everyone. */
export function useClosePoll(groupId: string) {
  return usePollActionMutation(groupId, closePoll, {
    success: 'نظرسنجی پایان یافت',
    errorTitle: 'پایان نظرسنجی انجام نشد',
  });
}

/** Deletes a poll with all its votes (owner only). */
export function useDeletePoll(groupId: string) {
  return usePollActionMutation(groupId, deletePoll, {
    success: 'نظرسنجی حذف شد',
    errorTitle: 'حذف نظرسنجی انجام نشد',
  });
}

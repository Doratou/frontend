import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import { closePoll } from '@/features/poll/api/close-poll';
import { deletePoll } from '@/features/poll/api/delete-poll';
import { pollKeys } from '@/features/poll/api/query-keys';
import type { Poll } from '@/features/poll/types';
import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { getApiErrorMessage } from '@/lib/api/error';
import {
  flushPollRefreshIfSettled,
  markPollDirtyIfStale,
  markPollListDirty,
} from './poll-refresh';

/** Ends a poll (owner only). The poll becomes read-only for everyone. */
export function useClosePoll(groupId: string) {
  const queryClient = useQueryClient();
  const admin = useGroupAdminMode();
  const listKey = admin ? ['admin-groups', 'polls', groupId] as const : pollKeys.list(groupId);

  return useMutation({
    mutationKey: pollKeys.group(groupId),
    mutationFn: (pollId: string) => closePoll({ groupId, pollId, admin }),
    onSuccess: (_data, pollId) => {
      toast.success('نظرسنجی پایان یافت');
      const current = queryClient.getQueryData<Poll[]>(listKey);
      if (current) {
        const closedAt = new Date().toISOString();
        queryClient.setQueryData<Poll[]>(listKey, (polls) =>
          polls?.map((poll) =>
            poll.id === pollId
              ? {
                  ...poll,
                  status: 'closed',
                  closedAt: poll.closedAt ?? closedAt,
                }
              : poll,
          ),
        );
      }
      // Refresh only the list (for authoritative closed_at), never voters.
      if (admin) void queryClient.invalidateQueries({ queryKey: listKey });
      else markPollListDirty(groupId);
    },
    onError: (error, pollId) => {
      toast.error('پایان نظرسنجی انجام نشد', {
        description: getApiErrorMessage(error),
      });
      if (!admin) markPollDirtyIfStale(groupId, error, pollId);
    },
    onSettled: () => {
      if (!admin) return flushPollRefreshIfSettled(queryClient, groupId);
    },
  });
}

/** Deletes a poll with all its votes (owner only) without refetching deleted voters. */
export function useDeletePoll(groupId: string) {
  const queryClient = useQueryClient();
  const admin = useGroupAdminMode();
  const listKey = admin ? ['admin-groups', 'polls', groupId] as const : pollKeys.list(groupId);

  return useMutation({
    mutationKey: pollKeys.group(groupId),
    mutationFn: (pollId: string) => deletePoll({ groupId, pollId, admin }),
    onSuccess: (_data, pollId) => {
      toast.success('نظرسنجی حذف شد');
      queryClient.removeQueries({ queryKey: pollKeys.voters(groupId, pollId) });
      const current = queryClient.getQueryData<Poll[]>(listKey);
      if (current) {
        queryClient.setQueryData<Poll[]>(listKey, (polls) =>
          polls?.filter((poll) => poll.id !== pollId),
        );
      } else {
        if (admin) void queryClient.invalidateQueries({ queryKey: listKey });
      else markPollListDirty(groupId);
      }
    },
    onError: (error, pollId) => {
      toast.error('حذف نظرسنجی انجام نشد', {
        description: getApiErrorMessage(error),
      });
      if (!admin) markPollDirtyIfStale(groupId, error, pollId);
    },
    onSettled: () => {
      if (!admin) return flushPollRefreshIfSettled(queryClient, groupId);
    },
  });
}

import { vibrate } from '@/lib/device-feedback';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import { pollKeys } from '@/features/poll/api/query-keys';
import { retractVote, votePoll } from '@/features/poll/api/vote-poll';
import type { Poll } from '@/features/poll/types';
import { withVote } from '@/features/poll/utils';
import { getApiErrorMessage } from '@/lib/api/error';
import {
  flushPollRefreshIfSettled,
  markPollDirtyIfStale,
  markPollVoteDirty,
} from './poll-refresh';

/**
 * Saves the current user's whole selection for a poll: `optionIds` replaces any
 * earlier choice and an empty list withdraws every vote. The cache is updated
 * optimistically so the UI reacts instantly; it rolls back on error and syncs
 * only the affected poll list/voters once in-flight mutations settle.
 */
export function useVotePoll(groupId: string) {
  const queryClient = useQueryClient();
  const queryKey = pollKeys.list(groupId);

  return useMutation({
    mutationKey: pollKeys.group(groupId),
    mutationFn: ({
      pollId,
      optionIds,
    }: {
      pollId: string;
      optionIds: string[];
    }) =>
      optionIds.length === 0
        ? retractVote({ groupId, pollId })
        : votePoll({ groupId, pollId, optionIds }),
    onMutate: async ({ pollId, optionIds }) => {
      // Stop in-flight refetches so they cannot overwrite the optimistic state.
      await queryClient.cancelQueries({ queryKey });
      const prevPoll = queryClient
        .getQueryData<Poll[]>(queryKey)
        ?.find((poll) => poll.id === pollId);
      queryClient.setQueryData<Poll[]>(queryKey, (polls) =>
        polls?.map((poll) =>
          poll.id === pollId ? withVote(poll, optionIds) : poll,
        ),
      );
      return { prevPoll };
    },
    onSuccess: (_data, variables) => {
      vibrate();
      markPollVoteDirty(groupId, variables.pollId);
    },
    onError: (error, variables, context) => {
      if (context?.prevPoll) {
        const previousPoll = context.prevPoll;
        queryClient.setQueryData<Poll[]>(queryKey, (polls) =>
          polls?.map((poll) =>
            poll.id === variables.pollId ? previousPoll : poll,
          ),
        );
      }
      toast.error('ثبت رأی انجام نشد', {
        description: getApiErrorMessage(error),
      });
      markPollDirtyIfStale(groupId, error, variables.pollId);
    },
    onSettled: () => {
      flushPollRefreshIfSettled(queryClient, groupId);
    },
  });
}

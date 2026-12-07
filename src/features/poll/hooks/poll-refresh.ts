import type { QueryClient } from '@tanstack/react-query';
import { PollError } from '@/features/poll/api/poll-error';
import { pollKeys } from '@/features/poll/api/query-keys';

const STALE_POLL_CODES = new Set([
  'POLL_NOT_FOUND',
  'POLL_CLOSED',
  'POLL_OPTION_NOT_FOUND',
  'POLL_VOTE_NOT_FOUND',
]);

// Tracks polls in each group whose voters cache needs refreshing once all
// concurrent poll mutations for that group settle.
const dirtyPollLists = new Set<string>();
const dirtyVoterIds = new Map<string, Set<string>>();

export function markPollListDirty(groupId: string) {
  dirtyPollLists.add(groupId);
}

export function markPollVoteDirty(groupId: string, pollId: string) {
  dirtyPollLists.add(groupId);
  let ids = dirtyVoterIds.get(groupId);
  if (!ids) {
    ids = new Set();
    dirtyVoterIds.set(groupId, ids);
  }
  ids.add(pollId);
}

export function markPollDirtyIfStale(
  groupId: string,
  error: unknown,
  pollId?: string,
) {
  if (error instanceof PollError && STALE_POLL_CODES.has(error.code)) {
    dirtyPollLists.add(groupId);
    if (pollId) {
      markPollVoteDirty(groupId, pollId);
    }
  }
}

export function flushPollRefreshIfSettled(
  queryClient: QueryClient,
  groupId: string,
) {
  const inFlight = queryClient.isMutating({
    mutationKey: pollKeys.group(groupId),
  });
  if (inFlight > 1) return;

  if (dirtyPollLists.delete(groupId)) {
    void queryClient.invalidateQueries({ queryKey: pollKeys.list(groupId) });
  }

  const voterIds = dirtyVoterIds.get(groupId);
  if (voterIds) {
    dirtyVoterIds.delete(groupId);
    for (const pollId of voterIds) {
      void queryClient.invalidateQueries({
        queryKey: pollKeys.voters(groupId, pollId),
      });
    }
  }
}

import { useQuery } from '@tanstack/react-query';
import { pollVotersQueryOptions } from '@/features/poll/api/get-poll-voters';

export function usePollVoters(groupId: string, pollId: string) {
  return useQuery(pollVotersQueryOptions(groupId, pollId));
}

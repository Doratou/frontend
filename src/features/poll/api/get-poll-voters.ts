import { queryOptions } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { fetchAllPages } from '@/lib/api/pagination';
import { groupVotersByOption, voterPageSchema } from './contracts';
import { pollPath, pollRequest, unwrap } from './poll-http';
import { pollKeys } from './query-keys';
import type { PollOptionVoters } from '@/features/poll/types';

/** Voters of a PUBLIC poll, grouped by option. Private polls answer with POLL_PRIVATE. */
export async function getPollVoters(
  groupId: string,
  pollId: string,
  signal?: AbortSignal,
  admin = false,
): Promise<PollOptionVoters[]> {
  const items = await fetchAllPages(async (page, limit) => {
    const response = await pollRequest(() =>
      apiClient.get<unknown>(`${admin ? '/admin' : ''}${pollPath(groupId, pollId)}/voters`, {
        params: { page, limit },
        signal,
      }),
    );
    const result = voterPageSchema.parse(unwrap(response.data));
    return { items: result.items, total: result.pagination.total };
  });
  return groupVotersByOption(items);
}

export const pollVotersQueryOptions = (groupId: string, pollId: string, admin = false) =>
  queryOptions({
    queryKey: admin ? ['admin-groups', 'polls', groupId, pollId, 'voters'] : pollKeys.voters(groupId, pollId),
    queryFn: ({ signal }) => getPollVoters(groupId, pollId, signal, admin),
  });

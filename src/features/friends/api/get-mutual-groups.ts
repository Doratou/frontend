import { skipToken, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { fetchAllPages } from '@/lib/api/pagination';
import { mutualGroupPageSchema } from './contracts';
import { friendshipRequest, mutualGroupsPath, unwrap } from './friendship-http';
import { friendKeys } from './query-keys';
import type { MutualGroup } from '@/features/friends/types';

export async function getMutualGroups(
  friendshipId: string,
  signal?: AbortSignal,
): Promise<MutualGroup[]> {
  return fetchAllPages(async (page, limit) => {
    const response = await friendshipRequest(() =>
      apiClient.get<unknown>(mutualGroupsPath(friendshipId), {
        params: { page, limit },
        signal,
      }),
    );
    const result = mutualGroupPageSchema.parse(unwrap(response.data));
    return { items: result.items, total: result.pagination.total };
  });
}

/** Pass null while no friend is selected; nothing is fetched until an id is set. */
export function useMutualGroups(friendshipId: string | null) {
  return useQuery({
    queryKey: friendKeys.mutualGroups(friendshipId ?? ''),
    queryFn:
      friendshipId === null
        ? skipToken
        : ({ signal }) => getMutualGroups(friendshipId, signal),
  });
}

import { queryOptions, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { fetchAllPages } from '@/lib/api/pagination';
import { friendPageSchema } from './contracts';
import { friendshipRequest, friendshipsPath, unwrap } from './friendship-http';
import { friendKeys } from './query-keys';
import type { Friend } from '@/features/friends/types';

export async function getFriends(signal?: AbortSignal): Promise<Friend[]> {
  return fetchAllPages(async (page, limit) => {
    const response = await friendshipRequest(() =>
      apiClient.get<unknown>(friendshipsPath(), {
        params: { page, limit },
        signal,
      }),
    );
    const result = friendPageSchema.parse(unwrap(response.data));
    return { items: result.items, total: result.pagination.total };
  });
}

export const friendsQueryOptions = () =>
  queryOptions({
    queryKey: friendKeys.list(),
    queryFn: ({ signal }) => getFriends(signal),
  });

export function useFriends() {
  return useQuery(friendsQueryOptions());
}

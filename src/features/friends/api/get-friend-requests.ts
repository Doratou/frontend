import { queryOptions, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { fetchAllPages } from '@/lib/api/pagination';
import { friendRequestPageSchema } from './contracts';
import {
  friendRequestsPath,
  friendshipRequest,
  unwrap,
} from './friendship-http';
import { friendKeys } from './query-keys';
import type {
  FriendRequest,
  FriendRequestDirection,
} from '@/features/friends/types';

/** Pending requests only; incoming ones are received, outgoing ones are sent. */
export async function getFriendRequests(
  direction: FriendRequestDirection,
  signal?: AbortSignal,
): Promise<FriendRequest[]> {
  const pageSchema = friendRequestPageSchema(direction);
  return fetchAllPages(async (page, limit) => {
    const response = await friendshipRequest(() =>
      apiClient.get<unknown>(friendRequestsPath(), {
        params: { direction, page, limit },
        signal,
      }),
    );
    const result = pageSchema.parse(unwrap(response.data));
    return { items: result.items, total: result.pagination.total };
  });
}

export const friendRequestsQueryOptions = (direction: FriendRequestDirection) =>
  queryOptions({
    queryKey: friendKeys.requests(direction),
    queryFn: ({ signal }) => getFriendRequests(direction, signal),
  });

export function useFriendRequests(direction: FriendRequestDirection) {
  return useQuery(friendRequestsQueryOptions(direction));
}

import { queryOptions } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { userSummarySchema } from './contracts';
import {
  friendCodeLookupPath,
  friendshipRequest,
  unwrap,
} from './friendship-http';
import { friendKeys } from './query-keys';
import type { FriendUser } from '@/features/friends/types';

/** Previews the owner of a full, normalized friend code. It sends nothing. */
export async function findUserByFriendCode(
  friendCode: string,
  signal?: AbortSignal,
): Promise<FriendUser> {
  const response = await friendshipRequest(() =>
    apiClient.get<unknown>(friendCodeLookupPath(friendCode), { signal }),
  );
  return userSummarySchema.parse(unwrap(response.data));
}

export const findUserByFriendCodeQueryOptions = (friendCode: string) =>
  queryOptions({
    queryKey: friendKeys.lookup(friendCode),
    queryFn: ({ signal }) => findUserByFriendCode(friendCode, signal),
    // A failed lookup (unknown code) is a normal answer, not worth retrying.
    retry: false,
    // The response is not cacheable (Cache-Control: no-store).
    staleTime: 0,
    gcTime: 60_000,
  });

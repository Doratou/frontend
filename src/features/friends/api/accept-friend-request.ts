import { apiClient } from '@/lib/api/client';
import { respondedFriendRequestSchema } from './contracts';
import {
  friendRequestPath,
  friendshipRequest,
  unwrap,
} from './friendship-http';

/** Recipient only. The request becomes an accepted friendship. */
export async function acceptFriendRequest(
  requestId: string,
  signal?: AbortSignal,
) {
  const response = await friendshipRequest(() =>
    apiClient.patch<unknown>(
      `${friendRequestPath(requestId)}/accept`,
      undefined,
      { signal },
    ),
  );
  return respondedFriendRequestSchema.parse(unwrap(response.data));
}

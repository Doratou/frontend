import { apiClient } from '@/lib/api/client';
import { respondedFriendRequestSchema } from './contracts';
import {
  friendRequestPath,
  friendshipRequest,
  unwrap,
} from './friendship-http';

/** Recipient only. The sender must wait for the cooldown before resending. */
export async function rejectFriendRequest(
  requestId: string,
  signal?: AbortSignal,
) {
  const response = await friendshipRequest(() =>
    apiClient.patch<unknown>(
      `${friendRequestPath(requestId)}/reject`,
      undefined,
      { signal },
    ),
  );
  return respondedFriendRequestSchema.parse(unwrap(response.data));
}

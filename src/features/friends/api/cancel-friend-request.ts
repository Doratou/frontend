import { apiClient } from '@/lib/api/client';
import {
  friendRequestPath,
  friendshipRequest,
  unwrap,
} from './friendship-http';

/** Sender only. Cancels a pending outgoing request. */
export async function cancelFriendRequest(
  requestId: string,
  signal?: AbortSignal,
): Promise<void> {
  const response = await friendshipRequest(() =>
    apiClient.delete<unknown>(friendRequestPath(requestId), { signal }),
  );
  // Only checks the success envelope; the body holds just a message.
  unwrap(response.data);
}

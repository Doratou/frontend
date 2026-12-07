import { apiClient } from '@/lib/api/client';
import { sentFriendRequestSchema } from './contracts';
import {
  friendRequestsPath,
  friendshipRequest,
  unwrap,
} from './friendship-http';
import type { SentFriendRequest } from '@/features/friends/types';

/** `receiverUserId` is the id returned by the lookup, never the friend code. */
export async function sendFriendRequest(
  receiverUserId: string,
  signal?: AbortSignal,
): Promise<SentFriendRequest> {
  const response = await friendshipRequest(() =>
    apiClient.post<unknown>(
      friendRequestsPath(),
      // The backend requires a JSON number, not a quoted string.
      { receiver_user_id: Number(receiverUserId) },
      { signal },
    ),
  );
  return sentFriendRequestSchema.parse(unwrap(response.data));
}

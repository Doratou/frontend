import { apiClient } from '@/lib/api/client';
import { friendshipPath, friendshipRequest, unwrap } from './friendship-http';

/** Either participant can remove an accepted friendship. */
export async function removeFriend(
  friendshipId: string,
  signal?: AbortSignal,
): Promise<void> {
  const response = await friendshipRequest(() =>
    apiClient.delete<unknown>(friendshipPath(friendshipId), { signal }),
  );
  // Only checks the success envelope; the body holds just a message.
  unwrap(response.data);
}

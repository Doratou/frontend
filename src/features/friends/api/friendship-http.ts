import { toFriendshipError } from './friendship-error';

// Paths are relative to VITE_API_BASE_URL, which already includes the /api/v1 prefix.
export const friendshipsPath = () => '/friendships';

export const friendshipPath = (friendshipId: string) =>
  `${friendshipsPath()}/${encodeURIComponent(friendshipId)}`;

export const mutualGroupsPath = (friendshipId: string) =>
  `${friendshipPath(friendshipId)}/mutual-groups`;

export const friendRequestsPath = () => `${friendshipsPath()}/requests`;

export const friendRequestPath = (requestId: string) =>
  `${friendRequestsPath()}/${encodeURIComponent(requestId)}`;

export const friendCodeLookupPath = (friendCode: string) =>
  `/users/by-friend-code/${encodeURIComponent(friendCode)}`;

export { unwrapEnvelope as unwrap } from '@/lib/api/envelope';

/** Runs a request and converts known backend error codes to FriendshipError. */
export async function friendshipRequest<T>(send: () => Promise<T>): Promise<T> {
  try {
    return await send();
  } catch (error) {
    throw toFriendshipError(error);
  }
}

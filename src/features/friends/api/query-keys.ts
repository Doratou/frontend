import type { FriendRequestDirection } from '@/features/friends/types';

export const friendKeys = {
  all: ['friends'] as const,
  // Invalidate `all` after any friendship write: lists depend on each other.
  list: () => [...friendKeys.all, 'list'] as const,
  requests: (direction: FriendRequestDirection) =>
    [...friendKeys.all, 'requests', direction] as const,
  lookup: (friendCode: string) =>
    [...friendKeys.all, 'lookup', friendCode] as const,
  mutualGroups: (friendshipId: string) =>
    [...friendKeys.all, 'mutual-groups', friendshipId] as const,
};

// eslint-disable-next-line import-x/no-restricted-paths -- reads signed-in user id from auth store
import { useAuthStore } from '@/features/auth/stores/auth-store';
import { useGroupId } from '@/hooks/use-group-id';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';

/**
 * The signed-in user's membership id in the current group, or null while it is
 * unknown (loading, failed, or the user is not an active member, e.g. a site admin).
 * Polls store the creator as a membership id, not a user id.
 */
export function useMyMemberId(): string | null {
  const userId = useAuthStore((state) => state.user?.id);
  const { byUserId } = useGroupMembersCache(useGroupId());
  if (userId === undefined) return null;
  return byUserId.get(userId)?.memberId ?? null;
}

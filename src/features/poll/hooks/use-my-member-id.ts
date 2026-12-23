import { useGroupId } from '@/hooks/use-group-id';
import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { useAuthStore } from '@/stores/auth-store';

/**
 * The signed-in user's membership id in the current group, or null while it is
 * unknown (loading, failed, or the user is not an active member, e.g. a site admin).
 * Polls store the creator as a membership id, not a user id.
 */
export function useMyMemberId(): string | null {
  const admin = useGroupAdminMode();
  const userId = useAuthStore((state) => state.user?.id);
  const { byUserId } = useGroupMembersCache(useGroupId());
  if (admin || userId === undefined) return null;
  return byUserId.get(userId)?.memberId ?? null;
}

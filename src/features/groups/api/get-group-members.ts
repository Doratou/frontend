import { queryOptions, useQuery } from '@tanstack/react-query';
import {
  GROUP_MEMBERS_STALE_MS,
  getSharedGroupMembers,
  type SharedGroupMember,
} from '@/lib/api/group-members';
import { toGroupError } from './group-error';
import { groupKeys } from './query-keys';

export type GroupMember = SharedGroupMember;

/** Active members of a group; shares the unified group members cache key. */
export async function getGroupMembers(
  groupId: string,
  signal?: AbortSignal,
): Promise<GroupMember[]> {
  try {
    return await getSharedGroupMembers(groupId, signal);
  } catch (error) {
    throw toGroupError(error);
  }
}

export const groupMembersQueryOptions = (groupId: string) =>
  queryOptions({
    queryKey: groupKeys.members(groupId),
    queryFn: ({ signal }) => getGroupMembers(groupId, signal),
    enabled: Boolean(groupId),
    staleTime: GROUP_MEMBERS_STALE_MS,
  });

export function useGroupMembers(groupId: string) {
  return useQuery(groupMembersQueryOptions(groupId));
}

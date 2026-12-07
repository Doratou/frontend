import { sharedGroupMembersKey } from '@/lib/api/group-members';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';

const all = ROOT_QUERY_KEYS.groups;

export const groupKeys = {
  all,
  lists: () => [...all, 'list'] as const,
  list: (params: Record<string, unknown>) => [...all, 'list', params] as const,
  detail: (groupId: string) => [...all, 'detail', groupId] as const,
  invitations: () => [...all, 'invitations'] as const,
  members: (groupId: string) => sharedGroupMembersKey(groupId),
  settings: (groupId: string) =>
    [...all, 'detail', groupId, 'settings'] as const,
  inviteLinks: (groupId: string) =>
    [...all, 'detail', groupId, 'invite-links'] as const,
  coverAttachment: (groupId: string) =>
    [...all, 'detail', groupId, 'cover-attachment'] as const,
  coverBlob: (attachmentId: string) =>
    [...all, 'cover-blob', attachmentId] as const,
  friends: () => [...ROOT_QUERY_KEYS.friends, 'list'] as const,
};

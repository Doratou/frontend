import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';
import { sanitizeExternalUrl } from '@/utils/url';

// Group membership rarely changes mid-session; WebSocket and group mutations
// explicitly invalidate this key when members join, leave, or update avatars.
export const GROUP_MEMBERS_STALE_MS = 5 * 60_000;

export const sharedGroupMembersKey = (groupId: string) =>
  ['groups', 'detail', groupId, 'members'] as const;

const sharedGroupMemberDtoSchema = z.object({
  member_id: z.number().int().positive(),
  user_id: z.number().int().positive(),
  name: z.string(),
  role: z.string(),
  joined_at: z.iso.datetime({ offset: true }).optional(),
  avatar_attachment_id: z.number().int().positive().nullable().optional(),
  avatar_url: z.string().nullable().optional(),
});

export interface SharedGroupMember {
  memberId: string;
  userId: string;
  memberIdNum: number;
  userIdNum: number;
  name: string;
  role: string;
  joinedAt?: string;
  avatarAttachmentId?: string;
  avatarAttachmentIdNum: number | null;
  avatarSrc?: string;
  avatarUrl?: string;
  fallbackAvatarUrl?: string;
}

function mapSharedGroupMember(
  member: z.infer<typeof sharedGroupMemberDtoSchema>,
): SharedGroupMember {
  const avatarAttachmentIdNum = member.avatar_attachment_id ?? null;
  const avatarUrl = sanitizeExternalUrl(member.avatar_url);
  const fallbackAvatarUrl =
    avatarAttachmentIdNum != null
      ? getAttachmentDownloadUrl(avatarAttachmentIdNum)
      : undefined;

  return {
    memberId: String(member.member_id),
    userId: String(member.user_id),
    memberIdNum: member.member_id,
    userIdNum: member.user_id,
    name: member.name,
    role: member.role,
    joinedAt: member.joined_at,
    avatarAttachmentId:
      avatarAttachmentIdNum != null ? String(avatarAttachmentIdNum) : undefined,
    avatarAttachmentIdNum,
    avatarSrc: avatarUrl,
    avatarUrl,
    fallbackAvatarUrl,
  };
}

/** Fetches active members for a group from GET /groups/:groupId/members once. */
export async function getSharedGroupMembers(
  groupId: string,
  signal?: AbortSignal,
): Promise<SharedGroupMember[]> {
  const response = await apiClient.get<unknown>(
    `/groups/${encodeURIComponent(groupId)}/members`,
    { signal },
  );
  return unwrapEnvelope(response.data, z.array(sharedGroupMemberDtoSchema)).map(
    mapSharedGroupMember,
  );
}

export const sharedGroupMembersQueryOptions = (groupId: string) =>
  queryOptions({
    queryKey: sharedGroupMembersKey(groupId),
    queryFn: ({ signal }) => getSharedGroupMembers(groupId, signal),
    enabled: Boolean(groupId),
    staleTime: GROUP_MEMBERS_STALE_MS,
  });

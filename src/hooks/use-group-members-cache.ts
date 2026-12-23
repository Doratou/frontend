import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import {
  sharedGroupMembersQueryOptions,
  type SharedGroupMember,
} from '@/lib/api/group-members';
import {
  isAvatarUrlFailed,
  resolveLightweightAvatarUrl,
} from '@/lib/avatar-cache';
import { useAuthStore } from '@/stores/auth-store';
import { sanitizeExternalUrl } from '@/utils/url';
import { useBatchAttachmentUrlsQuery } from './use-batch-attachment-urls';
import { useGroupAdminMode } from './use-group-admin-mode';

const EMPTY_MEMBERS: SharedGroupMember[] = [];

export interface UseGroupMembersCacheOptions {
  /** Only the top-level group layout warms 96x96 avatar thumbnails once on entry. */
  prewarmAvatars?: boolean;
}

/**
 * Single shared source of truth for a group's active members and resolved
 * avatar URLs across Dashboard, Dong, Poll, Lottery, and Checklist.
 */
export function useGroupMembersCache(
  groupId: string,
  { prewarmAvatars = false }: UseGroupMembersCacheOptions = {},
) {
  const admin = useGroupAdminMode();
  const membersQuery = useQuery(sharedGroupMembersQueryOptions(groupId, admin));
  const rawMembers = membersQuery.data ?? EMPTY_MEMBERS;
  const authUserId = useAuthStore((state) => state.user?.id);
  const authAvatarAttachmentId = useAuthStore((state) =>
    state.user?.avatarAttachmentId != null
      ? String(state.user.avatarAttachmentId)
      : undefined,
  );

  const enrichedRawMembers = useMemo<SharedGroupMember[]>(() => {
    if (rawMembers.length === 0 || !authUserId || !authAvatarAttachmentId) {
      return rawMembers;
    }
    let changed = false;
    const next = rawMembers.map((member) => {
      if (member.userId !== authUserId || member.avatarAttachmentId) {
        return member;
      }
      changed = true;
      return {
        ...member,
        avatarAttachmentId: authAvatarAttachmentId,
        fallbackAvatarUrl:
          member.fallbackAvatarUrl ??
          getAttachmentDownloadUrl(authAvatarAttachmentId),
      };
    });
    return changed ? next : rawMembers;
  }, [authAvatarAttachmentId, authUserId, rawMembers]);

  const missingAvatarAttachmentIds = useMemo(() => {
    const ids: number[] = [];
    for (const member of enrichedRawMembers) {
      if (!member.avatarUrl && member.avatarAttachmentId) {
        const parsedId = Number(member.avatarAttachmentId);
        if (Number.isInteger(parsedId) && parsedId > 0) ids.push(parsedId);
      }
    }
    return ids;
  }, [enrichedRawMembers]);

  const { data: batchAvatarUrls, isPending: isAvatarBatchPending } =
    useBatchAttachmentUrlsQuery(missingAvatarAttachmentIds);

  const members = useMemo<SharedGroupMember[]>(() => {
    if (enrichedRawMembers.length === 0) return EMPTY_MEMBERS;
    if (!batchAvatarUrls?.size && !isAvatarBatchPending)
      return enrichedRawMembers;

    return enrichedRawMembers.map((member) => {
      if (member.avatarUrl || !member.avatarAttachmentId) {
        return member;
      }
      const parsedId = Number(member.avatarAttachmentId);
      if (!Number.isInteger(parsedId) || parsedId <= 0) return member;
      if (isAvatarBatchPending && member.fallbackAvatarUrl) {
        return { ...member, fallbackAvatarUrl: undefined };
      }
      const resolvedUrl = sanitizeExternalUrl(batchAvatarUrls?.get(parsedId));
      if (!resolvedUrl) return member;
      return {
        ...member,
        avatarUrl: resolvedUrl,
      };
    });
  }, [enrichedRawMembers, batchAvatarUrls, isAvatarBatchPending]);

  const byUserId = useMemo(
    () => new Map(members.map((m) => [m.userId, m] as const)),
    [members],
  );
  const byMemberId = useMemo(
    () => new Map(members.map((m) => [m.memberId, m] as const)),
    [members],
  );

  useEffect(() => {
    if (!prewarmAvatars || members.length === 0) return;
    const targets = members
      .slice(0, 20)
      .map((m) =>
        m.avatarUrl && !isAvatarUrlFailed(m.avatarUrl)
          ? m.avatarUrl
          : m.fallbackAvatarUrl,
      )
      .filter((url): url is string => Boolean(url));
    if (targets.length === 0) return;

    const runWarmup = () => {
      for (const targetUrl of targets) {
        void resolveLightweightAvatarUrl(targetUrl, 'low');
      }
    };

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const idleId = window.requestIdleCallback(runWarmup, { timeout: 1000 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timerId = setTimeout(runWarmup, 250);
    return () => clearTimeout(timerId);
  }, [prewarmAvatars, members]);

  return {
    members,
    byUserId,
    byMemberId,
    hasData: Boolean(membersQuery.data),
    status: membersQuery.status,
    isLoading: membersQuery.isLoading,
    isFetching: membersQuery.isFetching,
    isError: membersQuery.isError,
    error: membersQuery.error,
    refetch: membersQuery.refetch,
  };
}

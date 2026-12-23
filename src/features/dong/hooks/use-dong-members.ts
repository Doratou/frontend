import { useEffect, useMemo } from 'react';
import { useBatchAttachmentUrls } from '@/hooks/use-batch-attachment-urls';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { resolveLightweightAvatarUrl } from '@/lib/avatar-cache';
import type { ApiActiveRecipient } from '../api/dong-api';
import {
  buildMemberAvatarLookup,
  collectMissingAvatarAttachmentIds,
  mapActiveRecipientsToMembers,
  mapParticipantsToMembers,
  type DongAvatarSources,
} from '../mappers';

interface DongMemberSources {
  participantItems: DongAvatarSources['participants'];
  rawGraphNodes: DongAvatarSources['rawNodes'];
  minGraphNodes: DongAvatarSources['minNodes'];
  recentExpenseItems: DongAvatarSources['expenses'];
  expenseItems: DongAvatarSources['expenses'];
  pendingIncomingItems: DongAvatarSources['settlements'];
  incomingSettlementItems: DongAvatarSources['settlements'];
  outgoingSettlementItems: DongAvatarSources['settlements'];
  viewerMemberId: number | undefined;
}

export function useDongMembers(
  groupId: string,
  {
    participantItems,
    rawGraphNodes,
    minGraphNodes,
    recentExpenseItems,
    expenseItems,
    pendingIncomingItems,
    incomingSettlementItems,
    outgoingSettlementItems,
    viewerMemberId,
  }: DongMemberSources,
) {
  const {
    members: sharedGroupMembers,
    byMemberId: sharedMembersById,
    hasData: hasSharedGroupMembers,
    refetch: refetchSharedGroupMembers,
  } = useGroupMembersCache(groupId);

  const activeRecipientsData = useMemo<ApiActiveRecipient[] | undefined>(() => {
    if (!hasSharedGroupMembers) return undefined;
    return sharedGroupMembers.map((m) => {
      const parsedAttachmentId = m.avatarAttachmentId
        ? Number(m.avatarAttachmentId)
        : NaN;
      return {
        member_id: Number(m.memberId),
        user_id: Number(m.userId),
        name: m.name,
        role: m.role.toUpperCase() === 'OWNER' ? 'OWNER' : 'MEMBER',
        joined_at: m.joinedAt ?? '',
        avatar_attachment_id:
          Number.isInteger(parsedAttachmentId) && parsedAttachmentId > 0
            ? parsedAttachmentId
            : null,
        avatar_url: m.avatarUrl ?? null,
      };
    });
  }, [hasSharedGroupMembers, sharedGroupMembers]);

  const avatarSources = useMemo<DongAvatarSources>(
    () => ({
      participants: participantItems,
      activeRecipients: activeRecipientsData,
      rawNodes: rawGraphNodes,
      minNodes: minGraphNodes,
      expenses: [...(recentExpenseItems ?? []), ...(expenseItems ?? [])],
      settlements: [
        ...(pendingIncomingItems ?? []),
        ...(incomingSettlementItems ?? []),
        ...(outgoingSettlementItems ?? []),
      ],
    }),
    [
      participantItems,
      activeRecipientsData,
      rawGraphNodes,
      minGraphNodes,
      recentExpenseItems,
      expenseItems,
      pendingIncomingItems,
      incomingSettlementItems,
      outgoingSettlementItems,
    ],
  );

  const missingAvatarAttachmentIds = useMemo(
    () => collectMissingAvatarAttachmentIds(avatarSources),
    [avatarSources],
  );
  const batchAvatarUrls = useBatchAttachmentUrls(missingAvatarAttachmentIds);
  const avatarLookup = useMemo(
    () => buildMemberAvatarLookup(avatarSources, batchAvatarUrls),
    [avatarSources, batchAvatarUrls],
  );

  const members = useMemo(
    () =>
      mapParticipantsToMembers(
        participantItems ?? [],
        minGraphNodes ?? [],
        viewerMemberId,
        avatarLookup,
      ),
    [participantItems, minGraphNodes, viewerMemberId, avatarLookup],
  );

  const activeRecipientMembers = useMemo(
    () =>
      activeRecipientsData
        ? mapActiveRecipientsToMembers(
            activeRecipientsData,
            participantItems ?? [],
            minGraphNodes ?? [],
            viewerMemberId,
            avatarLookup,
          )
        : members.filter((m) => !m.isFormerMember),
    [
      activeRecipientsData,
      participantItems,
      minGraphNodes,
      members,
      viewerMemberId,
      avatarLookup,
    ],
  );

  const membersById = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members],
  );

  // Active members are already warmed by GroupLayout; only warm former-member
  // avatars that only appear in Dong expense participants.
  useEffect(() => {
    const targets = members
      .filter((m) => !sharedMembersById.has(m.id))
      .slice(0, 12)
      .map((m) => m.avatarUrl ?? m.fallbackAvatarUrl)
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

    const timerId = setTimeout(runWarmup, 350);
    return () => clearTimeout(timerId);
  }, [members, sharedMembersById]);

  return {
    members,
    activeRecipientMembers,
    membersById,
    avatarLookup,
    refetchSharedGroupMembers,
  };
}

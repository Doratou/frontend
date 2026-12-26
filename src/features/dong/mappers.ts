import type { SharedGroupMember } from '@/lib/api/group-members';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import { formatPersianClock } from '@/lib/persian-date';
import { formatDate } from '@/utils/date';
import { sanitizeExternalUrl } from '@/utils/url';
import type {
  ApiActiveRecipient,
  ApiExpense,
  ApiGraphNode,
  ApiMinimumSettlementGraph,
  ApiMySettlementPlan,
  ApiParticipant,
  ApiRawExpenseGraph,
  ApiSettlement,
  ApiSettlementStatus,
  ApiSplitType,
} from './api/dong-api';
import type {
  DongMember,
  Expense,
  GraphLink,
  GraphNode,
  Receipt,
  ReceiptStatus,
  SettlementSuggestion,
  SplitMethod,
} from './types';

export function mapSplitTypeFromApi(splitType: ApiSplitType): SplitMethod {
  switch (splitType) {
    case 'EQUAL':
      return 'equal';
    case 'EXACT':
      return 'amount';
    case 'PERCENTAGE':
      return 'percentage';
    case 'WEIGHTED':
      return 'weight';
  }
}

export function mapSplitMethodToApi(method: SplitMethod): ApiSplitType {
  switch (method) {
    case 'equal':
      return 'EQUAL';
    case 'amount':
      return 'EXACT';
    case 'percentage':
      return 'PERCENTAGE';
    case 'weight':
      return 'WEIGHTED';
  }
}

export function mapSettlementStatus(
  status: ApiSettlementStatus,
): ReceiptStatus {
  switch (status) {
    case 'SUCCESS':
      return 'approved';
    case 'REJECT':
      return 'rejected';
    case 'CANCELED':
      return 'canceled';
    case 'PENDING':
    default:
      return 'pending';
  }
}

export interface ResolvedMemberAvatar {
  avatarUrl?: string;
  fallbackAvatarUrl?: string;
}

export type MemberAvatarLookup = ReadonlyMap<number, ResolvedMemberAvatar>;

export interface DongAvatarSources {
  participants?: readonly ApiParticipant[];
  activeRecipients?: readonly ApiActiveRecipient[];
  rawNodes?: readonly ApiGraphNode[];
  minNodes?: readonly ApiGraphNode[];
  myPlan?: ApiMySettlementPlan;
  expenses?: readonly ApiExpense[];
  settlements?: readonly ApiSettlement[];
}

function collectAvatarEvidence(sources: DongAvatarSources) {
  const directUrls = new Map<number, string>();
  const attachmentIds = new Map<number, number>();

  const recordUrl = (memberId: number, rawUrl?: string | null) => {
    if (directUrls.has(memberId)) return;
    const safe = sanitizeExternalUrl(rawUrl);
    if (safe) directUrls.set(memberId, safe);
  };

  const recordAttachment = (memberId: number, attachmentId?: number | null) => {
    if (
      attachmentId != null &&
      attachmentId > 0 &&
      !attachmentIds.has(memberId)
    ) {
      attachmentIds.set(memberId, attachmentId);
    }
  };

  for (const p of sources.participants ?? []) {
    recordUrl(p.member_id, p.avatar_url);
    recordAttachment(p.member_id, p.avatar_attachment_id);
  }
  for (const r of sources.activeRecipients ?? []) {
    recordUrl(r.member_id, r.avatar_url);
    recordAttachment(r.member_id, r.avatar_attachment_id);
  }
  for (const node of sources.rawNodes ?? []) {
    recordUrl(node.member_id, node.avatar_url);
  }
  for (const node of sources.minNodes ?? []) {
    recordUrl(node.member_id, node.avatar_url);
  }
  if (sources.myPlan) {
    for (const item of [
      ...sources.myPlan.outgoing,
      ...sources.myPlan.incoming,
    ]) {
      recordUrl(item.counterparty.member_id, item.counterparty.avatar_url);
    }
  }
  for (const expense of sources.expenses ?? []) {
    if (expense.paid_by_member) {
      recordUrl(
        expense.paid_by_member.member_id,
        expense.paid_by_member.avatar_url,
      );
      recordAttachment(
        expense.paid_by_member.member_id,
        expense.paid_by_member.avatar_attachment_id,
      );
    }
    for (const share of expense.shares) {
      if (share.member) {
        recordUrl(share.member.member_id, share.member.avatar_url);
        recordAttachment(
          share.member.member_id,
          share.member.avatar_attachment_id,
        );
      }
    }
  }
  for (const settlement of sources.settlements ?? []) {
    recordUrl(
      settlement.from_member.member_id,
      settlement.from_member.avatar_url,
    );
    recordUrl(settlement.to_member.member_id, settlement.to_member.avatar_url);
  }

  return { directUrls, attachmentIds };
}

/**
 * Returns sorted unique avatar attachment IDs for members whose `avatar_url`
 * was omitted or null across all currently loaded Dong responses.
 */
export function collectMissingAvatarAttachmentIds(
  sources: DongAvatarSources,
): number[] {
  const { directUrls, attachmentIds } = collectAvatarEvidence(sources);
  const missing = new Set<number>();

  for (const [memberId, attachmentId] of attachmentIds) {
    if (!directUrls.has(memberId)) {
      missing.add(attachmentId);
    }
  }

  return Array.from(missing).sort((a, b) => a - b);
}

/**
 * Combines direct API `avatar_url`s, batch-resolved attachment URLs, and
 * authenticated `/attachments/:id/download` fallbacks keyed by `member_id`.
 */
export function buildMemberAvatarLookup(
  sources: DongAvatarSources,
  batchUrls?: ReadonlyMap<number, string>,
): MemberAvatarLookup {
  const { directUrls, attachmentIds } = collectAvatarEvidence(sources);
  const memberIds = new Set<number>([
    ...directUrls.keys(),
    ...attachmentIds.keys(),
  ]);
  const lookup = new Map<number, ResolvedMemberAvatar>();

  for (const memberId of memberIds) {
    const attachmentId = attachmentIds.get(memberId);
    const batchUrl =
      attachmentId != null
        ? sanitizeExternalUrl(batchUrls?.get(attachmentId))
        : undefined;
    const avatarUrl = directUrls.get(memberId) ?? batchUrl;
    const fallbackAvatarUrl =
      attachmentId != null ? getAttachmentDownloadUrl(attachmentId) : undefined;

    if (avatarUrl || fallbackAvatarUrl) {
      lookup.set(memberId, { avatarUrl, fallbackAvatarUrl });
    }
  }

  return lookup;
}

function resolveMemberAvatar(
  memberId: number,
  directUrl: string | null | undefined,
  attachmentId: number | null | undefined,
  avatarLookup?: MemberAvatarLookup,
): ResolvedMemberAvatar {
  const fromLookup = avatarLookup?.get(memberId);
  const avatarUrl = sanitizeExternalUrl(directUrl) ?? fromLookup?.avatarUrl;
  const fallbackAvatarUrl =
    fromLookup?.fallbackAvatarUrl ??
    (attachmentId != null && attachmentId > 0
      ? getAttachmentDownloadUrl(attachmentId)
      : undefined);

  return { avatarUrl, fallbackAvatarUrl };
}

function formatMemberDisplayName(
  name: string | undefined | null,
  memberId: number,
): string {
  return name?.trim() || `عضو ${memberId}`;
}

function mapParticipantProfile(
  p: ApiParticipant,
  balance = 0,
  viewerMemberId?: number,
  avatarLookup?: MemberAvatarLookup,
): DongMember {
  const isMe = viewerMemberId != null && p.member_id === viewerMemberId;
  const { avatarUrl, fallbackAvatarUrl } = resolveMemberAvatar(
    p.member_id,
    p.avatar_url,
    p.avatar_attachment_id,
    avatarLookup,
  );

  return {
    id: String(p.member_id),
    name: formatMemberDisplayName(p.name, p.member_id),
    avatarUrl,
    fallbackAvatarUrl,
    isCurrentUser: isMe,
    isFormerMember: Boolean(
      p.is_former_member || p.status === 'INACTIVE' || p.left_at,
    ),
    balance,
    cardNumber: p.card_number ?? undefined,
  };
}

export function mapParticipantsToMembers(
  participants: readonly ApiParticipant[],
  graphNodes: readonly ApiGraphNode[] = [],
  viewerMemberId?: number,
  avatarLookup?: MemberAvatarLookup,
): DongMember[] {
  const balanceMap = new Map(
    graphNodes.map((n) => [n.member_id, n.net_amount_toman ?? 0]),
  );

  return participants.map((p) =>
    mapParticipantProfile(
      p,
      balanceMap.get(p.member_id) ?? 0,
      viewerMemberId,
      avatarLookup,
    ),
  );
}

/**
 * Maps active recipients from GET /groups/:groupId/members while enriching
 * card_number and net balance when already fetched from participants/graph.
 */
export function mapActiveRecipientsToMembers(
  recipients: readonly ApiActiveRecipient[],
  participants: readonly ApiParticipant[] = [],
  graphNodes: readonly ApiGraphNode[] = [],
  viewerMemberId?: number,
  avatarLookup?: MemberAvatarLookup,
): DongMember[] {
  const participantMap = new Map(participants.map((p) => [p.member_id, p]));
  const balanceMap = new Map(
    graphNodes.map((n) => [n.member_id, n.net_amount_toman ?? 0]),
  );

  return recipients.map((r) => {
    const isMe = viewerMemberId != null && r.member_id === viewerMemberId;
    const participant = participantMap.get(r.member_id);
    const { avatarUrl, fallbackAvatarUrl } = resolveMemberAvatar(
      r.member_id,
      r.avatar_url,
      r.avatar_attachment_id ?? participant?.avatar_attachment_id,
      avatarLookup,
    );
    return {
      id: String(r.member_id),
      name: formatMemberDisplayName(r.name, r.member_id),
      avatarUrl,
      fallbackAvatarUrl,
      isCurrentUser: isMe,
      isFormerMember: false,
      balance: balanceMap.get(r.member_id) ?? 0,
      cardNumber: participant?.card_number ?? undefined,
    };
  });
}

export function mapApiExpense(
  item: ApiExpense,
  membersById: Map<string, DongMember>,
  viewerMemberId?: number,
  avatarLookup?: MemberAvatarLookup,
): Expense {
  const payerId = String(item.paid_by_member_id);
  const isPayerMe =
    viewerMemberId != null && item.paid_by_member_id === viewerMemberId;
  const fromMap = membersById.get(payerId);
  const fallbackAvatar = resolveMemberAvatar(
    item.paid_by_member_id,
    item.paid_by_member?.avatar_url,
    item.paid_by_member?.avatar_attachment_id,
    avatarLookup,
  );
  const payer: DongMember = fromMap
    ? {
        ...fromMap,
        avatarUrl: fromMap.avatarUrl ?? fallbackAvatar.avatarUrl,
        fallbackAvatarUrl:
          fromMap.fallbackAvatarUrl ?? fallbackAvatar.fallbackAvatarUrl,
      }
    : item.paid_by_member
      ? mapParticipantProfile(
          item.paid_by_member,
          0,
          viewerMemberId,
          avatarLookup,
        )
      : {
          id: payerId,
          name: formatMemberDisplayName(null, item.paid_by_member_id),
          avatarUrl: fallbackAvatar.avatarUrl,
          fallbackAvatarUrl: fallbackAvatar.fallbackAvatarUrl,
          isCurrentUser: isPayerMe,
          balance: 0,
        };

  const dateSource = item.occurred_at ?? item.created_at;
  const viewerParticipated =
    viewerMemberId != null
      ? item.paid_by_member_id === viewerMemberId ||
        item.shares.some((s) => s.member_id === viewerMemberId)
      : item.my_share_amount_toman > 0;

  return {
    id: String(item.id),
    title: item.title,
    description: item.description ?? undefined,
    amount: item.total_amount_toman,
    payerId,
    payer,
    date: formatDate(dateSource, { month: 'long', day: 'numeric' }),
    occurredAt: item.occurred_at,
    createdAt: item.created_at,
    myShare: item.my_share_amount_toman,
    attachments: item.attachments.map((a) => ({
      id: a.id,
      name: a.original_filename ?? `فایل #${a.id}`,
      mimeType: a.mime_type,
      fileSizeBytes: a.file_size_bytes,
      accessUrl: sanitizeExternalUrl(a.access_url) ?? null,
    })),
    attachmentIds: item.attachment_ids,
    splitMethod: mapSplitTypeFromApi(item.split_type),
    canEdit: item.can_edit,
    canDelete: item.can_delete,
    isFrozen: item.is_frozen,
    viewerParticipated,
    participants: item.shares.map((s) => ({
      memberId: String(s.member_id),
      share: s.share_amount_toman,
      percentage: item.split_type === 'PERCENTAGE' ? s.value : undefined,
      weight: item.split_type === 'WEIGHTED' ? s.value : undefined,
    })),
  };
}

export function mapApiSettlementToReceipt(
  item: ApiSettlement,
  viewerMemberId?: number,
  avatarLookup?: MemberAvatarLookup,
): Receipt {
  const isSenderMe =
    viewerMemberId != null && item.from_member_id === viewerMemberId;
  const isReceiverMe =
    viewerMemberId != null && item.to_member_id === viewerMemberId;
  const senderAvatar = resolveMemberAvatar(
    item.from_member.member_id,
    item.from_member.avatar_url,
    null,
    avatarLookup,
  );
  const receiverAvatar = resolveMemberAvatar(
    item.to_member.member_id,
    item.to_member.avatar_url,
    null,
    avatarLookup,
  );

  const sender: DongMember = {
    id: String(item.from_member.member_id),
    name: formatMemberDisplayName(item.from_member.name, item.from_member_id),
    avatarUrl: senderAvatar.avatarUrl,
    fallbackAvatarUrl: senderAvatar.fallbackAvatarUrl,
    isCurrentUser: isSenderMe,
    isFormerMember: item.from_member.is_former_member,
    balance: 0,
  };

  const receiver: DongMember = {
    id: String(item.to_member.member_id),
    name: formatMemberDisplayName(item.to_member.name, item.to_member_id),
    avatarUrl: receiverAvatar.avatarUrl,
    fallbackAvatarUrl: receiverAvatar.fallbackAvatarUrl,
    isCurrentUser: isReceiverMe,
    isFormerMember: item.to_member.is_former_member,
    balance: 0,
  };

  const paidAtMs = Date.parse(item.paid_at);

  return {
    id: String(item.id),
    senderId: String(item.from_member_id),
    sender,
    receiverId: String(item.to_member_id),
    receiver,
    amount: item.amount_toman,
    date: formatDate(item.paid_at, { month: 'long', day: 'numeric' }),
    paidAt: item.paid_at,
    time: Number.isFinite(paidAtMs) ? formatPersianClock(paidAtMs) : undefined,
    status: mapSettlementStatus(item.status),
    rawStatus: item.status,
    imageUrl: sanitizeExternalUrl(item.attachments[0]?.access_url),
    attachmentMimeType: item.attachments[0]?.mime_type ?? null,
    attachmentFileName: item.attachments[0]?.original_filename ?? null,
    trackingCode: String(item.id),
    note: item.note ?? undefined,
    canConfirm: item.can_confirm,
    canReject: item.can_reject,
    canDelete: item.can_delete,
    isFrozen: item.is_frozen,
    isExternal: item.is_external,
    warnings: item.warnings,
  };
}

export function mapSettlementGraphToSuggestions(
  graph: ApiMinimumSettlementGraph,
  avatarLookup?: MemberAvatarLookup,
): SettlementSuggestion[] {
  const nodeMap = new Map(graph.nodes.map((n) => [n.member_id, n]));

  return graph.edges.map((edge, idx) => {
    const fromNode = nodeMap.get(edge.from_member_id);
    const toNode = nodeMap.get(edge.to_member_id);
    const isFromMe = edge.from_member_id === graph.viewer_member_id;
    const isToMe = edge.to_member_id === graph.viewer_member_id;
    const fromAvatar = resolveMemberAvatar(
      edge.from_member_id,
      fromNode?.avatar_url,
      null,
      avatarLookup,
    );
    const toAvatar = resolveMemberAvatar(
      edge.to_member_id,
      toNode?.avatar_url,
      null,
      avatarLookup,
    );

    return {
      id: `sg-${edge.from_member_id}-${edge.to_member_id}-${idx}`,
      fromMember: {
        id: String(edge.from_member_id),
        name: formatMemberDisplayName(fromNode?.name, edge.from_member_id),
        avatarUrl: fromAvatar.avatarUrl,
        fallbackAvatarUrl: fromAvatar.fallbackAvatarUrl,
        isCurrentUser: isFromMe,
        balance: fromNode?.net_amount_toman ?? 0,
      },
      toMember: {
        id: String(edge.to_member_id),
        name: formatMemberDisplayName(toNode?.name, edge.to_member_id),
        avatarUrl: toAvatar.avatarUrl,
        fallbackAvatarUrl: toAvatar.fallbackAvatarUrl,
        isCurrentUser: isToMe,
        balance: toNode?.net_amount_toman ?? 0,
      },
      amount: edge.amount_toman,
    };
  });
}

/**
 * Merges full raw-graph nodes (which include former members) with simplified-graph
 * nodes (which carry net balances) and participant leave flags.
 */
export function mergeApiGraphNodes(
  rawNodes: ApiGraphNode[] = [],
  minNodes: ApiGraphNode[] = [],
  participants: ApiParticipant[] = [],
): ApiGraphNode[] {
  const minMap = new Map(minNodes.map((n) => [n.member_id, n]));
  const participantMap = new Map(participants.map((p) => [p.member_id, p]));
  const seen = new Set<number>();
  const merged: ApiGraphNode[] = [];

  for (const node of [...rawNodes, ...minNodes]) {
    if (seen.has(node.member_id)) continue;
    seen.add(node.member_id);
    const minNode = minMap.get(node.member_id);
    const participant = participantMap.get(node.member_id);
    merged.push({
      ...node,
      avatar_url:
        node.avatar_url ??
        minNode?.avatar_url ??
        participant?.avatar_url ??
        null,
      net_amount_toman: minNode?.net_amount_toman ?? node.net_amount_toman ?? 0,
      is_former_member: Boolean(
        node.is_former_member ||
        minNode?.is_former_member ||
        participant?.status === 'INACTIVE' ||
        participant?.left_at,
      ),
    });
  }

  return merged;
}

/** Places graph nodes in a clean circle on the 520x450 SVG canvas. */
export function layoutGraphNodes(
  nodes: ApiGraphNode[],
  viewerMemberId?: number,
  avatarLookup?: MemberAvatarLookup,
): GraphNode[] {
  const cx = 260;
  const cy = 225;
  const rx = 165;
  const ry = 145;
  const count = Math.max(nodes.length, 1);

  return nodes.map((node, index) => {
    const angle = (2 * Math.PI * index) / count - Math.PI / 2;
    const isMe = viewerMemberId != null && node.member_id === viewerMemberId;
    const { avatarUrl, fallbackAvatarUrl } = resolveMemberAvatar(
      node.member_id,
      node.avatar_url,
      null,
      avatarLookup,
    );
    return {
      id: String(node.member_id),
      name: formatMemberDisplayName(node.name, node.member_id),
      avatarUrl,
      fallbackAvatarUrl,
      x: Math.round(cx + rx * Math.cos(angle)),
      y: Math.round(cy + ry * Math.sin(angle)),
      balance: node.net_amount_toman ?? 0,
      isCurrentUser: isMe,
      isFormerMember: node.is_former_member,
    };
  });
}

export function mapRawGraphLinks(graph: ApiRawExpenseGraph): GraphLink[] {
  const expenseLinks: GraphLink[] = graph.edges.map((e) => ({
    id: `raw-share-${e.share_id}`,
    from: String(e.from_member_id),
    to: String(e.to_member_id),
    amount: e.amount_toman,
    isMyPayment: e.from_member_id === graph.viewer_member_id,
    kind: 'expense_share',
  }));

  const settlementLinks: GraphLink[] = (graph.settlement_edges ?? []).map(
    (s) => ({
      id: `raw-settlement-${s.settlement_id}`,
      from: String(s.from_member_id),
      to: String(s.to_member_id),
      amount: s.amount_toman,
      isMyPayment: s.from_member_id === graph.viewer_member_id,
      kind: 'confirmed_settlement',
    }),
  );

  return [...expenseLinks, ...settlementLinks];
}

export function mapSimplifiedGraphLinks(
  graph: ApiMinimumSettlementGraph,
): GraphLink[] {
  return graph.edges.map((e, i) => ({
    id: `min-${e.from_member_id}-${e.to_member_id}-${i}`,
    from: String(e.from_member_id),
    to: String(e.to_member_id),
    amount: e.amount_toman,
    isMyPayment: e.from_member_id === graph.viewer_member_id,
  }));
}

export function mapSharedMemberToActiveRecipient(
  m: SharedGroupMember,
): ApiActiveRecipient {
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
}

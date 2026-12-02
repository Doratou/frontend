import { formatDate } from '@/utils/date';
import { sanitizeExternalUrl } from '@/utils/url';
import type {
  ApiActiveRecipient,
  ApiExpense,
  ApiGraphNode,
  ApiMinimumSettlementGraph,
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
    case 'CANCELED':
      return 'rejected';
    case 'PENDING':
    default:
      return 'pending';
  }
}

function formatMemberDisplayName(
  name: string | undefined | null,
  memberId: number,
  isCurrentUser: boolean,
): string {
  const base = name?.trim() || `عضو ${memberId}`;
  return isCurrentUser ? `${base} (من)` : base;
}

function mapParticipantProfile(
  p: ApiParticipant,
  balance = 0,
  viewerMemberId?: number,
): DongMember {
  const isMe = viewerMemberId != null && p.member_id === viewerMemberId;
  return {
    id: String(p.member_id),
    name: formatMemberDisplayName(p.name, p.member_id, isMe),
    avatarUrl: p.avatar_url ?? undefined,
    isCurrentUser: isMe,
    isFormerMember: Boolean(
      p.is_former_member || p.status === 'INACTIVE' || p.left_at,
    ),
    balance,
    cardNumber: p.card_number ?? undefined,
  };
}

export function mapParticipantsToMembers(
  participants: ApiParticipant[],
  graphNodes: ApiGraphNode[] = [],
  viewerMemberId?: number,
): DongMember[] {
  const balanceMap = new Map(
    graphNodes.map((n) => [n.member_id, n.net_amount_toman ?? 0]),
  );

  return participants.map((p) =>
    mapParticipantProfile(p, balanceMap.get(p.member_id) ?? 0, viewerMemberId),
  );
}

/**
 * Maps active recipients from GET /groups/:groupId/members while enriching
 * card_number and net balance when already fetched from participants/graph.
 */
export function mapActiveRecipientsToMembers(
  recipients: ApiActiveRecipient[],
  participants: ApiParticipant[] = [],
  graphNodes: ApiGraphNode[] = [],
  viewerMemberId?: number,
): DongMember[] {
  const participantMap = new Map(participants.map((p) => [p.member_id, p]));
  const balanceMap = new Map(
    graphNodes.map((n) => [n.member_id, n.net_amount_toman ?? 0]),
  );

  return recipients.map((r) => {
    const isMe = viewerMemberId != null && r.member_id === viewerMemberId;
    const participant = participantMap.get(r.member_id);
    return {
      id: String(r.member_id),
      name: formatMemberDisplayName(r.name, r.member_id, isMe),
      avatarUrl: r.avatar_url ?? undefined,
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
): Expense {
  const payerId = String(item.paid_by_member_id);
  const isPayerMe =
    viewerMemberId != null && item.paid_by_member_id === viewerMemberId;
  const payer =
    membersById.get(payerId) ??
    (item.paid_by_member
      ? mapParticipantProfile(item.paid_by_member, 0, viewerMemberId)
      : {
          id: payerId,
          name: formatMemberDisplayName(
            null,
            item.paid_by_member_id,
            isPayerMe,
          ),
          isCurrentUser: isPayerMe,
          balance: 0,
        });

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
    myShare: item.my_share_amount_toman,
    attachments: item.attachments
      .map((a) => a.original_filename ?? `فایل #${a.id}`)
      .filter(Boolean),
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
): Receipt {
  const isSenderMe =
    viewerMemberId != null && item.from_member_id === viewerMemberId;
  const isReceiverMe =
    viewerMemberId != null && item.to_member_id === viewerMemberId;

  const sender: DongMember = {
    id: String(item.from_member.member_id),
    name: formatMemberDisplayName(
      item.from_member.name,
      item.from_member_id,
      isSenderMe,
    ),
    avatarUrl: item.from_member.avatar_url ?? undefined,
    isCurrentUser: isSenderMe,
    isFormerMember: item.from_member.is_former_member,
    balance: 0,
  };

  const receiver: DongMember = {
    id: String(item.to_member.member_id),
    name: formatMemberDisplayName(
      item.to_member.name,
      item.to_member_id,
      isReceiverMe,
    ),
    avatarUrl: item.to_member.avatar_url ?? undefined,
    isCurrentUser: isReceiverMe,
    isFormerMember: item.to_member.is_former_member,
    balance: 0,
  };

  return {
    id: String(item.id),
    senderId: String(item.from_member_id),
    sender,
    receiverId: String(item.to_member_id),
    receiver,
    amount: item.amount_toman,
    date: formatDate(item.paid_at, { month: 'long', day: 'numeric' }),
    status: mapSettlementStatus(item.status),
    rawStatus: item.status,
    imageUrl: sanitizeExternalUrl(item.attachments[0]?.access_url),
    trackingCode: `#${item.id}`,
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
): SettlementSuggestion[] {
  const nodeMap = new Map(graph.nodes.map((n) => [n.member_id, n]));

  return graph.edges.map((edge, idx) => {
    const fromNode = nodeMap.get(edge.from_member_id);
    const toNode = nodeMap.get(edge.to_member_id);
    const isFromMe = edge.from_member_id === graph.viewer_member_id;
    const isToMe = edge.to_member_id === graph.viewer_member_id;

    return {
      id: `sg-${edge.from_member_id}-${edge.to_member_id}-${idx}`,
      fromMember: {
        id: String(edge.from_member_id),
        name: isFromMe
          ? `${fromNode?.name ?? 'من'} (من)`
          : (fromNode?.name ?? `عضو ${edge.from_member_id}`),
        avatarUrl: fromNode?.avatar_url ?? undefined,
        isCurrentUser: isFromMe,
        balance: fromNode?.net_amount_toman ?? 0,
      },
      toMember: {
        id: String(edge.to_member_id),
        name: isToMe
          ? `${toNode?.name ?? 'من'} (من)`
          : (toNode?.name ?? `عضو ${edge.to_member_id}`),
        avatarUrl: toNode?.avatar_url ?? undefined,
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
): GraphNode[] {
  const cx = 260;
  const cy = 225;
  const rx = 165;
  const ry = 145;
  const count = Math.max(nodes.length, 1);

  return nodes.map((node, index) => {
    const angle = (2 * Math.PI * index) / count - Math.PI / 2;
    const isMe = viewerMemberId != null && node.member_id === viewerMemberId;
    return {
      id: String(node.member_id),
      name: isMe ? `${node.name} (من)` : node.name,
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

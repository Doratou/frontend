import { MarkerType, type Edge, type Node } from '@xyflow/react';
import { formatNumber } from '@/utils/format';
import type { GraphLink, GraphNode } from '../../types';

export interface MemberNodeData extends Record<string, unknown> {
  label: string;
  avatarUrl?: string;
  fallbackAvatarUrl?: string;
  balance: number;
  isCurrentUser?: boolean;
  isFormerMember?: boolean;
  isSelected?: boolean;
  isDimmed?: boolean;
}

export type DebtEdgeKind = 'expense_share' | 'confirmed_settlement';
export type EdgeLabelVisibilityMode = 'auto' | 'always' | 'hover';

export interface DebtEdgeFilter {
  from: string;
  to: string;
  kind: DebtEdgeKind;
}

export interface DebtEdgeData extends Record<string, unknown> {
  amount: number;
  txCount: number;
  kind: DebtEdgeKind;
  isMyPayment?: boolean;
  isFormerEdge?: boolean;
  isConfirmedSettlement?: boolean;
  curveOffset: number;
  labelT: number;
  baseStrokeWidth: number;
  isDense: boolean;
  labelMode: EdgeLabelVisibilityMode;
  hasFocus: boolean;
  isSelectedEdge?: boolean;
  isHighlighted?: boolean;
  isDimmed?: boolean;
}

export type MemberFlowNodeType = Node<MemberNodeData, 'member'>;
export type DebtFlowEdgeType = Edge<DebtEdgeData, 'debt'>;

export interface BaseFlowLayout {
  baseNodes: MemberFlowNodeType[];
  baseEdges: DebtFlowEdgeType[];
  isDense: boolean;
}

export const NODE_WIDTH = 136;
export const NODE_HEIGHT = 56;
export const HALF_W = NODE_WIDTH / 2;
export const HALF_H = NODE_HEIGHT / 2;

const DENSE_EDGE_THRESHOLD = 10;
const LABEL_T_CANDIDATES = [0.5, 0.35, 0.65, 0.25, 0.75, 0.42, 0.58];

interface AggregatedGraphLink {
  id: string;
  from: string;
  to: string;
  amount: number;
  txCount: number;
  isMyPayment: boolean;
  kind: DebtEdgeKind;
}

export function getEdgeFilterKey(filter: DebtEdgeFilter): string {
  return `agg-${filter.from}::${filter.to}::${filter.kind}`;
}

export function formatCompactToman(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) {
    const millions = Math.round((abs / 1_000_000) * 10) / 10;
    return `${formatNumber(millions)} میلیون`;
  }
  if (abs >= 1_000) {
    return `${formatNumber(Math.round(abs / 1_000))} هزار`;
  }
  return formatNumber(abs);
}

/**
 * Collapses parallel edges with identical (from, to, kind) into a single
 * summary edge so dense expense histories stay readable without losing totals.
 */
function aggregateGraphLinks(links: GraphLink[]): AggregatedGraphLink[] {
  const buckets = new Map<string, AggregatedGraphLink>();

  for (const link of links) {
    const kind: DebtEdgeKind = link.kind ?? 'expense_share';
    const key = `agg-${link.from}::${link.to}::${kind}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.amount += link.amount;
      existing.txCount += 1;
      existing.isMyPayment = existing.isMyPayment || Boolean(link.isMyPayment);
    } else {
      buckets.set(key, {
        id: key,
        from: link.from,
        to: link.to,
        amount: link.amount,
        txCount: 1,
        isMyPayment: Boolean(link.isMyPayment),
        kind,
      });
    }
  }

  return Array.from(buckets.values());
}

function getCardEdgeDistance(ux: number, uy: number, padding: number): number {
  const tx = (HALF_W + padding) / Math.max(Math.abs(ux), 1e-4);
  const ty = (HALF_H + padding) / Math.max(Math.abs(uy), 1e-4);
  return Math.min(tx, ty);
}

export function computeEdgeGeometry(
  centerSx: number,
  centerSy: number,
  centerTx: number,
  centerTy: number,
  curveOffset: number,
) {
  const dx = centerTx - centerSx;
  const dy = centerTy - centerSy;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const px = -uy;
  const py = ux;

  const startDist = getCardEdgeDistance(ux, uy, 4);
  const endDist = getCardEdgeDistance(-ux, -uy, 8);

  const sx = centerSx + ux * startDist + px * (curveOffset * 0.14);
  const sy = centerSy + uy * startDist + py * (curveOffset * 0.14);
  const tx = centerTx - ux * endDist + px * (curveOffset * 0.14);
  const ty = centerTy - uy * endDist + py * (curveOffset * 0.14);

  const midX = (sx + tx) / 2;
  const midY = (sy + ty) / 2;
  const cx = midX + px * curveOffset;
  const cy = midY + py * curveOffset;

  return { sx, sy, cx, cy, tx, ty };
}

export function evalBezier(
  t: number,
  sx: number,
  sy: number,
  cx: number,
  cy: number,
  tx: number,
  ty: number,
) {
  const oneMinusT = 1 - t;
  return {
    x: oneMinusT * oneMinusT * sx + 2 * oneMinusT * t * cx + t * t * tx,
    y: oneMinusT * oneMinusT * sy + 2 * oneMinusT * t * cy + t * t * ty,
  };
}

export function buildBaseFlowLayout(
  rawNodes: GraphNode[],
  links: GraphLink[],
  options?: {
    aggregateEdges?: boolean;
    labelMode?: EdgeLabelVisibilityMode;
  },
): BaseFlowLayout {
  const aggregateEdges = options?.aggregateEdges ?? true;
  const labelMode: EdgeLabelVisibilityMode = options?.labelMode ?? 'auto';
  // Sort creditors -> settled -> debtors (former members grouped together) so
  // money flows cleanly across the ellipse instead of crisscrossing randomly.
  const orderedNodes = [...rawNodes].sort(
    (a, b) =>
      Number(Boolean(a.isFormerMember)) - Number(Boolean(b.isFormerMember)) ||
      b.balance - a.balance ||
      a.name.localeCompare(b.name, 'fa'),
  );

  const count = Math.max(orderedNodes.length, 1);
  // Scale ellipse perimeter proportionally to node count so cards never collide.
  const targetPerimeter = count * (NODE_WIDTH + 44);
  const rx =
    count <= 4
      ? 235
      : Math.max(310, Math.round(targetPerimeter / (2 * Math.PI * 0.86)));
  const ry =
    count <= 4 ? 165 : Math.max(225, Math.round(rx / 1.38));
  const cx = rx + 100;
  const cy = ry + 70;

  const formerNodeIds = new Set(
    orderedNodes.filter((n) => n.isFormerMember).map((n) => n.id),
  );

  const nodeCenters = new Map<string, { x: number; y: number }>();
  const baseNodes: MemberFlowNodeType[] = orderedNodes.map((node, idx) => {
    const angle = (2 * Math.PI * idx) / count - Math.PI / 2;
    const centerX = Math.round(cx + rx * Math.cos(angle));
    const centerY = Math.round(cy + ry * Math.sin(angle));
    nodeCenters.set(node.id, { x: centerX, y: centerY });

    return {
      id: node.id,
      type: 'member',
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
      position: { x: centerX - HALF_W, y: centerY - HALF_H },
      data: {
        label: node.name,
        avatarUrl: node.avatarUrl,
        fallbackAvatarUrl: node.fallbackAvatarUrl,
        balance: node.balance,
        isCurrentUser: node.isCurrentUser,
        isFormerMember: node.isFormerMember,
        isSelected: false,
        isDimmed: false,
      },
    };
  });

  const aggregatedLinks: AggregatedGraphLink[] = aggregateEdges
    ? aggregateGraphLinks(links)
    : links.map((link) => ({
        id: link.id,
        from: link.from,
        to: link.to,
        amount: link.amount,
        txCount: 1,
        isMyPayment: Boolean(link.isMyPayment),
        kind: link.kind ?? 'expense_share',
      }));
  const isDense = aggregatedLinks.length > DENSE_EDGE_THRESHOLD;
  const maxAmount = Math.max(1, ...aggregatedLinks.map((l) => l.amount));

  const pairGroups = new Map<string, AggregatedGraphLink[]>();
  for (const link of aggregatedLinks) {
    const pairKey = [link.from, link.to].sort().join('::');
    const existing = pairGroups.get(pairKey);
    if (existing) existing.push(link);
    else pairGroups.set(pairKey, [link]);
  }

  const placedLabels: { x: number; y: number }[] = [];
  const baseEdges: DebtFlowEdgeType[] = [];

  for (const group of pairGroups.values()) {
    const total = group.length;
    group.forEach((link, idx) => {
      const canonicalSign = link.from < link.to ? 1 : -1;
      let curveOffset: number;
      if (total > 1) {
        const step = Math.min(34, 72 / total);
        const baseOrder = idx - (total - 1) / 2;
        curveOffset = Math.round(baseOrder * step * canonicalSign);
        if (Math.abs(curveOffset) < 14) {
          curveOffset = (idx % 2 === 0 ? 1 : -1) * 18 * canonicalSign;
        }
      } else {
        curveOffset = 16 * canonicalSign;
      }

      const src = nodeCenters.get(link.from);
      const tgt = nodeCenters.get(link.to);
      let bestT = total > 1 ? (idx % 2 === 0 ? 0.35 : 0.65) : 0.5;

      if (src && tgt) {
        const geom = computeEdgeGeometry(
          src.x,
          src.y,
          tgt.x,
          tgt.y,
          curveOffset,
        );
        let bestScore = -Infinity;

        for (const tCandidate of LABEL_T_CANDIDATES) {
          const pt = evalBezier(
            tCandidate,
            geom.sx,
            geom.sy,
            geom.cx,
            geom.cy,
            geom.tx,
            geom.ty,
          );

          let minLabelDist = 999;
          for (const prev of placedLabels) {
            const d = Math.hypot((pt.x - prev.x) * 0.7, pt.y - prev.y);
            if (d < minLabelDist) minLabelDist = d;
          }

          let minNodeClearance = 999;
          for (const nc of nodeCenters.values()) {
            const dx = Math.max(0, Math.abs(pt.x - nc.x) - HALF_W);
            const dy = Math.max(0, Math.abs(pt.y - nc.y) - HALF_H);
            const d = Math.hypot(dx, dy);
            if (d < minNodeClearance) minNodeClearance = d;
          }

          const centerBias = -Math.abs(tCandidate - 0.5) * 10;
          const score =
            Math.min(minLabelDist, 115) +
            Math.min(minNodeClearance, 55) * 1.5 +
            centerBias;

          if (score > bestScore) {
            bestScore = score;
            bestT = tCandidate;
          }
        }

        const chosen = evalBezier(
          bestT,
          geom.sx,
          geom.sy,
          geom.cx,
          geom.cy,
          geom.tx,
          geom.ty,
        );
        placedLabels.push(chosen);
      }

      const isFormerEdge =
        formerNodeIds.has(link.from) || formerNodeIds.has(link.to);
      const isConfirmedSettlement = link.kind === 'confirmed_settlement';
      const weightRatio = link.amount / maxAmount;
      const baseStrokeWidth = Number(
        (
          (link.isMyPayment && !isFormerEdge ? 2.0 : 1.5) +
          weightRatio * 1.1
        ).toFixed(2),
      );

      baseEdges.push({
        id: link.id,
        source: link.from,
        target: link.to,
        type: 'debt',
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 16,
          height: 16,
          color: isConfirmedSettlement
            ? '#16a34a'
            : isFormerEdge
              ? '#9ca3af'
              : link.isMyPayment
                ? '#d93a3f'
                : '#018576',
        },
        data: {
          amount: link.amount,
          txCount: link.txCount,
          kind: link.kind,
          isMyPayment: link.isMyPayment,
          isFormerEdge,
          isConfirmedSettlement,
          curveOffset,
          labelT: bestT,
          baseStrokeWidth,
          isDense,
          labelMode,
          hasFocus: false,
          isSelectedEdge: false,
          isHighlighted: false,
          isDimmed: false,
        },
      });
    });
  }

  return { baseNodes, baseEdges, isDense };
}

export function applyFlowFocus(
  layout: BaseFlowLayout,
  options: {
    selectedNodeId: string | null;
    hoveredNodeId: string | null;
    selectedEdgeFilter: DebtEdgeFilter | null;
  },
): { flowNodes: MemberFlowNodeType[]; flowEdges: DebtFlowEdgeType[] } {
  const { baseNodes, baseEdges } = layout;
  const nodeIds = new Set(baseNodes.map((n) => n.id));
  const selectedNodeId =
    options.selectedNodeId && nodeIds.has(options.selectedNodeId)
      ? options.selectedNodeId
      : null;
  const hoveredNodeId =
    options.hoveredNodeId && nodeIds.has(options.hoveredNodeId)
      ? options.hoveredNodeId
      : null;

  const selectedEdgeKey = options.selectedEdgeFilter
    ? getEdgeFilterKey(options.selectedEdgeFilter)
    : null;
  const matchesSelectedFilter = (edge: DebtFlowEdgeType) =>
    selectedEdgeKey !== null &&
    (edge.id === selectedEdgeKey ||
      getEdgeFilterKey({
        from: edge.source,
        to: edge.target,
        kind: edge.data?.kind ?? 'expense_share',
      }) === selectedEdgeKey);

  const hasValidSelectedEdge =
    selectedEdgeKey !== null && baseEdges.some(matchesSelectedFilter);

  const focusNodeId = hasValidSelectedEdge
    ? null
    : (selectedNodeId ?? hoveredNodeId);
  const hasFocus = Boolean(hasValidSelectedEdge || focusNodeId);

  const connectedNodeIds = new Set<string>();
  if (hasValidSelectedEdge) {
    for (const edge of baseEdges) {
      if (matchesSelectedFilter(edge)) {
        connectedNodeIds.add(edge.source);
        connectedNodeIds.add(edge.target);
      }
    }
  } else if (focusNodeId) {
    connectedNodeIds.add(focusNodeId);
    for (const edge of baseEdges) {
      if (edge.source === focusNodeId) connectedNodeIds.add(edge.target);
      if (edge.target === focusNodeId) connectedNodeIds.add(edge.source);
    }
  }

  const flowNodes = baseNodes.map((node) => ({
    ...node,
    data: {
      ...node.data,
      isSelected: selectedNodeId === node.id,
      isDimmed: hasFocus && !connectedNodeIds.has(node.id),
    },
  }));

  const flowEdges = baseEdges.map((edge) => {
    const isSelectedEdge = hasValidSelectedEdge && matchesSelectedFilter(edge);
    const isHighlighted = hasValidSelectedEdge
      ? isSelectedEdge
      : focusNodeId !== null &&
        (edge.source === focusNodeId || edge.target === focusNodeId);
    const isDimmed = hasFocus && !isHighlighted;

    return {
      ...edge,
      zIndex: isSelectedEdge ? 30 : isHighlighted ? 20 : 0,
      data: {
        ...edge.data!,
        hasFocus,
        isSelectedEdge,
        isHighlighted,
        isDimmed,
      },
    };
  });

  return { flowNodes, flowEdges };
}

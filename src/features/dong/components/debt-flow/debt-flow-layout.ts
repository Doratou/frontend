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

export interface DebtEdgeData extends Record<string, unknown> {
  amount: number;
  isMyPayment?: boolean;
  isFormerEdge?: boolean;
  isConfirmedSettlement?: boolean;
  curveOffset: number;
  labelT: number;
  isHighlighted?: boolean;
  isDimmed?: boolean;
}

export type MemberFlowNodeType = Node<MemberNodeData, 'member'>;
export type DebtFlowEdgeType = Edge<DebtEdgeData, 'debt'>;

export const NODE_WIDTH = 136;
export const NODE_HEIGHT = 56;
export const HALF_W = NODE_WIDTH / 2;
export const HALF_H = NODE_HEIGHT / 2;

const LABEL_T_CANDIDATES = [0.5, 0.36, 0.64, 0.28, 0.72, 0.42, 0.58];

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

export function buildFlowElements(
  rawNodes: GraphNode[],
  links: GraphLink[],
  selectedNodeId: string | null,
): { flowNodes: MemberFlowNodeType[]; flowEdges: DebtFlowEdgeType[] } {
  const count = Math.max(rawNodes.length, 1);
  const rx = count <= 4 ? 235 : 305;
  const ry = count <= 4 ? 165 : 220;
  const cx = 380;
  const cy = 270;

  const formerNodeIds = new Set(
    rawNodes.filter((n) => n.isFormerMember).map((n) => n.id),
  );
  const effectiveSelectedId =
    selectedNodeId && rawNodes.some((n) => n.id === selectedNodeId)
      ? selectedNodeId
      : null;

  const connectedNodeIds = new Set<string>();
  if (effectiveSelectedId) {
    connectedNodeIds.add(effectiveSelectedId);
    for (const link of links) {
      if (link.from === effectiveSelectedId) connectedNodeIds.add(link.to);
      if (link.to === effectiveSelectedId) connectedNodeIds.add(link.from);
    }
  }

  const nodeCenters = new Map<string, { x: number; y: number }>();
  const flowNodes: MemberFlowNodeType[] = rawNodes.map((node, idx) => {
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
        isSelected: effectiveSelectedId === node.id,
        isDimmed:
          effectiveSelectedId !== null && !connectedNodeIds.has(node.id),
      },
    };
  });

  const pairGroups = new Map<string, GraphLink[]>();
  for (const link of links) {
    const pairKey = [link.from, link.to].sort().join('::');
    const existing = pairGroups.get(pairKey);
    if (existing) existing.push(link);
    else pairGroups.set(pairKey, [link]);
  }

  const placedLabels: { x: number; y: number }[] = [];
  const flowEdges: DebtFlowEdgeType[] = [];

  for (const group of pairGroups.values()) {
    const total = group.length;
    group.forEach((link, idx) => {
      let curveOffset: number;
      if (total > 1) {
        const baseOrder = idx - (total - 1) / 2;
        const canonicalSign = link.from < link.to ? 1 : -1;
        curveOffset = baseOrder * 78 * canonicalSign;
        if (Math.abs(curveOffset) < 28) {
          curveOffset = (idx % 2 === 0 ? 1 : -1) * 44 * canonicalSign;
        }
      } else {
        curveOffset = link.from < link.to ? 16 : -16;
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
            const d = Math.hypot((pt.x - prev.x) * 0.72, pt.y - prev.y);
            if (d < minLabelDist) minLabelDist = d;
          }

          let minNodeClearance = 999;
          for (const nc of nodeCenters.values()) {
            const dx = Math.max(0, Math.abs(pt.x - nc.x) - HALF_W);
            const dy = Math.max(0, Math.abs(pt.y - nc.y) - HALF_H);
            const d = Math.hypot(dx, dy);
            if (d < minNodeClearance) minNodeClearance = d;
          }

          const centerBias = -Math.abs(tCandidate - 0.5) * 12;
          const score =
            Math.min(minLabelDist, 95) +
            Math.min(minNodeClearance, 45) * 1.4 +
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
      const isConnected =
        effectiveSelectedId !== null &&
        (link.from === effectiveSelectedId || link.to === effectiveSelectedId);

      flowEdges.push({
        id: link.id,
        source: link.from,
        target: link.to,
        type: 'debt',
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 18,
          height: 18,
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
          isMyPayment: link.isMyPayment,
          isFormerEdge,
          isConfirmedSettlement,
          curveOffset,
          labelT: bestT,
          isHighlighted: isConnected,
          isDimmed: effectiveSelectedId !== null && !isConnected,
        },
      });
    });
  }

  return { flowNodes, flowEdges };
}

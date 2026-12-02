import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  EdgeLabelRenderer,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useInternalNode,
  useNodesState,
  useReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { formatNumber } from '@/utils/format';
import type { GraphLink, GraphNode } from '../types';

interface MemberNodeData extends Record<string, unknown> {
  label: string;
  balance: number;
  isCurrentUser?: boolean;
  isFormerMember?: boolean;
  isSelected?: boolean;
  isDimmed?: boolean;
}

interface DebtEdgeData extends Record<string, unknown> {
  amount: number;
  isMyPayment?: boolean;
  isFormerEdge?: boolean;
  isConfirmedSettlement?: boolean;
  curveOffset: number;
  labelT: number;
  isHighlighted?: boolean;
  isDimmed?: boolean;
}

type MemberFlowNodeType = Node<MemberNodeData, 'member'>;
type DebtFlowEdgeType = Edge<DebtEdgeData, 'debt'>;

const NODE_WIDTH = 136;
const NODE_HEIGHT = 56;
const HALF_W = NODE_WIDTH / 2;
const HALF_H = NODE_HEIGHT / 2;

function formatCompactToman(amount: number): string {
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

/** Exact ray distance from center of rounded card to its outer border + padding. */
function getCardEdgeDistance(ux: number, uy: number, padding: number): number {
  const tx = (HALF_W + padding) / Math.max(Math.abs(ux), 1e-4);
  const ty = (HALF_H + padding) / Math.max(Math.abs(uy), 1e-4);
  return Math.min(tx, ty);
}

function computeEdgeGeometry(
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

function evalBezier(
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

const MemberFlowNode: React.FC<NodeProps<MemberFlowNodeType>> = ({ data }) => {
  const { label, balance, isCurrentUser, isFormerMember, isSelected, isDimmed } =
    data;
  const initial = label.trim()[0] ?? 'ک';
  const isPositive = balance > 0;
  const isNegative = balance < 0;

  return (
    <div
      dir="rtl"
      style={{ width: `${NODE_WIDTH}px`, height: `${NODE_HEIGHT}px` }}
      className={`group relative flex cursor-grab items-center gap-2.5 rounded-2xl border px-2.5 transition-all duration-200 select-none active:cursor-grabbing ${
        isFormerMember
          ? isSelected
            ? 'border-[#9ca3af] bg-[#f3f4f6] shadow-[0_6px_16px_rgba(107,114,128,0.14)] ring-4 ring-[#e5e7eb]'
            : 'border-[#d1d5db] bg-[#f3f4f6] shadow-[0_4px_12px_rgba(0,0,0,0.04)] hover:border-[#9ca3af]'
          : isCurrentUser
            ? 'border-secondary-60 bg-white shadow-[0_6px_18px_rgba(35,31,94,0.08)] ring-4 ring-secondary-10'
            : isSelected
              ? 'border-primary-50 bg-white shadow-[0_6px_18px_rgba(35,31,94,0.08)] ring-4 ring-primary-10'
              : 'border-neutral-20 bg-white shadow-[0_6px_18px_rgba(35,31,94,0.08)] hover:border-secondary-60/70 hover:shadow-[0_10px_24px_rgba(1,133,118,0.12)]'
      } ${isDimmed ? 'opacity-25' : 'opacity-100'}`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!pointer-events-none !border-0 !bg-transparent !opacity-0"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!pointer-events-none !border-0 !bg-transparent !opacity-0"
      />

      {/* Avatar */}
      <div
        className={`flex size-9 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold shadow-2xs ${
          isFormerMember
            ? 'bg-[#e5e7eb] text-[#6b7280]'
            : isCurrentUser
              ? 'bg-gradient-to-br from-secondary-60 to-secondary-70 text-white'
              : 'bg-gradient-to-br from-primary-10 to-primary-20 text-primary-80'
        }`}
      >
        {initial}
      </div>

      {/* Name + Net Balance / Former Badge */}
      <div className="min-w-0 flex-1 text-start">
        <span
          className={`block truncate text-[11px] font-bold ${
            isFormerMember ? 'text-[#6b7280]' : 'text-primary-80'
          }`}
        >
          {label}
        </span>
        <span
          className={`mt-0.5 block truncate text-[10px] font-bold tabular-nums ${
            isFormerMember
              ? 'text-[#9ca3af]'
              : isPositive
                ? 'text-secondary-70'
                : isNegative
                  ? 'text-danger-50'
                  : 'text-neutral-50'
          }`}
        >
          {isFormerMember
            ? balance === 0
              ? 'خارج‌شده'
              : `${isPositive ? '+' : '-'}${formatCompactToman(balance)} (خارج)`
            : balance === 0
              ? 'تسویه'
              : `${isPositive ? '+' : '-'}${formatCompactToman(balance)}`}
        </span>
      </div>
    </div>
  );
};

const DebtEdge: React.FC<EdgeProps<DebtFlowEdgeType>> = ({
  id,
  source,
  target,
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
  markerEnd,
}) => {
  const [hovered, setHovered] = useState(false);
  const sourceNode = useInternalNode(source);
  const targetNode = useInternalNode(target);

  // Use exact card centers from internal node positions so edges never cross behind cards
  const centerSx = sourceNode
    ? sourceNode.internals.positionAbsolute.x + HALF_W
    : sourceX;
  const centerSy = sourceNode
    ? sourceNode.internals.positionAbsolute.y + HALF_H
    : sourceY;
  const centerTx = targetNode
    ? targetNode.internals.positionAbsolute.x + HALF_W
    : targetX;
  const centerTy = targetNode
    ? targetNode.internals.positionAbsolute.y + HALF_H
    : targetY;

  const curveOffset = data?.curveOffset ?? 0;
  const labelT = data?.labelT ?? 0.5;
  const amount = data?.amount ?? 0;
  const isMyPayment = data?.isMyPayment ?? false;
  const isFormerEdge = data?.isFormerEdge ?? false;
  const isConfirmedSettlement = data?.isConfirmedSettlement ?? false;
  const isHighlighted = (data?.isHighlighted ?? false) || hovered;
  const isDimmed = (data?.isDimmed ?? false) && !hovered;

  const { sx, sy, cx, cy, tx, ty } = computeEdgeGeometry(
    centerSx,
    centerSy,
    centerTx,
    centerTy,
    curveOffset,
  );

  const edgePath =
    Math.abs(curveOffset) < 1
      ? `M ${sx} ${sy} L ${tx} ${ty}`
      : `M ${sx} ${sy} Q ${cx} ${cy} ${tx} ${ty}`;

  const { x: labelX, y: labelY } = evalBezier(labelT, sx, sy, cx, cy, tx, ty);

  const strokeColor = isConfirmedSettlement
    ? '#16a34a'
    : isFormerEdge
      ? '#9ca3af'
      : isMyPayment
        ? '#d93a3f'
        : '#018576';
  const strokeWidth = isHighlighted
    ? 3.2
    : isMyPayment && !isFormerEdge
      ? 2.5
      : 2.1;

  return (
    <>
      {/* Wide invisible hit target for easy hovering */}
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={16}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="cursor-pointer"
      />
      <path
        id={id}
        d={edgePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeDasharray={isConfirmedSettlement ? '6 5' : undefined}
        strokeLinecap="round"
        strokeOpacity={
          isDimmed ? 0.16 : isHighlighted ? 1 : isFormerEdge ? 0.8 : 0.88
        }
        markerEnd={markerEnd}
        className="pointer-events-none transition-[stroke-opacity,stroke-width] duration-200"
      />
      <EdgeLabelRenderer>
        <div
          dir="rtl"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px) scale(${hovered ? 1.08 : 1})`,
            pointerEvents: 'all',
            zIndex: hovered || isHighlighted ? 30 : 10,
          }}
          className={`nodrag nopan cursor-pointer rounded-full border-[1.5px] px-2.5 py-0.5 text-[11px] font-extrabold whitespace-nowrap transition-all duration-150 tabular-nums ${
            isConfirmedSettlement
              ? 'border-[#86efac] bg-[#f0fdf4] text-[#15803d] shadow-[0_3px_10px_rgba(22,163,74,0.14)]'
              : isFormerEdge
                ? 'border-[#d1d5db] bg-[#f3f4f6] text-[#6b7280] shadow-[0_2px_8px_rgba(107,114,128,0.12)]'
                : isMyPayment
                  ? 'border-danger-40 bg-[#fff3f4] text-danger-50 shadow-[0_3px_10px_rgba(217,58,63,0.16)]'
                  : 'border-secondary-60 bg-white text-secondary-80 shadow-[0_3px_10px_rgba(1,133,118,0.12)]'
          } ${isDimmed ? 'opacity-20' : 'opacity-100'}`}
        >
          {isConfirmedSettlement
            ? `تسویه ${formatCompactToman(amount)}`
            : formatCompactToman(amount)}
        </div>
      </EdgeLabelRenderer>
    </>
  );
};

const nodeTypes = { member: MemberFlowNode };
const edgeTypes = { debt: DebtEdge };

interface DebtFlowGraphProps {
  nodes: GraphNode[];
  links: GraphLink[];
  graphKey: string;
  selectedMemberId?: string | null;
  onSelectMemberId?: (memberId: string | null) => void;
  className?: string;
}

const LABEL_T_CANDIDATES = [0.5, 0.36, 0.64, 0.28, 0.72, 0.42, 0.58];

function buildFlowElements(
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

  // Compute curve offsets first, then pick non-overlapping label positions greedily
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

          // Minimum distance to all previously placed price labels (penalize close labels heavily)
          let minLabelDist = 999;
          for (const prev of placedLabels) {
            const d = Math.hypot((pt.x - prev.x) * 0.72, pt.y - prev.y);
            if (d < minLabelDist) minLabelDist = d;
          }

          // Minimum clearance outside every member card box
          let minNodeClearance = 999;
          for (const nc of nodeCenters.values()) {
            const dx = Math.max(0, Math.abs(pt.x - nc.x) - HALF_W);
            const dy = Math.max(0, Math.abs(pt.y - nc.y) - HALF_H);
            const d = Math.hypot(dx, dy);
            if (d < minNodeClearance) minNodeClearance = d;
          }

          // Slight preference for balanced center positions when equally clear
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

const DebtFlowCanvas: React.FC<DebtFlowGraphProps> = ({
  nodes: rawNodes,
  links,
  graphKey,
  selectedMemberId: controlledSelectedId,
  onSelectMemberId,
  className,
}) => {
  const [selection, setSelection] = useState<{ key: string; id: string } | null>(
    null,
  );
  const selectedNodeId =
    controlledSelectedId !== undefined
      ? controlledSelectedId
      : selection?.key === graphKey
        ? selection.id
        : null;

  const updateSelectedNodeId = useCallback(
    (nextId: string | null) => {
      if (onSelectMemberId) {
        onSelectMemberId(nextId);
      } else {
        setSelection(nextId ? { key: graphKey, id: nextId } : null);
      }
    },
    [graphKey, onSelectMemberId],
  );

  const { fitView } = useReactFlow();

  const { flowNodes, flowEdges } = useMemo(
    () => buildFlowElements(rawNodes, links, selectedNodeId),
    [rawNodes, links, selectedNodeId],
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(flowNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(flowEdges);

  useEffect(() => {
    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [flowNodes, flowEdges, setNodes, setEdges]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fitView({ padding: 0.22, duration: 280 });
    }, 30);
    return () => window.clearTimeout(timer);
  }, [graphKey, rawNodes.length, fitView]);

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: MemberFlowNodeType) => {
      updateSelectedNodeId(selectedNodeId === node.id ? null : node.id);
    },
    [selectedNodeId, updateSelectedNodeId],
  );

  return (
    <div
      dir="ltr"
      className={`relative w-full overflow-hidden bg-white ${
        className ??
        'h-[460px] rounded-2xl border border-secondary-20/80 sm:h-[510px]'
      }`}
    >
      <ReactFlow
        colorMode="light"
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        onPaneClick={() => updateSelectedNodeId(null)}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.22 }}
        minZoom={0.4}
        maxZoom={1.75}
        proOptions={{ hideAttribution: true }}
        nodesConnectable={false}
        elementsSelectable
        style={{ backgroundColor: '#ffffff' }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={22}
          size={1.3}
          color="#d5daf0"
          bgColor="#ffffff"
        />
        <Controls
          showInteractive={false}
          position="bottom-left"
          className="!overflow-hidden !rounded-xl !border !border-secondary-20/80 !bg-white !shadow-xs"
        />
      </ReactFlow>

      {/* Mobile Touch Member Filter Pill Bar (< lg) */}
      <div
        dir="rtl"
        className="absolute inset-x-0 top-2.5 z-10 flex items-center gap-1.5 overflow-x-auto px-3 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
      >
        <button
          type="button"
          onClick={() => updateSelectedNodeId(null)}
          className={`flex h-8 shrink-0 cursor-pointer items-center rounded-full border px-3 text-[11px] font-bold whitespace-nowrap shadow-2xs backdrop-blur-xs transition-colors ${
            selectedNodeId === null
              ? 'border-secondary-70 bg-secondary-70 text-white'
              : 'border-neutral-20 bg-white/95 text-neutral-70'
          }`}
        >
          همه اعضا
        </button>
        {rawNodes.map((n) => {
          const isActive = selectedNodeId === n.id;
          return (
            <button
              key={n.id}
              type="button"
              onClick={() => updateSelectedNodeId(isActive ? null : n.id)}
              className={`flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11px] font-bold whitespace-nowrap shadow-2xs backdrop-blur-xs transition-colors ${
                isActive
                  ? 'border-secondary-70 bg-secondary-70 text-white'
                  : 'border-neutral-20 bg-white/95 text-primary-80'
              }`}
            >
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full ${
                  isActive
                    ? 'bg-white'
                    : n.balance > 0
                      ? 'bg-secondary-60'
                      : n.balance < 0
                        ? 'bg-danger-40'
                        : 'bg-neutral-40'
                }`}
              />
              <span>{n.name}</span>
            </button>
          );
        })}
      </div>

      {/* Desktop Interactive Hint Badge */}
      <div
        dir="rtl"
        className="pointer-events-none absolute top-3 right-3 z-10 hidden rounded-full border border-secondary-20 bg-secondary-10/90 px-3 py-1 text-[10px] font-semibold text-secondary-80 shadow-2xs backdrop-blur-xs lg:block"
      >
        {selectedNodeId
          ? 'برای نمایش همه، روی فضای خالی کلیک کنید'
          : 'برای فیلتر روی هر عضو کلیک کنید؛ با هاور روی هر خط مبلغ پررنگ می‌شود'}
      </div>
    </div>
  );
};

export const DebtFlowGraph: React.FC<DebtFlowGraphProps> = (props) => {
  return (
    <ReactFlowProvider>
      <DebtFlowCanvas {...props} />
    </ReactFlowProvider>
  );
};

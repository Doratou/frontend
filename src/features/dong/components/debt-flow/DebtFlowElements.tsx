import React, { createContext, useContext, useState } from 'react';
import {
  EdgeLabelRenderer,
  Handle,
  Position,
  useInternalNode,
  useViewportStore,
  type EdgeProps,
  type NodeProps,
} from '@xyflow/react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { formatNumber, toPersianDigits } from '@/utils/format';
import {
  HALF_H,
  HALF_W,
  NODE_HEIGHT,
  NODE_WIDTH,
  computeEdgeGeometry,
  evalBezier,
  formatCompactToman,
  type DebtEdgeFilter,
  type DebtFlowEdgeType,
  type MemberFlowNodeType,
} from './debt-flow-layout';

export const DebtEdgeSelectContext = createContext<
  ((filter: DebtEdgeFilter) => void) | null
>(null);

export const MemberFlowNode: React.FC<NodeProps<MemberFlowNodeType>> = ({
  data,
}) => {
  const {
    label,
    avatarUrl,
    fallbackAvatarUrl,
    balance,
    isCurrentUser,
    isFormerMember,
    isSelected,
    isDimmed,
  } = data;
  const isPositive = balance > 0;
  const isNegative = balance < 0;

  return (
    <div
      dir="rtl"
      style={{ width: `${NODE_WIDTH}px`, height: `${NODE_HEIGHT}px` }}
      className={`group relative flex cursor-grab items-center gap-2.5 rounded-2xl border px-2.5 transition-all duration-200 select-none active:cursor-grabbing ${
        isFormerMember
          ? isSelected
            ? 'border-[#6a6c87] bg-neutral-10 shadow-[0_6px_16px_rgba(107,114,128,0.14)] ring-4 ring-neutral-20'
            : 'border-neutral-30 bg-neutral-10 shadow-[0_4px_12px_rgba(0,0,0,0.04)] hover:border-neutral-50'
          : isCurrentUser
            ? 'border-secondary-60 bg-card shadow-[0_6px_18px_rgba(35,31,94,0.08)] ring-4 ring-secondary-10'
            : isSelected
              ? 'border-primary-50 bg-card shadow-[0_6px_18px_rgba(35,31,94,0.08)] ring-4 ring-primary-10'
              : 'border-neutral-20 bg-card shadow-[0_6px_18px_rgba(35,31,94,0.08)] hover:border-secondary-60/70 hover:shadow-[0_10px_24px_rgba(1,133,118,0.12)]'
      } ${isDimmed ? 'opacity-25' : 'opacity-100'}`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="pointer-events-none! border-0! bg-transparent! opacity-0!"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="pointer-events-none! border-0! bg-transparent! opacity-0!"
      />

      <UserAvatar
        name={label}
        avatarUrl={avatarUrl}
        fallbackAvatarUrl={fallbackAvatarUrl}
        size="lg"
        className={`size-9 rounded-full shadow-2xs ring-2 ${
          isFormerMember
            ? 'bg-neutral-20 text-neutral-70 ring-neutral-30/70'
            : isCurrentUser
              ? 'ring-secondary-60/45'
              : 'ring-primary-20/80'
        }`}
      />

      <div className="min-w-0 flex-1 text-start">
        <span
          className={`block truncate text-[11px] font-bold ${
            isFormerMember ? 'text-neutral-70' : 'text-primary-80'
          }`}
        >
          {label}
        </span>
        <span
          className={`mt-0.5 block truncate text-[11px] font-bold tabular-nums ${
            isFormerMember
              ? 'text-neutral-60'
              : isPositive
                ? 'text-secondary-70'
                : isNegative
                  ? 'text-danger-50'
                  : 'text-neutral-60'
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

export const DebtEdge: React.FC<EdgeProps<DebtFlowEdgeType>> = ({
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
  const onSelectEdge = useContext(DebtEdgeSelectContext);
  const isZoomedIn = useViewportStore((s) => s.transform[2] >= 1.05);
  const sourceNode = useInternalNode(source);
  const targetNode = useInternalNode(target);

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
  const txCount = data?.txCount ?? 1;
  const isMyPayment = data?.isMyPayment ?? false;
  const isFormerEdge = data?.isFormerEdge ?? false;
  const isConfirmedSettlement = data?.isConfirmedSettlement ?? false;
  const isSelectedEdge = data?.isSelectedEdge ?? false;
  const isHighlighted = (data?.isHighlighted ?? false) || hovered;
  const isDimmed = (data?.isDimmed ?? false) && !hovered;
  const labelMode = data?.labelMode ?? 'auto';
  const isDense = data?.isDense ?? false;
  const showPill =
    hovered ||
    isSelectedEdge ||
    (data?.hasFocus
      ? isHighlighted
      : labelMode === 'always'
        ? true
        : labelMode === 'hover'
          ? false
          : !isDense || isZoomedIn);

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
    ? 3
    : isDimmed
      ? 1.4
      : (data?.baseStrokeWidth ?? (isMyPayment && !isFormerEdge ? 2.2 : 1.7));

  const pillText = isConfirmedSettlement
    ? `تسویه ${formatCompactToman(amount)}`
    : formatCompactToman(amount);
  const fullTooltip = `${formatNumber(amount)} تومان${
    txCount > 1 ? ` (${toPersianDigits(txCount)} مورد)` : ''
  }`;

  return (
    <>
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={18}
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
          isDimmed ? 0.08 : isHighlighted ? 1 : isFormerEdge ? 0.65 : 0.78
        }
        markerEnd={markerEnd}
        className="pointer-events-none transition-[stroke-opacity,stroke-width] duration-200"
      />
      {showPill && (
        <EdgeLabelRenderer>
          <div
            dir="rtl"
            title={fullTooltip}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectEdge?.({
                from: source,
                to: target,
                kind: data?.kind ?? 'expense_share',
              });
            }}
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px) scale(${hovered ? 1.08 : 1})`,
              pointerEvents: 'all',
              zIndex: isSelectedEdge || hovered ? 40 : isHighlighted ? 30 : 10,
            }}
            className={`nodrag nopan inline-flex cursor-pointer items-center gap-1 rounded-full border-[1.5px] px-2.5 py-0.5 text-[11px] font-extrabold whitespace-nowrap tabular-nums transition-all duration-150 ${
              isConfirmedSettlement
                ? 'border-[#86efac] bg-[#f0fdf4] text-[#15803d] shadow-[0_3px_10px_rgba(22,163,74,0.14)]'
                : isFormerEdge
                  ? 'border-neutral-30 bg-neutral-10 text-neutral-70 shadow-[0_2px_8px_rgba(107,114,128,0.12)]'
                  : isMyPayment
                    ? 'border-danger-40 bg-[#fff3f4] text-danger-50 shadow-[0_3px_10px_rgba(217,58,63,0.16)]'
                    : 'border-secondary-60 bg-card text-secondary-80 shadow-[0_3px_10px_rgba(1,133,118,0.12)]'
            } ${isSelectedEdge ? 'ring-2 ring-primary-50/35' : ''}`}
          >
            <span>{pillText}</span>
            {txCount > 1 && (
              <span className="rounded-full bg-black/[0.07] px-1.5 py-px text-[10px] font-bold">
                {toPersianDigits(txCount)}×
              </span>
            )}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
};

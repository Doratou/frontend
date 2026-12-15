import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { GraphLink, GraphNode } from '../types';
import { DebtEdge, MemberFlowNode } from './debt-flow/DebtFlowElements';
import { DebtEdgeSelectContext } from './debt-flow/graph-display-options';
import {
  applyFlowFocus,
  buildBaseFlowLayout,
  getEdgeFilterKey,
  type DebtEdgeFilter,
  type DebtFlowEdgeType,
  type EdgeLabelVisibilityMode,
  type MemberFlowNodeType,
} from './debt-flow/debt-flow-layout';

const nodeTypes = { member: MemberFlowNode };
const edgeTypes = { debt: DebtEdge };

interface DebtFlowGraphProps {
  nodes: GraphNode[];
  links: GraphLink[];
  graphKey: string;
  selectedMemberId?: string | null;
  onSelectMemberId?: (memberId: string | null) => void;
  selectedEdgeFilter?: DebtEdgeFilter | null;
  onSelectEdgeFilter?: (filter: DebtEdgeFilter | null) => void;
  aggregateEdges?: boolean;
  labelMode?: EdgeLabelVisibilityMode;
  className?: string;
}

const DebtFlowCanvas: React.FC<DebtFlowGraphProps> = ({
  nodes: rawNodes,
  links,
  graphKey,
  selectedMemberId: controlledSelectedId,
  onSelectMemberId,
  selectedEdgeFilter: controlledEdgeFilter,
  onSelectEdgeFilter,
  aggregateEdges = true,
  labelMode = 'auto',
  className,
}) => {
  const [selection, setSelection] = useState<{
    key: string;
    id: string;
  } | null>(null);
  const [edgeSelection, setEdgeSelection] = useState<{
    key: string;
    filter: DebtEdgeFilter;
  } | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  const selectedNodeId =
    controlledSelectedId !== undefined
      ? controlledSelectedId
      : selection?.key === graphKey
        ? selection.id
        : null;

  const selectedEdgeFilter =
    controlledEdgeFilter !== undefined
      ? controlledEdgeFilter
      : edgeSelection?.key === graphKey
        ? edgeSelection.filter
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

  const updateSelectedEdgeFilter = useCallback(
    (nextFilter: DebtEdgeFilter | null) => {
      if (onSelectEdgeFilter) {
        onSelectEdgeFilter(nextFilter);
      } else {
        setEdgeSelection(
          nextFilter ? { key: graphKey, filter: nextFilter } : null,
        );
      }
    },
    [graphKey, onSelectEdgeFilter],
  );

  const { fitView } = useReactFlow();

  const baseLayout = useMemo(
    () => buildBaseFlowLayout(rawNodes, links, { aggregateEdges, labelMode }),
    [rawNodes, links, aggregateEdges, labelMode],
  );

  const { flowNodes, flowEdges } = useMemo(
    () =>
      applyFlowFocus(baseLayout, {
        selectedNodeId,
        hoveredNodeId,
        selectedEdgeFilter,
      }),
    [baseLayout, selectedNodeId, hoveredNodeId, selectedEdgeFilter],
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(flowNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(flowEdges);
  const nodeIdsSignature = rawNodes.map((n) => n.id).join(',');
  const layoutSig = `${graphKey}:${nodeIdsSignature}`;
  const prevLayoutSigRef = useRef(layoutSig);

  useEffect(() => {
    const layoutChanged = prevLayoutSigRef.current !== layoutSig;
    prevLayoutSigRef.current = layoutSig;

    setNodes((prevNodes) => {
      if (layoutChanged) return flowNodes;
      const prevPosById = new Map(
        prevNodes.map((n) => [n.id, n.position] as const),
      );
      return flowNodes.map((node) => ({
        ...node,
        position: prevPosById.get(node.id) ?? node.position,
      }));
    });
    setEdges(flowEdges);
  }, [flowNodes, flowEdges, layoutSig, setNodes, setEdges]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fitView({ padding: 0.16, duration: 280 });
    }, 30);
    return () => window.clearTimeout(timer);
  }, [graphKey, rawNodes.length, fitView]);

  const selectedNodeIdRef = useRef(selectedNodeId);
  useEffect(() => {
    selectedNodeIdRef.current = selectedNodeId;
  }, [selectedNodeId]);

  const selectedEdgeFilterRef = useRef(selectedEdgeFilter);
  useEffect(() => {
    selectedEdgeFilterRef.current = selectedEdgeFilter;
  }, [selectedEdgeFilter]);

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: MemberFlowNodeType) => {
      const nextId = selectedNodeIdRef.current === node.id ? null : node.id;
      updateSelectedNodeId(nextId);
      if (nextId !== null) {
        updateSelectedEdgeFilter(null);
      }
    },
    [updateSelectedNodeId, updateSelectedEdgeFilter],
  );

  const toggleEdgeFilter = useCallback(
    (nextFilter: DebtEdgeFilter) => {
      const currentKey = selectedEdgeFilterRef.current
        ? getEdgeFilterKey(selectedEdgeFilterRef.current)
        : null;
      const isSame = currentKey === getEdgeFilterKey(nextFilter);
      updateSelectedEdgeFilter(isSame ? null : nextFilter);
      if (!isSame) {
        updateSelectedNodeId(null);
      }
    },
    [updateSelectedEdgeFilter, updateSelectedNodeId],
  );

  const handleEdgeClick = useCallback(
    (_: React.MouseEvent, edge: DebtFlowEdgeType) => {
      toggleEdgeFilter({
        from: edge.source,
        to: edge.target,
        kind: edge.data?.kind ?? 'expense_share',
      });
    },
    [toggleEdgeFilter],
  );

  const handlePaneClick = useCallback(() => {
    setHoveredNodeId(null);
    updateSelectedNodeId(null);
    updateSelectedEdgeFilter(null);
  }, [updateSelectedNodeId, updateSelectedEdgeFilter]);

  const handleNodeMouseEnter = useCallback(
    (_: React.MouseEvent, node: MemberFlowNodeType) => {
      setHoveredNodeId(node.id);
    },
    [],
  );

  const handleNodeMouseLeave = useCallback(() => {
    setHoveredNodeId(null);
  }, []);

  return (
    <div
      dir="ltr"
      className={`relative w-full overflow-hidden bg-white ${
        className ??
        'h-115 rounded-2xl border border-secondary-20/80 sm:h-[510px]'
      }`}
    >
      <DebtEdgeSelectContext.Provider value={toggleEdgeFilter}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          onEdgeClick={handleEdgeClick}
          onNodeMouseEnter={handleNodeMouseEnter}
          onNodeMouseLeave={handleNodeMouseLeave}
          onPaneClick={handlePaneClick}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          fitView
          fitViewOptions={{ padding: 0.16 }}
          minZoom={0.2}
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
            className="overflow-hidden! rounded-xl! border! border-secondary-20/80! bg-white! shadow-xs!"
          />
        </ReactFlow>
      </DebtEdgeSelectContext.Provider>

      <div
        dir="rtl"
        className="absolute inset-x-0 top-2.5 z-10 flex [scrollbar-width:none] items-center gap-1.5 overflow-x-auto px-3 lg:hidden [&::-webkit-scrollbar]:hidden"
      >
        <button
          type="button"
          onClick={handlePaneClick}
          className={`flex min-h-10 shrink-0 cursor-pointer items-center rounded-full border px-3 text-[11px] font-bold whitespace-nowrap shadow-2xs backdrop-blur-xs transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
            selectedNodeId === null && selectedEdgeFilter === null
              ? 'border-secondary-70 bg-secondary-70 text-white'
              : 'border-neutral-20 bg-card/95 text-neutral-70'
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
              onClick={() => {
                const nextId = isActive ? null : n.id;
                updateSelectedNodeId(nextId);
                if (nextId !== null) updateSelectedEdgeFilter(null);
              }}
              className={`flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11px] font-bold whitespace-nowrap shadow-2xs backdrop-blur-xs transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
                isActive
                  ? 'border-secondary-70 bg-secondary-70 text-white'
                  : 'border-neutral-20 bg-card/95 text-primary-80'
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

      <div
        dir="rtl"
        className="pointer-events-none absolute top-3 right-3 z-10 hidden rounded-full border border-secondary-20 bg-secondary-10/95 px-3 py-1 text-[11px] font-semibold text-secondary-80 shadow-2xs backdrop-blur-xs lg:block"
      >
        {selectedNodeId || selectedEdgeFilter
          ? 'برای نمایش همه، روی فضای خالی کلیک کنید'
          : labelMode === 'hover' ||
              (labelMode === 'auto' && baseLayout.isDense)
            ? 'برای دیدن مبالغ، روی عضو یا خط بروید، کلیک کنید یا زوم را بیشتر کنید'
            : 'برای فیلتر روی هر عضو یا خط کلیک کنید؛ با هاور روی هر عضو جزئیات برجسته می‌شود'}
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

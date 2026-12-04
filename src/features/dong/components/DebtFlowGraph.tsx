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
import {
  buildFlowElements,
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
  className?: string;
}

const DebtFlowCanvas: React.FC<DebtFlowGraphProps> = ({
  nodes: rawNodes,
  links,
  graphKey,
  selectedMemberId: controlledSelectedId,
  onSelectMemberId,
  className,
}) => {
  const [selection, setSelection] = useState<{
    key: string;
    id: string;
  } | null>(null);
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
  const prevGraphKeyRef = useRef(graphKey);

  useEffect(() => {
    const graphChanged = prevGraphKeyRef.current !== graphKey;
    prevGraphKeyRef.current = graphKey;

    setNodes((prevNodes) => {
      if (graphChanged) return flowNodes;
      const prevPosById = new Map(
        prevNodes.map((n) => [n.id, n.position] as const),
      );
      return flowNodes.map((node) => ({
        ...node,
        position: prevPosById.get(node.id) ?? node.position,
      }));
    });
    setEdges(flowEdges);
  }, [flowNodes, flowEdges, graphKey, setNodes, setEdges]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fitView({ padding: 0.22, duration: 280 });
    }, 30);
    return () => window.clearTimeout(timer);
  }, [graphKey, rawNodes.length, fitView]);

  const selectedNodeIdRef = useRef(selectedNodeId);
  useEffect(() => {
    selectedNodeIdRef.current = selectedNodeId;
  }, [selectedNodeId]);

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: MemberFlowNodeType) => {
      updateSelectedNodeId(
        selectedNodeIdRef.current === node.id ? null : node.id,
      );
    },
    [updateSelectedNodeId],
  );

  return (
    <div
      dir="ltr"
      className={`relative w-full overflow-hidden bg-white ${
        className ??
        'h-115 rounded-2xl border border-secondary-20/80 sm:h-[510px]'
      }`}
    >
      <ReactFlow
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
          className="overflow-hidden! rounded-xl! border! border-secondary-20/80! bg-white! shadow-xs!"
        />
      </ReactFlow>

      <div
        dir="rtl"
        className="absolute inset-x-0 top-2.5 z-10 flex [scrollbar-width:none] items-center gap-1.5 overflow-x-auto px-3 lg:hidden [&::-webkit-scrollbar]:hidden"
      >
        <button
          type="button"
          onClick={() => updateSelectedNodeId(null)}
          className={`flex min-h-10 shrink-0 cursor-pointer items-center rounded-full border px-3 text-[11px] font-bold whitespace-nowrap shadow-2xs backdrop-blur-xs transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
            selectedNodeId === null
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
              onClick={() => updateSelectedNodeId(isActive ? null : n.id)}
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

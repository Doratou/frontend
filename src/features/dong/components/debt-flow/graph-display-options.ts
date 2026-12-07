import { createContext } from 'react';
import type { GraphLink, GraphNode } from '../../types';
import type {
  DebtEdgeFilter,
  EdgeLabelVisibilityMode,
} from './debt-flow-layout';

export const DebtEdgeSelectContext = createContext<
  ((filter: DebtEdgeFilter) => void) | null
>(null);

export type EdgeCategory =
  'my_payment' | 'member_payment' | 'confirmed_settlement' | 'former_member';

export interface GraphDisplayOptions {
  visibleCategories: Record<EdgeCategory, boolean>;
  labelMode: EdgeLabelVisibilityMode;
  hideSettledMembers: boolean;
  aggregateEdges: boolean;
}

export const DEFAULT_VISIBLE_CATEGORIES: Record<EdgeCategory, boolean> = {
  my_payment: true,
  member_payment: true,
  confirmed_settlement: true,
  former_member: true,
};

export const DEFAULT_GRAPH_DISPLAY_OPTIONS: GraphDisplayOptions = {
  visibleCategories: DEFAULT_VISIBLE_CATEGORIES,
  labelMode: 'auto',
  hideSettledMembers: false,
  aggregateEdges: true,
};

export function classifyGraphLink(
  link: GraphLink,
  formerMemberIds: Set<string>,
): EdgeCategory {
  if (link.kind === 'confirmed_settlement') {
    return 'confirmed_settlement';
  }
  if (formerMemberIds.has(link.from) || formerMemberIds.has(link.to)) {
    return 'former_member';
  }
  return link.isMyPayment ? 'my_payment' : 'member_payment';
}

export function countGraphLinksByCategory(
  nodes: GraphNode[],
  links: GraphLink[],
): Record<EdgeCategory, number> {
  const formerMemberIds = new Set(
    nodes.filter((n) => n.isFormerMember).map((n) => n.id),
  );
  const counts: Record<EdgeCategory, number> = {
    my_payment: 0,
    member_payment: 0,
    confirmed_settlement: 0,
    former_member: 0,
  };
  for (const link of links) {
    counts[classifyGraphLink(link, formerMemberIds)] += 1;
  }
  return counts;
}

export function filterGraphData(
  nodes: GraphNode[],
  links: GraphLink[],
  options: GraphDisplayOptions,
  graphType: 'full' | 'simplified',
): { filteredNodes: GraphNode[]; filteredLinks: GraphLink[] } {
  const formerMemberIds = new Set(
    nodes.filter((n) => n.isFormerMember).map((n) => n.id),
  );

  const filteredLinks = links.filter((link) => {
    const category = classifyGraphLink(link, formerMemberIds);
    return options.visibleCategories[category];
  });

  const connectedIds = new Set<string>();
  for (const link of filteredLinks) {
    connectedIds.add(link.from);
    connectedIds.add(link.to);
  }

  const hideFormerNodes =
    graphType === 'full' && !options.visibleCategories.former_member;

  const filteredNodes = nodes.filter((node) => {
    if (hideFormerNodes && node.isFormerMember && !connectedIds.has(node.id)) {
      return false;
    }
    if (options.hideSettledMembers && !connectedIds.has(node.id)) {
      return false;
    }
    return true;
  });

  return { filteredNodes, filteredLinks };
}

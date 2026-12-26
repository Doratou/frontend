import type {
  Checklist,
  ChecklistItem,
  ChecklistSectionKey,
  ChecklistSummary,
  ChecklistTab,
} from './types';

/** Splits the full item list into the sections used by the tabs. */
export function groupChecklistItems(
  items: ChecklistItem[],
  viewerMemberId: string,
): Record<ChecklistSectionKey, ChecklistItem[]> {
  const groups: Record<ChecklistSectionKey, ChecklistItem[]> = {
    unclaimed: [],
    claimed: [],
    mine: [],
    personal: [],
  };
  for (const item of items) {
    if (item.type === 'PERSONAL') {
      groups.personal.push(item);
    } else if (item.assignee === null) {
      groups.unclaimed.push(item);
    } else {
      groups.claimed.push(item);
      if (item.assignee.memberId === viewerMemberId) groups.mine.push(item);
    }
  }
  return groups;
}

export const checklistTabId = (tab: ChecklistTab) => `checklist-tab-${tab}`;

export function getTabCounts(
  summary: ChecklistSummary,
): Record<ChecklistTab, number> {
  return {
    all: summary.totalItems,
    claimed: summary.claimedItemCount,
    unclaimed: summary.unclaimedItemCount,
    mine: summary.myClaimedItemCount,
    personal: summary.personalItemCount,
  };
}

export function withoutChecklistItem(
  checklist: Checklist,
  itemId: string,
): Checklist {
  const target = checklist.items.find((item) => item.id === itemId);
  if (!target) return checklist;

  const items = checklist.items.filter((item) => item.id !== itemId);
  const groupItemCount = items.filter((item) => item.type === 'GROUP').length;
  const personalItemCount = items.length - groupItemCount;
  const claimedItemCount = items.filter(
    (item) => item.type === 'GROUP' && item.assignee !== null,
  ).length;
  const unclaimedItemCount = groupItemCount - claimedItemCount;
  const myClaimedItemCount = items.filter(
    (item) =>
      item.type === 'GROUP' &&
      item.assignee?.memberId === checklist.viewerMemberId,
  ).length;

  const releasedMemberId = target.assignee?.memberId;
  const memberClaims = releasedMemberId
    ? checklist.memberClaims.map((member) =>
        member.memberId === releasedMemberId
          ? {
              ...member,
              claimedItemCount: Math.max(0, member.claimedItemCount - 1),
            }
          : member,
      )
    : checklist.memberClaims;

  return {
    ...checklist,
    items,
    memberClaims,
    summary: {
      totalItems: items.length,
      groupItemCount,
      personalItemCount,
      claimedItemCount,
      unclaimedItemCount,
      myClaimedItemCount,
      progressPercent:
        groupItemCount > 0
          ? Math.round((claimedItemCount / groupItemCount) * 100)
          : 0,
    },
  };
}

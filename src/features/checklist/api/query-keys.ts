export const checklistKeys = {
  all: ['checklist'] as const,
  // Covers the checklist for all viewers, plus mutations for the group.
  group: (groupId: string) => [...checklistKeys.all, groupId] as const,
  detail: (groupId: string, viewerUserId: string) =>
    [...checklistKeys.group(groupId), 'detail', viewerUserId] as const,
  completion: (groupId: string, viewerUserId: string, itemId: string) =>
    [
      ...checklistKeys.group(groupId),
      'completion',
      viewerUserId,
      itemId,
    ] as const,
};

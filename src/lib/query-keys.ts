export const ROOT_QUERY_KEYS = {
  groups: ['groups'] as const,
  friends: ['friends'] as const,
  dong: ['dong'] as const,
  dongGroup: (groupId: string) => ['dong', groupId] as const,
  assistant: ['assistant'] as const,
  assistantGroup: (groupId: string) => ['assistant', groupId] as const,
  checklistGroup: (groupId: string) => ['checklist', groupId] as const,
} as const;

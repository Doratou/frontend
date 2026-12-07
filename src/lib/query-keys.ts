export const ROOT_QUERY_KEYS = {
  groups: ['groups'] as const,
  friends: ['friends'] as const,
  dong: ['dong'] as const,
  dongGroup: (groupId: string) => ['dong', groupId] as const,
} as const;

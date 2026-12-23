export const ROOT_QUERY_KEYS = {
  groups: ['groups'] as const,
  groupInvitations: ['groups', 'invitations'] as const,
  groupLists: ['groups', 'list'] as const,
  groupFriends: ['groups', 'friends'] as const,
  groupCoverBlob: (attachmentId: string) =>
    ['groups', 'cover-blob', attachmentId] as const,
  groupSettings: (groupId: string) =>
    ['groups', 'detail', groupId, 'settings'] as const,
  groupMembers: (groupId: string) =>
    ['groups', 'detail', groupId, 'members'] as const,
  friends: ['friends'] as const,
  dong: ['dong'] as const,
  dongGroup: (groupId: string) => ['dong', groupId] as const,
  dongOverview: (groupId: string) => ['dong', groupId, 'overview'] as const,
  dongSettlements: (groupId: string) =>
    ['dong', groupId, 'settlements'] as const,
  assistant: ['assistant'] as const,
  assistantGroup: (groupId: string) => ['assistant', groupId] as const,
  assistantSuggestions: (groupId: string) =>
    ['assistant', groupId, 'suggestions'] as const,
  assistantSuggestion: (groupId: string) =>
    ['assistant', groupId, 'suggestion'] as const,
  checklistGroup: (groupId: string) => ['checklist', groupId] as const,
  gallery: ['gallery'] as const,
  galleryGroup: (groupId: string) => ['gallery', groupId] as const,
  premium: ['premium'] as const,
  premiumGroup: (groupId: string) => ['premium', groupId] as const,
  wallet: ['wallet'] as const,
  profile: ['profile'] as const,
  telegram: ['telegram'] as const,
  notificationPreferences: ['notifications', 'preferences'] as const,
} as const;

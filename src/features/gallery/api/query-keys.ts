export const galleryKeys = {
  all: ['gallery'] as const,
  attachments: (groupId: string) =>
    [...galleryKeys.all, 'attachments', groupId] as const,
  members: (groupId: string) =>
    [...galleryKeys.all, 'members', groupId] as const,
};

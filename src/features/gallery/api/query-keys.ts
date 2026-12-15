export const galleryKeys = {
  all: ['gallery'] as const,
  attachments: (groupId: string) =>
    [...galleryKeys.all, 'attachments', groupId] as const,
};

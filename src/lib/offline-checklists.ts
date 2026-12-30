import settings from './offline-settings.json';

export type OfflineChecklistState = keyof typeof settings.states;

export interface OfflineChecklist {
  groupId: string;
  title: string;
  savedAt: number;
  truncated: boolean;
  items: { title: string; state: OfflineChecklistState }[];
}

interface SavedChecklists {
  ownerId: string;
  groups: OfflineChecklist[];
}

function getOwnerId(): string | undefined {
  const session = JSON.parse(
    localStorage.getItem(settings.authKey) ?? 'null',
  ) as {
    state?: {
      status?: string;
      user?: { id?: string };
      tokens?: { refreshTokenExpiresAt?: number };
    };
  } | null;
  const state = session?.state;
  return state?.status === 'authenticated' &&
    (state.tokens?.refreshTokenExpiresAt ?? 0) > Date.now()
    ? state?.user?.id
    : undefined;
}

function getStored(): SavedChecklists | null {
  let cached: SavedChecklists | null;
  try {
    cached = JSON.parse(
      localStorage.getItem(settings.checklistKey) ?? 'null',
    ) as SavedChecklists | null;
  } catch {
    return null;
  }
  if (
    !cached ||
    !Array.isArray(cached.groups) ||
    cached.ownerId !== getOwnerId()
  ) {
    return null;
  }
  const now = Date.now();
  cached.groups = cached.groups.filter(
    (group) =>
      typeof group?.savedAt === 'number' &&
      group.savedAt <= now &&
      group.savedAt > now - settings.maxAgeMs &&
      Array.isArray(group.items),
  );
  return cached;
}

export function saveOfflineChecklist(
  ownerId: string,
  checklist: Pick<OfflineChecklist, 'groupId' | 'title' | 'items'>,
) {
  try {
    if (!ownerId || ownerId !== getOwnerId()) return;
    const groups = getStored()?.groups ?? [];
    const saved: OfflineChecklist = {
      groupId: checklist.groupId,
      title: (
        checklist.title ||
        groups.find((group) => group.groupId === checklist.groupId)?.title ||
        ''
      ).slice(0, settings.maxTextLength),
      savedAt: Date.now(),
      truncated: checklist.items.length > settings.maxItems,
      items: checklist.items
        .slice(0, settings.maxItems)
        .map(({ title, state }) => ({
          title: title.slice(0, settings.maxTextLength),
          state,
        })),
    };
    localStorage.setItem(
      settings.checklistKey,
      JSON.stringify({
        ownerId,
        groups: [
          saved,
          ...groups.filter((group) => group.groupId !== saved.groupId),
        ].slice(0, settings.maxGroups),
      }),
    );
  } catch {
    // A failed local write must not fail an otherwise successful online request.
  }
}

export function readOfflineChecklist(groupId: string) {
  try {
    return getStored()?.groups.find((group) => group.groupId === groupId);
  } catch {
    return undefined;
  }
}

export function forgetOfflineChecklist(groupId: string, ownerId?: string) {
  try {
    const cached = getStored();
    if (!cached || (ownerId && cached.ownerId !== ownerId)) return;
    cached.groups = cached.groups.filter((group) => group.groupId !== groupId);
    localStorage.setItem(settings.checklistKey, JSON.stringify(cached));
  } catch {
    // Storage may be unavailable.
  }
}

export function clearOfflineChecklists() {
  try {
    localStorage.removeItem(settings.checklistKey);
  } catch {
    // Storage may be unavailable.
  }
}

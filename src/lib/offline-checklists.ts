import { getAuthenticatedOwnerId } from './offline-session';
import settings from './offline-settings.json';

export type OfflineChecklistState = keyof typeof settings.states;
export type OfflineChecklistKind = 'GROUP' | 'PERSONAL';

export interface OfflineChecklistItem {
  title: string;
  state: OfflineChecklistState;
  mine?: boolean;
  kind?: OfflineChecklistKind;
}

export interface OfflineChecklist {
  groupId: string;
  title: string;
  savedAt: number;
  truncated: boolean;
  items: OfflineChecklistItem[];
}

interface SavedChecklists {
  ownerId: string;
  groups: OfflineChecklist[];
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
    cached.ownerId !== getAuthenticatedOwnerId()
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
    if (!ownerId || ownerId !== getAuthenticatedOwnerId()) return;
    const groups = getStored()?.groups ?? [];
    const prioritizedItems = [...checklist.items].sort((a, b) => {
      const aMine = a.mine ? 1 : 0;
      const bMine = b.mine ? 1 : 0;
      return bMine - aMine;
    });
    const saved: OfflineChecklist = {
      groupId: checklist.groupId,
      title: (
        checklist.title ||
        groups.find((group) => group.groupId === checklist.groupId)?.title ||
        ''
      ).slice(0, settings.maxTextLength),
      savedAt: Date.now(),
      truncated: prioritizedItems.length > settings.maxItems,
      items: prioritizedItems
        .slice(0, settings.maxItems)
        .map(({ title, state, mine, kind }) => ({
          title: title.slice(0, settings.maxTextLength),
          state,
          ...(typeof mine === 'boolean' ? { mine } : {}),
          ...(kind === 'GROUP' || kind === 'PERSONAL' ? { kind } : {}),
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

export function clearOfflineChecklists(ownerId?: string) {
  try {
    if (ownerId) {
      const saved = JSON.parse(
        localStorage.getItem(settings.checklistKey) ?? 'null',
      ) as SavedChecklists | null;
      if (saved?.ownerId !== ownerId) return;
    }
    localStorage.removeItem(settings.checklistKey);
  } catch {
    // Storage may be unavailable.
  }
}

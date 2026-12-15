import { create } from 'zustand';

export type GroupEntryPhase = 'idle' | 'entering' | 'bridging' | 'revealing';
export type GroupEntryMode = 'enter' | 'settle' | 'memories';

export interface PortalOrigin {
  x: number;
  y: number;
}

export interface GroupEntryPreview {
  id: string;
  title: string;
  description: string;
  plan: 'NORMAL' | 'PREMIUM';
  status: 'ACTIVE' | 'SETTLING' | 'ARCHIVED';
  memberCount: number;
  photoSrc?: string;
  coverAttachmentId?: string;
  bannerSrc?: string;
  creatorName?: string;
  creatorAvatarSrc?: string;
  dateRangeLabel?: string;
}

export interface GroupEntryStore {
  phase: GroupEntryPhase;
  mode: GroupEntryMode;
  targetGroup: GroupEntryPreview | null;
  origin: PortalOrigin | null;
  arrivedGroupId: string | null;
  destinationMountedGroupId: string | null;
  commitNavigation: (() => void) | null;
  beginEntry: (params: {
    group: GroupEntryPreview;
    mode?: GroupEntryMode;
    origin?: PortalOrigin;
    commitNavigation: () => void;
  }) => boolean;
  enterBridgingPhase: () => void;
  markDestinationMounted: (groupId: string) => void;
  enterRevealPhase: () => void;
  finishReveal: () => void;
  clearArrived: () => void;
  reset: () => void;
}

export function getViewportCenterOrigin(): PortalOrigin {
  if (typeof window === 'undefined') {
    return { x: 0, y: 0 };
  }
  return {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  };
}

export function getPortalOriginFromEvent(
  event?: {
    clientX: number;
    clientY: number;
    currentTarget: HTMLElement;
  },
  fallbackElement?: HTMLElement | null,
): PortalOrigin {
  if (event && (event.clientX > 0 || event.clientY > 0)) {
    return { x: event.clientX, y: event.clientY };
  }

  const element = event?.currentTarget ?? fallbackElement;
  if (element) {
    const rect = element.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
  }

  return getViewportCenterOrigin();
}

export const useGroupEntryStore = create<GroupEntryStore>((set, get) => ({
  phase: 'idle',
  mode: 'enter',
  targetGroup: null,
  origin: null,
  arrivedGroupId: null,
  destinationMountedGroupId: null,
  commitNavigation: null,

  beginEntry: ({ group, mode = 'enter', origin, commitNavigation }) => {
    if (get().phase !== 'idle') {
      return false;
    }

    set({
      phase: 'entering',
      mode,
      targetGroup: group,
      origin: origin ?? getViewportCenterOrigin(),
      arrivedGroupId: null,
      destinationMountedGroupId: null,
      commitNavigation,
    });
    return true;
  },

  enterBridgingPhase: () => {
    const { phase, commitNavigation, targetGroup } = get();
    if (phase !== 'entering') return;

    set({
      phase: 'bridging',
      arrivedGroupId: targetGroup?.id ?? null,
      commitNavigation: null,
    });
    commitNavigation?.();
  },

  markDestinationMounted: (groupId) => {
    const { phase, arrivedGroupId } = get();
    if (phase === 'idle') return;
    if (arrivedGroupId !== null && arrivedGroupId !== groupId) return;
    if (get().destinationMountedGroupId === groupId) return;

    set({ destinationMountedGroupId: groupId });
  },

  enterRevealPhase: () => {
    const { phase } = get();
    if (phase !== 'bridging' && phase !== 'entering') return;

    set({ phase: 'revealing' });
  },

  finishReveal: () => {
    if (get().phase === 'idle') return;
    set({
      phase: 'idle',
      targetGroup: null,
      origin: null,
      destinationMountedGroupId: null,
      commitNavigation: null,
    });
  },

  clearArrived: () => {
    if (
      get().arrivedGroupId !== null ||
      get().destinationMountedGroupId !== null
    ) {
      set({
        arrivedGroupId: null,
        destinationMountedGroupId: null,
      });
    }
  },

  reset: () => {
    set({
      phase: 'idle',
      mode: 'enter',
      targetGroup: null,
      origin: null,
      arrivedGroupId: null,
      destinationMountedGroupId: null,
      commitNavigation: null,
    });
  },
}));

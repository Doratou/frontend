import { useCallback, useSyncExternalStore } from 'react';
import bannerCamping from '@/assets/group/banner.webp';
import bannerCabin from '@/assets/group/banner-cabin.webp';
import bannerLake from '@/assets/group/banner-lake.webp';
import bannerLighthouse from '@/assets/group/banner-lighthouse.webp';
import bannerWaterfall from '@/assets/group/banner-waterfall.webp';

export type GroupBannerPresetId =
  'camping' | 'lighthouse' | 'lake' | 'cabin' | 'waterfall';

export interface GroupBannerPreset {
  id: GroupBannerPresetId;
  label: string;
  src: string;
}

export const DEFAULT_GROUP_BANNER_ID: GroupBannerPresetId = 'camping';

export const GROUP_BANNER_PRESETS: readonly GroupBannerPreset[] = [
  { id: 'camping', label: 'طبیعت و کمپینگ', src: bannerCamping },
  { id: 'lighthouse', label: 'فانوس دریایی', src: bannerLighthouse },
  { id: 'lake', label: 'دریاچه و قایق', src: bannerLake },
  { id: 'cabin', label: 'کلبه و پل چوبی', src: bannerCabin },
  { id: 'waterfall', label: 'آبشار و کوهستان', src: bannerWaterfall },
];

const STORAGE_PREFIX = 'dorato:group-banner:';
const BANNER_EVENT = 'dorato:group-banner-change';
const VALID_IDS = new Set<string>(GROUP_BANNER_PRESETS.map((p) => p.id));

function readStoredBannerId(groupId: string): GroupBannerPresetId {
  if (!groupId || typeof window === 'undefined') return DEFAULT_GROUP_BANNER_ID;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${groupId}`);
    if (raw && VALID_IDS.has(raw)) {
      return raw as GroupBannerPresetId;
    }
  } catch {
    // Ignore storage access errors (e.g. private browsing).
  }
  return DEFAULT_GROUP_BANNER_ID;
}

function writeStoredBannerId(groupId: string, id: GroupBannerPresetId): void {
  if (!groupId || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${groupId}`, id);
  } catch {
    // Ignore storage write errors.
  }
  window.dispatchEvent(new CustomEvent(BANNER_EVENT, { detail: { groupId } }));
}

function subscribeBanner(
  groupId: string,
  onStoreChange: () => void,
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handleCustom = (event: Event) => {
    const detail = (event as CustomEvent<{ groupId?: string }>).detail;
    if (!detail?.groupId || detail.groupId === groupId) {
      onStoreChange();
    }
  };
  const handleStorage = (event: StorageEvent) => {
    if (event.key === `${STORAGE_PREFIX}${groupId}` || event.key === null) {
      onStoreChange();
    }
  };
  window.addEventListener(BANNER_EVENT, handleCustom);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(BANNER_EVENT, handleCustom);
    window.removeEventListener('storage', handleStorage);
  };
}

export function getGroupBannerSrc(id: GroupBannerPresetId): string {
  return (
    GROUP_BANNER_PRESETS.find((preset) => preset.id === id)?.src ??
    bannerCamping
  );
}

export function useGroupBanner(groupId: string) {
  const subscribe = useCallback(
    (onStoreChange: () => void) => subscribeBanner(groupId, onStoreChange),
    [groupId],
  );
  const getSnapshot = useCallback(() => readStoredBannerId(groupId), [groupId]);

  const bannerId = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => DEFAULT_GROUP_BANNER_ID,
  );

  const setBannerId = useCallback(
    (nextId: GroupBannerPresetId) => {
      writeStoredBannerId(groupId, nextId);
    },
    [groupId],
  );

  return {
    bannerId,
    bannerSrc: getGroupBannerSrc(bannerId),
    setBannerId,
  };
}

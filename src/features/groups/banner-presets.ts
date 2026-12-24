import { useCallback, useSyncExternalStore } from 'react';
import bannerArcs from '@/assets/group/banner-arcs.jpg';
import bannerArcsMobile from '@/assets/group/banner-arcs-mobile.jpg';
import bannerBotanical from '@/assets/group/banner-botanical.jpg';
import bannerBotanicalMobile from '@/assets/group/banner-botanical-mobile.jpg';
import bannerGeometric from '@/assets/group/banner-geometric.jpg';
import bannerGeometricMobile from '@/assets/group/banner-geometric-mobile.jpg';
import bannerMintWaves from '@/assets/group/banner-mint-waves.jpg';
import bannerTopographic from '@/assets/group/banner-topographic.jpg';
import bannerTopographicMobile from '@/assets/group/banner-topographic-mobile.svg';

export type GroupBannerPresetId =
  'mint-waves' | 'arcs' | 'geometric' | 'botanical' | 'topographic';

export interface GroupBannerPreset {
  id: GroupBannerPresetId;
  label: string;
  src: string;
  mobileSrc?: string;
}

export const DEFAULT_GROUP_BANNER_ID: GroupBannerPresetId = 'mint-waves';

export const GROUP_BANNER_PRESETS: readonly GroupBannerPreset[] = [
  { id: 'mint-waves', label: 'موج‌های نعنایی', src: bannerMintWaves },
  {
    id: 'arcs',
    label: 'قوس و نقاط',
    src: bannerArcs,
    mobileSrc: bannerArcsMobile,
  },
  {
    id: 'geometric',
    label: 'هندسه مدرن',
    src: bannerGeometric,
    mobileSrc: bannerGeometricMobile,
  },
  {
    id: 'botanical',
    label: 'برگ و خطوط',
    src: bannerBotanical,
    mobileSrc: bannerBotanicalMobile,
  },
  {
    id: 'topographic',
    label: 'خطوط توپوگرافی',
    src: bannerTopographic,
    mobileSrc: bannerTopographicMobile,
  },
];

const STORAGE_PREFIX = 'dorato:group-banner:';
const BANNER_EVENT = 'dorato:group-banner-change';
const VALID_IDS = new Set<string>(GROUP_BANNER_PRESETS.map((p) => p.id));

function readStoredBannerId(groupId: string): GroupBannerPresetId | null {
  if (!groupId || typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${groupId}`);
    if (raw && VALID_IDS.has(raw)) {
      return raw as GroupBannerPresetId;
    }
  } catch {
    // Ignore storage access errors (e.g. private browsing).
  }
  return null;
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
    bannerMintWaves
  );
}

export function getGroupMobileBannerSrc(id: GroupBannerPresetId): string {
  const preset = GROUP_BANNER_PRESETS.find((p) => p.id === id);
  return preset?.mobileSrc ?? preset?.src ?? bannerMintWaves;
}

export function useGroupBanner(groupId: string) {
  const subscribe = useCallback(
    (onStoreChange: () => void) => subscribeBanner(groupId, onStoreChange),
    [groupId],
  );
  const getSnapshot = useCallback(() => readStoredBannerId(groupId), [groupId]);

  const savedBannerId = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => null,
  );
  const bannerId = savedBannerId ?? DEFAULT_GROUP_BANNER_ID;

  const setBannerId = useCallback(
    (nextId: GroupBannerPresetId) => {
      writeStoredBannerId(groupId, nextId);
    },
    [groupId],
  );

  return {
    bannerId,
    hasSavedBanner: savedBannerId !== null,
    bannerSrc: getGroupBannerSrc(bannerId),
    mobileBannerSrc: getGroupMobileBannerSrc(bannerId),
    setBannerId,
  };
}

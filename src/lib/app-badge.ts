type BadgingNavigator = Navigator & {
  setAppBadge?: (count?: number) => Promise<void>;
  clearAppBadge?: () => Promise<void>;
};

export function setAppBadge(count: number | null | undefined) {
  if (typeof navigator === 'undefined') return;
  const nav = navigator as BadgingNavigator;
  if (typeof nav.setAppBadge !== 'function') return;

  const normalized =
    typeof count === 'number' && Number.isFinite(count) && count > 0
      ? Math.min(99, Math.floor(count))
      : 0;

  if (normalized > 0) {
    void nav.setAppBadge(normalized).catch(() => {});
  } else if (typeof nav.clearAppBadge === 'function') {
    void nav.clearAppBadge().catch(() => {});
  }
}

export function clearAppBadge() {
  if (typeof navigator === 'undefined') return;
  const nav = navigator as BadgingNavigator;
  if (typeof nav.clearAppBadge === 'function') {
    void nav.clearAppBadge().catch(() => {});
  }
}

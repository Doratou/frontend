import { useEffect } from 'react';

/**
 * Keeps the device screen awake while `active` is true (for example during a
 * live lottery draw). Re-acquires automatically when returning to the tab.
 */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (
      !active ||
      typeof navigator === 'undefined' ||
      typeof navigator.wakeLock?.request !== 'function'
    ) {
      return;
    }

    let cancelled = false;
    let sentinel: WakeLockSentinel | null = null;

    async function requestLock() {
      if (cancelled || document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (cancelled) {
          void next.release().catch(() => {});
        } else {
          sentinel = next;
        }
      } catch {
        // Battery saver or browser policy may deny wake lock silently.
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === 'visible') {
        void requestLock();
      }
    }

    void requestLock();
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (sentinel) {
        void sentinel.release().catch(() => {});
        sentinel = null;
      }
    };
  }, [active]);
}

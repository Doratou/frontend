/**
 * Locks standalone phone viewports to portrait while leaving tablets and
 * desktop windows free to rotate.
 */
export function lockPhoneOrientation() {
  if (typeof window === 'undefined') return;
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches;
  const shortestSide = Math.min(window.screen.width, window.screen.height);
  const isPhone = shortestSide > 0 && shortestSide < 600;
  if (!isStandalone || !isPhone) return;

  const orientation = window.screen.orientation as
    | (ScreenOrientation & { lock?: (mode: string) => Promise<void> })
    | undefined;
  if (typeof orientation?.lock !== 'function') return;

  void orientation.lock('portrait').catch(() => {
    // Some browsers/TWA contexts ignore lock requests outside fullscreen.
  });
}

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';

interface UseBottomSheetDragOptions {
  /** Controlled open state of the dialog so snap state resets cleanly across opens. */
  open?: boolean;
  /** Called on swipe-down dismiss when `minimizable` is false. */
  onClose?: () => void;
  /** When true, dragging down snaps the sheet to a bottom peek bar without closing. */
  minimizable?: boolean;
  /** Minimum drag distance (px) required to switch snap state on release. */
  snapDistance?: number;
  /** Minimum release velocity (px/ms) required to switch snap state on flick. */
  snapVelocity?: number;
  /** Fallback peek height (px) before the header element is measured. */
  fallbackPeekHeight?: number;
  /** Only enable dragging below this media query (default: mobile `< 768px`). */
  mediaQuery?: string;
}

interface Sample {
  y: number;
  t: number;
}

const SNAP_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const SNAP_DURATION_MS = 280;
const VELOCITY_WINDOW_MS = 110;
const TAP_SLOP_PX = 6;

/**
 * High-performance, 1:1 pointer-driven bottom sheet drag controller.
 *
 * Uses `window`-level pointer listeners (no `setPointerCapture`) so taps on
 * header buttons (close `X`, back) are never swallowed and pointers can never
 * get stuck. Updates `popupRef.style.transform` and `backdropRef.style.opacity`
 * directly per frame for 60/120fps tracking on mobile devices.
 */
export function useBottomSheetDrag({
  open,
  onClose,
  minimizable = false,
  snapDistance = 72,
  snapVelocity = 0.38,
  fallbackPeekHeight = 76,
  mediaQuery = '(max-width: 767px)',
}: UseBottomSheetDragOptions = {}) {
  const popupRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);

  const [isMinimized, setIsMinimized] = useState(false);
  const [prevOpen, setPrevOpen] = useState(open);

  const isMinimizedRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const startYRef = useRef(0);
  const baseOffsetRef = useRef(0);
  const currentOffsetRef = useRef(0);
  const maxOffsetRef = useRef(0);
  const didDragRef = useRef(false);
  const samplesRef = useRef<Sample[]>([]);
  const settleTimerRef = useRef<number | null>(null);
  const cleanupListenersRef = useRef<(() => void) | null>(null);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open === true && isMinimized) {
      setIsMinimized(false);
    }
  }

  const isMobileViewport = useCallback(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(mediaQuery).matches;
  }, [mediaQuery]);

  const measureMaxOffset = useCallback(() => {
    const popup = popupRef.current;
    if (!popup) return 0;
    const popupHeight = popup.getBoundingClientRect().height;
    const headerHeight =
      headerRef.current?.getBoundingClientRect().height ?? fallbackPeekHeight;
    return Math.max(0, Math.round(popupHeight - headerHeight));
  }, [fallbackPeekHeight]);

  const clearSettleTimer = useCallback(() => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  const detachWindowListeners = useCallback(() => {
    cleanupListenersRef.current?.();
    cleanupListenersRef.current = null;
    activePointerIdRef.current = null;
  }, []);

  const applyFrame = useCallback(
    (offset: number, animate: boolean) => {
      const popup = popupRef.current;
      const backdrop = backdropRef.current;
      const popupHeight = popup?.getBoundingClientRect().height ?? 0;
      const fadeDistance = minimizable
        ? maxOffsetRef.current || measureMaxOffset()
        : popupHeight || maxOffsetRef.current || measureMaxOffset();

      if (popup) {
        popup.style.transition = animate
          ? `transform ${SNAP_DURATION_MS}ms ${SNAP_EASING}`
          : 'none';
        popup.style.transform =
          offset === 0 ? '' : `translate3d(0, ${offset}px, 0)`;
      }

      if (backdrop && fadeDistance > 0) {
        const progress = Math.min(1, Math.max(0, 1 - offset / fadeDistance));
        backdrop.style.transition = animate
          ? `opacity ${SNAP_DURATION_MS}ms ${SNAP_EASING}`
          : 'none';
        backdrop.style.opacity =
          offset === 0 ? '' : String(progress.toFixed(3));
      }
    },
    [measureMaxOffset, minimizable],
  );

  const clearInlineStyles = useCallback(() => {
    const popup = popupRef.current;
    const backdrop = backdropRef.current;
    if (popup) {
      popup.style.transition = '';
      popup.style.transform = '';
      popup.style.opacity = '';
      popup.style.pointerEvents = '';
      const portalRoot = popup.parentElement;
      if (portalRoot) {
        for (const overlay of portalRoot.querySelectorAll<HTMLElement>(
          '[role="presentation"]',
        )) {
          overlay.style.pointerEvents = '';
        }
      }
    }
    if (backdrop) {
      backdrop.style.transition = '';
      backdrop.style.opacity = '';
      backdrop.style.pointerEvents = '';
    }
  }, []);

  const snapTo = useCallback(
    (nextMinimized: boolean) => {
      clearSettleTimer();
      const maxOffset = measureMaxOffset();
      maxOffsetRef.current = maxOffset;
      const target = nextMinimized ? maxOffset : 0;

      currentOffsetRef.current = target;
      isMinimizedRef.current = nextMinimized;
      applyFrame(target, true);
      setIsMinimized(nextMinimized);

      settleTimerRef.current = window.setTimeout(() => {
        settleTimerRef.current = null;
        if (popupRef.current) {
          popupRef.current.style.transition = '';
          if (!nextMinimized) {
            popupRef.current.style.transform = '';
          }
        }
        if (backdropRef.current) {
          backdropRef.current.style.transition = '';
          if (!nextMinimized) {
            backdropRef.current.style.opacity = '';
          }
        }
      }, SNAP_DURATION_MS + 20);
    },
    [applyFrame, clearSettleTimer, measureMaxOffset],
  );

  const resetSnap = useCallback(() => {
    detachWindowListeners();
    clearSettleTimer();
    didDragRef.current = false;
    samplesRef.current = [];
    currentOffsetRef.current = 0;
    baseOffsetRef.current = 0;
    isMinimizedRef.current = false;
    setIsMinimized(false);
    clearInlineStyles();
  }, [clearInlineStyles, clearSettleTimer, detachWindowListeners]);

  // Automatically reset inline styles & minimized state whenever the dialog opens fresh.
  useEffect(() => {
    if (open === true) {
      detachWindowListeners();
      clearSettleTimer();
      didDragRef.current = false;
      samplesRef.current = [];
      currentOffsetRef.current = 0;
      baseOffsetRef.current = 0;
      isMinimizedRef.current = false;
      clearInlineStyles();
    } else if (open === false) {
      // Detach any active drag immediately when closing, keeping the element parked
      // where it is until Base UI finishes unmounting it (so it never jumps back up).
      detachWindowListeners();
      clearSettleTimer();
    }
    return undefined;
  }, [open, clearInlineStyles, clearSettleTimer, detachWindowListeners]);

  // Keep minimized offset accurate if viewport resizes.
  useEffect(() => {
    if (!isMinimized) return;
    const syncOffset = () => {
      if (activePointerIdRef.current !== null) return;
      if (!isMobileViewport()) {
        resetSnap();
        return;
      }
      const nextMax = measureMaxOffset();
      maxOffsetRef.current = nextMax;
      if (popupRef.current) {
        popupRef.current.style.transform = `translate3d(0, ${nextMax}px, 0)`;
      }
    };
    window.addEventListener('resize', syncOffset);
    return () => window.removeEventListener('resize', syncOffset);
  }, [isMinimized, isMobileViewport, measureMaxOffset, resetSnap]);

  useEffect(
    () => () => {
      detachWindowListeners();
      clearSettleTimer();
    },
    [clearSettleTimer, detachWindowListeners],
  );

  const computeVelocity = () => {
    const samples = samplesRef.current;
    const last = samples[samples.length - 1];
    let first = samples[0];
    if (!last || !first || samples.length < 2) return 0;
    const cutoff = last.t - VELOCITY_WINDOW_MS;
    for (let i = samples.length - 2; i >= 0; i -= 1) {
      const candidate = samples[i];
      if (!candidate) continue;
      first = candidate;
      if (candidate.t <= cutoff) break;
    }
    const dt = Math.max(1, last.t - first.t);
    return (last.y - first.y) / dt;
  };

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (!event.isPrimary) return;
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      if (!isMobileViewport()) return;
      const target = event.target as HTMLElement | null;
      if (
        target?.closest('button, a, input, textarea, select, [role="button"]')
      ) {
        return;
      }

      // Avoid moving focus from the form to the dialog during a mouse drag.
      if (event.pointerType === 'mouse') event.preventDefault();

      // Clean up any stale gesture before starting a new one.
      detachWindowListeners();
      clearSettleTimer();

      const pointerId = event.pointerId;
      const maxOffset = measureMaxOffset();
      maxOffsetRef.current = maxOffset;

      const base = isMinimizedRef.current ? maxOffset : 0;
      baseOffsetRef.current = base;
      currentOffsetRef.current = base;
      startYRef.current = event.clientY;
      didDragRef.current = false;
      samplesRef.current = [{ y: event.clientY, t: performance.now() }];
      activePointerIdRef.current = pointerId;

      const handleMove = (moveEvent: PointerEvent) => {
        if (activePointerIdRef.current !== moveEvent.pointerId) return;

        const rawDelta = moveEvent.clientY - startYRef.current;
        if (!didDragRef.current) {
          if (Math.abs(rawDelta) <= TAP_SLOP_PX) return;
          didDragRef.current = true;
          if (popupRef.current) popupRef.current.style.transition = 'none';
          if (backdropRef.current)
            backdropRef.current.style.transition = 'none';
        }

        const samples = samplesRef.current;
        samples.push({ y: moveEvent.clientY, t: performance.now() });
        while (samples.length > 10) {
          samples.shift();
        }

        const currentMax = maxOffsetRef.current;
        const rawOffset = baseOffsetRef.current + rawDelta;
        let clampedOffset = rawOffset;
        if (rawOffset < 0) {
          clampedOffset = rawOffset * 0.16;
        } else if (minimizable && rawOffset > currentMax) {
          clampedOffset = currentMax + (rawOffset - currentMax) * 0.16;
        }

        currentOffsetRef.current = clampedOffset;
        applyFrame(clampedOffset, false);
      };

      const handleCancel = () => {
        if (activePointerIdRef.current === null) return;
        detachWindowListeners();
        didDragRef.current = false;
        samplesRef.current = [];
        snapTo(minimizable ? isMinimizedRef.current : false);
      };

      const handleEnd = (endEvent: PointerEvent) => {
        if (activePointerIdRef.current !== endEvent.pointerId) return;
        if (endEvent.type === 'pointercancel') {
          handleCancel();
          return;
        }
        detachWindowListeners();

        const wasDrag = didDragRef.current;
        didDragRef.current = false;

        const delta = currentOffsetRef.current - baseOffsetRef.current;
        const velocity = computeVelocity();
        samplesRef.current = [];

        if (!wasDrag) {
          if (minimizable && isMinimizedRef.current) {
            snapTo(false);
          }
          return;
        }

        if (minimizable) {
          if (isMinimizedRef.current) {
            const shouldExpand =
              delta < -snapDistance ||
              (delta < -20 && velocity < -snapVelocity);
            snapTo(!shouldExpand);
          } else {
            const shouldMinimize =
              delta > snapDistance || (delta > 24 && velocity > snapVelocity);
            snapTo(shouldMinimize);
          }
          return;
        }

        const popupHeight =
          popupRef.current?.getBoundingClientRect().height ?? 0;
        // Close only when dragged past half the sheet height (or a strong downward
        // flick well past a quarter of the sheet); otherwise spring back up.
        const closeThreshold =
          popupHeight > 0 ? popupHeight * 0.5 : snapDistance;
        const flickThreshold =
          popupHeight > 0 ? popupHeight * 0.28 : snapDistance * 0.5;
        const shouldClose =
          delta > closeThreshold ||
          (delta > flickThreshold && velocity > Math.max(snapVelocity, 0.75));
        if (shouldClose && popupRef.current) {
          const popup = popupRef.current;
          const backdrop = backdropRef.current;

          // Blur any focused input inside the sheet so focus & mobile keyboard release right away.
          const active = document.activeElement;
          if (active instanceof HTMLElement && popup.contains(active)) {
            active.blur();
          }

          // Immediately make the popup, custom backdrop, and Base UI's internal portal
          // backdrop click-through before React commits `open = false`, so even a 0ms tap
          // right after release hits the page behind instead of being swallowed.
          popup.style.pointerEvents = 'none';
          const portalRoot = popup.parentElement;
          if (portalRoot) {
            for (const overlay of portalRoot.querySelectorAll<HTMLElement>(
              '[role="presentation"]',
            )) {
              overlay.style.pointerEvents = 'none';
            }
          }
          // Keep the popup parked at the finger's exact release offset and hand off the
          // remaining exit slide to Base UI's CSS [data-ending-style] transition immediately.
          popup.style.transition = '';
          popup.style.transform = `translate3d(0, ${Math.max(0, currentOffsetRef.current)}px, 0)`;

          if (backdrop) {
            backdrop.style.pointerEvents = 'none';
            backdrop.style.transition =
              'opacity 200ms cubic-bezier(0.4, 0, 1, 1)';
            backdrop.style.opacity = '0';
          }

          // Close immediately (no setTimeout) so Base UI clears scroll lock, aria-hidden,
          // data-base-ui-inert, and focus guards on the very next commit.
          onClose?.();
        } else {
          snapTo(false);
        }
      };

      const handleTouchMove = (touchEvent: TouchEvent) => {
        // Once the sheet is dragging, prevent the browser from also treating
        // that gesture as scrolling and consuming the next tap.
        if (
          didDragRef.current &&
          touchEvent.touches.length === 1 &&
          touchEvent.cancelable
        ) {
          touchEvent.preventDefault();
        }
      };

      window.addEventListener('pointermove', handleMove, { passive: true });
      if (event.pointerType === 'touch') {
        window.addEventListener('touchmove', handleTouchMove, {
          passive: false,
        });
      }
      window.addEventListener('pointerup', handleEnd);
      window.addEventListener('pointercancel', handleEnd);
      window.addEventListener('blur', handleCancel);
      cleanupListenersRef.current = () => {
        window.removeEventListener('pointermove', handleMove);
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('pointerup', handleEnd);
        window.removeEventListener('pointercancel', handleEnd);
        window.removeEventListener('blur', handleCancel);
      };
    },
    [
      applyFrame,
      clearSettleTimer,
      detachWindowListeners,
      isMobileViewport,
      measureMaxOffset,
      minimizable,
      onClose,
      snapDistance,
      snapTo,
      snapVelocity,
    ],
  );

  const dragHandlers = { onPointerDown };

  return {
    popupRef,
    backdropRef,
    headerRef,
    dragHandlers,
    isMinimized,
    snapTo,
    resetSnap,
  };
}

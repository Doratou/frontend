import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
  icon?: ReactNode;
  domId?: string;
  controls?: string;
}

export interface SegmentedSwitchProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  tone?: 'secondary' | 'primary';
  mobileLayout?: 'scroll' | 'fill' | 'wrap';
  equalGrid?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  role?: 'tablist' | 'radiogroup';
  ariaLabel?: string;
  className?: string;
}

const TONE_INDICATOR_CLASSES = {
  secondary: 'bg-secondary-70 shadow-[0_2px_8px_rgba(0,115,103,0.24)]',
  primary: 'bg-primary-70 shadow-[0_2px_8px_rgba(58,53,135,0.26)]',
} as const;

const TONE_FALLBACK_CLASSES = {
  secondary:
    'group-not-data-[indicator-ready=true]/track:bg-secondary-70 group-not-data-[indicator-ready=true]/track:shadow-[0_2px_8px_rgba(0,115,103,0.24)]',
  primary:
    'group-not-data-[indicator-ready=true]/track:bg-primary-70 group-not-data-[indicator-ready=true]/track:shadow-[0_2px_8px_rgba(58,53,135,0.26)]',
} as const;

const PILL_TRANSITION =
  'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), width 240ms cubic-bezier(0.22, 1, 0.36, 1), height 240ms cubic-bezier(0.22, 1, 0.36, 1)';

function hideSegmentedIndicator(
  track: HTMLDivElement | null,
  indicator: HTMLSpanElement | null,
) {
  if (indicator) {
    indicator.style.opacity = '0';
  }
  if (track) {
    delete track.dataset.indicatorReady;
  }
}

function positionSegmentedIndicator(
  track: HTMLDivElement | null,
  indicator: HTMLSpanElement | null,
  target: HTMLButtonElement | null | undefined,
  animate: boolean,
  hasPositionedRef: React.RefObject<boolean>,
) {
  if (!track || !indicator) return;
  if (!target) {
    hideSegmentedIndicator(track, indicator);
    return;
  }

  const width = target.offsetWidth;
  const height = target.offsetHeight;
  if (width === 0 || height === 0) {
    hideSegmentedIndicator(track, indicator);
    return;
  }

  const x = target.offsetLeft;
  const y = target.offsetTop;
  const shouldAnimate = animate && hasPositionedRef.current;

  if (shouldAnimate && indicator.style.transition === 'none') {
    // Flush current position before enabling CSS transition after a resize snap.
    void indicator.offsetHeight;
  }

  indicator.style.transition = shouldAnimate ? PILL_TRANSITION : 'none';
  indicator.style.width = `${width}px`;
  indicator.style.height = `${height}px`;
  indicator.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  indicator.style.opacity = '1';
  track.dataset.indicatorReady = 'true';
  hasPositionedRef.current = true;
}

/**
 * Shared animated segmented switch with RTL keyboard navigation.
 * Uses local container-relative layout measurements (offsetLeft/offsetTop +
 * ResizeObserver) instead of viewport-global FLIP projection so ancestor modal
 * transforms, RTL scroll containers, and dynamic label counts never cause jumps.
 */
export function SegmentedSwitch<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  tone = 'secondary',
  mobileLayout = 'scroll',
  equalGrid = false,
  fullWidth = false,
  disabled = false,
  role = 'tablist',
  ariaLabel,
  className,
}: SegmentedSwitchProps<T>) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hasPositionedRef = useRef(false);
  const lastValueRef = useRef<T>(value);

  const isCompact = size === 'sm';
  const itemRole = role === 'radiogroup' ? 'radio' : 'tab';
  const activeIndex = options.findIndex((opt) => opt.id === value);
  const optionsKey = options.map((opt) => `${opt.id}:${opt.label}`).join('|');

  useLayoutEffect(() => {
    itemRefs.current.length = options.length;
    const valueChanged = lastValueRef.current !== value;
    lastValueRef.current = value;
    const target = activeIndex >= 0 ? itemRefs.current[activeIndex] : null;
    positionSegmentedIndicator(
      trackRef.current,
      indicatorRef.current,
      target,
      valueChanged,
      hasPositionedRef,
    );

    const scroller = scrollContainerRef.current;
    if (
      valueChanged &&
      target &&
      scroller &&
      scroller.scrollWidth > scroller.clientWidth + 1
    ) {
      const targetRect = target.getBoundingClientRect();
      const scrollerRect = scroller.getBoundingClientRect();
      const deltaLeft = targetRect.left - scrollerRect.left;
      const deltaRight = targetRect.right - scrollerRect.right;
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';

      if (deltaLeft < 0) {
        scroller.scrollBy({ left: deltaLeft - 8, behavior });
      } else if (deltaRight > 0) {
        scroller.scrollBy({ left: deltaRight + 8, behavior });
      }
    }
    // `options` is tracked via `optionsKey` so inline option arrays don't re-run layout on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    value,
    activeIndex,
    optionsKey,
    size,
    mobileLayout,
    equalGrid,
    fullWidth,
  ]);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;

    let rafId = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const target = activeIndex >= 0 ? itemRefs.current[activeIndex] : null;
        positionSegmentedIndicator(
          trackRef.current,
          indicatorRef.current,
          target,
          false,
          hasPositionedRef,
        );
      });
    });
    observer.observe(track);
    const activeTarget =
      activeIndex >= 0 ? itemRefs.current[activeIndex] : null;
    if (activeTarget) observer.observe(activeTarget);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [optionsKey, activeIndex]);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (options.length === 0) return;
    let nextIndex: number | null = null;
    const dirAttr = e.currentTarget.closest('[dir]')?.getAttribute('dir');
    const isRtl =
      dirAttr !== undefined && dirAttr !== null
        ? dirAttr === 'rtl'
        : document.documentElement.dir === 'rtl';
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const step = (e.key === 'ArrowLeft') === isRtl ? 1 : -1;
      nextIndex = (index + step + options.length) % options.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = options.length - 1;
    }
    if (nextIndex === null) return;
    e.preventDefault();
    const targetOpt = options[nextIndex];
    if (targetOpt) {
      onChange(targetOpt.id);
      itemRefs.current[nextIndex]?.focus();
    }
  };

  const stretchFull = equalGrid || fullWidth;
  const mobileFullOnly =
    !stretchFull && (mobileLayout === 'wrap' || mobileLayout === 'fill');

  return (
    <div
      ref={scrollContainerRef}
      className={cn(
        'flex items-center border border-neutral-20/90 bg-neutral-10/95 shadow-[inset_0_1px_2px_rgba(35,31,94,0.04)]',
        isCompact ? 'rounded-md p-1' : 'rounded-lg p-1 sm:p-1.5',
        stretchFull
          ? 'w-full'
          : mobileFullOnly
            ? 'w-full sm:w-fit sm:max-w-full sm:self-auto'
            : 'w-fit max-w-full [scrollbar-width:none] self-start overflow-x-auto [&::-webkit-scrollbar]:hidden',
        disabled && 'pointer-events-none opacity-60',
        className,
      )}
    >
      <div
        ref={trackRef}
        role={role}
        aria-orientation="horizontal"
        aria-label={ariaLabel}
        style={
          equalGrid
            ? {
                gridTemplateColumns: `repeat(${Math.max(options.length, 1)}, minmax(0, 1fr))`,
              }
            : undefined
        }
        className={cn(
          'group/track relative items-center',
          isCompact ? 'gap-0.5' : 'gap-0.5 sm:gap-1',
          equalGrid
            ? 'grid w-full text-center'
            : mobileLayout === 'wrap'
              ? cn(
                  'flex w-full flex-wrap justify-start sm:flex-nowrap',
                  fullWidth ? 'sm:flex sm:w-full' : 'sm:inline-flex sm:w-auto',
                )
              : mobileLayout === 'fill'
                ? cn(
                    'flex w-full justify-between',
                    fullWidth
                      ? 'sm:flex sm:w-full'
                      : 'sm:inline-flex sm:w-auto sm:justify-start',
                  )
                : fullWidth
                  ? 'flex w-full'
                  : 'inline-flex',
        )}
      >
        <span
          ref={indicatorRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className={cn(
            'pointer-events-none absolute top-0 left-0 motion-reduce:transition-none!',
            TONE_INDICATOR_CLASSES[tone],
            isCompact ? 'rounded-[7px]' : 'rounded-sm',
          )}
        />

        {options.map((opt, index) => {
          const isActive = opt.id === value;
          return (
            <button
              key={opt.id}
              id={opt.domId}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              type="button"
              role={itemRole}
              disabled={disabled}
              aria-selected={itemRole === 'tab' ? isActive : undefined}
              aria-checked={itemRole === 'radio' ? isActive : undefined}
              aria-controls={opt.controls}
              tabIndex={
                isActive || (activeIndex === -1 && index === 0) ? 0 : -1
              }
              onClick={() => {
                if (!isActive) onChange(opt.id);
              }}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                'relative z-10 inline-flex cursor-pointer items-center justify-center gap-1.5 leading-none font-bold whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed',
                isCompact
                  ? 'min-h-10 rounded-[7px] px-2.5 py-1.5 text-xs sm:min-h-0 sm:text-[11px]'
                  : 'min-h-11 rounded-sm px-3 py-1.5 text-xs sm:min-h-0 sm:px-3.5 sm:py-2 sm:text-button-sm',
                mobileLayout !== 'scroll' && 'flex-1',
                !fullWidth && mobileLayout !== 'scroll' && 'sm:flex-none',
                fullWidth && 'sm:flex-1',
                equalGrid && 'px-2 text-center',
                isActive
                  ? cn('text-white', TONE_FALLBACK_CLASSES[tone])
                  : 'text-neutral-60 hover:bg-card/75 hover:text-primary-80',
              )}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

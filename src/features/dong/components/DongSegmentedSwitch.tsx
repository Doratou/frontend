import { useId, useRef } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface DongSegmentedOption<T extends string> {
  id: T;
  label: string;
}

interface DongSegmentedSwitchProps<T extends string> {
  options: readonly DongSegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  mobileLayout?: 'scroll' | 'fill' | 'wrap';
  equalGrid?: boolean;
  ariaLabel?: string;
  className?: string;
}

/**
 * Animated segmented switch shared across Dong tabs, graph toggles,
 * list filters, and expense split selectors.
 */
export function DongSegmentedSwitch<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  mobileLayout = 'scroll',
  equalGrid = false,
  ariaLabel,
  className,
}: DongSegmentedSwitchProps<T>) {
  const switchId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const isCompact = size === 'sm';

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (options.length === 0) return;
    let nextIndex: number | null = null;
    // In RTL, ArrowLeft advances to the next tab and ArrowRight goes back.
    if (e.key === 'ArrowLeft') {
      nextIndex = (index + 1) % options.length;
    } else if (e.key === 'ArrowRight') {
      nextIndex = (index - 1 + options.length) % options.length;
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
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        role="tablist"
        aria-label={ariaLabel}
        style={
          equalGrid
            ? {
                gridTemplateColumns: `repeat(${Math.max(options.length, 1)}, minmax(0, 1fr))`,
              }
            : undefined
        }
        className={cn(
          'items-center border border-neutral-20/90 bg-neutral-10/95 shadow-[inset_0_1px_2px_rgba(35,31,94,0.04)]',
          isCompact
            ? 'gap-0.5 rounded-md p-1'
            : 'gap-1 rounded-lg p-1.5',
          equalGrid
            ? 'grid w-full text-center'
            : mobileLayout === 'wrap'
              ? 'flex w-full flex-wrap justify-start sm:inline-flex sm:w-auto sm:flex-nowrap'
              : mobileLayout === 'fill'
                ? 'flex w-full justify-between overflow-x-auto sm:inline-flex sm:w-auto sm:justify-start'
                : 'inline-flex max-w-full overflow-x-auto',
          className,
        )}
      >
        {options.map((opt, index) => {
          const isActive = opt.id === value;
          return (
            <button
              key={opt.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(opt.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                'relative isolate cursor-pointer font-bold whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring active:scale-[0.98]',
                isCompact
                  ? 'min-h-10 rounded-[7px] px-[10px] py-[5px] text-[11px] sm:min-h-0'
                  : 'min-h-11 rounded-sm px-4 py-2 text-xs sm:min-h-0 sm:px-5 sm:text-button-sm',
                mobileLayout !== 'scroll' && 'flex-1 sm:flex-none',
                equalGrid && 'px-2 text-center',
                isActive
                  ? 'text-white'
                  : 'text-neutral-60 hover:bg-card/75 hover:text-primary-80',
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={`dong-segmented-pill-${switchId}`}
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-0 bg-secondary-70 shadow-[0_2px_8px_rgba(0,115,103,0.24)]',
                    isCompact ? 'rounded-[7px]' : 'rounded-sm',
                  )}
                />
              )}
              <span className="relative z-10">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </MotionConfig>
  );
}

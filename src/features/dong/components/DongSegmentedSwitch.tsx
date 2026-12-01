import { useId } from 'react';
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
  fullWidthMobile?: boolean;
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
  fullWidthMobile = false,
  equalGrid = false,
  ariaLabel,
  className,
}: DongSegmentedSwitchProps<T>) {
  const switchId = useId();
  const isCompact = size === 'sm';

  return (
    <MotionConfig reducedMotion="user">
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          'items-center border border-neutral-20/90 bg-neutral-10/95 shadow-[inset_0_1px_2px_rgba(35,31,94,0.04)]',
          isCompact
            ? 'gap-0.5 rounded-[10px] p-1'
            : 'gap-1 rounded-[12px] p-1.5',
          equalGrid
            ? 'grid w-full grid-cols-4 text-center'
            : fullWidthMobile
              ? 'flex w-full justify-between overflow-x-auto sm:inline-flex sm:w-auto sm:justify-start'
              : 'inline-flex max-w-full overflow-x-auto',
          className,
        )}
      >
        {options.map((opt) => {
          const isActive = opt.id === value;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(opt.id)}
              className={cn(
                'relative isolate cursor-pointer font-bold whitespace-nowrap transition-colors duration-200 active:scale-[0.98]',
                isCompact
                  ? 'rounded-[7px] px-[10px] py-[5px] text-[11px]'
                  : 'rounded-[8px] px-4 py-2 text-xs sm:px-5 sm:text-button-sm',
                fullWidthMobile && 'flex-1 sm:flex-none',
                equalGrid && 'px-2 text-center',
                isActive
                  ? 'text-white'
                  : 'text-neutral-60 hover:bg-white/75 hover:text-primary-80',
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={`dong-segmented-pill-${switchId}`}
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-0 bg-secondary-70 shadow-[0_2px_8px_rgba(0,115,103,0.24)]',
                    isCompact ? 'rounded-[7px]' : 'rounded-[8px]',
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

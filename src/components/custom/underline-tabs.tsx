import { useId, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface UnderlineTabOption<T extends string> {
  id: T;
  label: string;
}

interface UnderlineTabsProps<T extends string> {
  options: readonly UnderlineTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  role?: 'tablist' | 'radiogroup';
  ariaLabel?: string;
  className?: string;
}

export function UnderlineTabs<T extends string>({
  options,
  value,
  onChange,
  role = 'tablist',
  ariaLabel,
  className,
}: UnderlineTabsProps<T>) {
  const layoutId = useId();
  const shouldReduceMotion = useReducedMotion();
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const itemRole = role === 'radiogroup' ? 'radio' : 'tab';

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (options.length === 0) return;
    const isRtl =
      (event.currentTarget.closest('[dir]')?.getAttribute('dir') ??
        document.documentElement.dir) === 'rtl';

    let nextIndex: number | null = null;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const step = (event.key === 'ArrowLeft') === isRtl ? 1 : -1;
      nextIndex = (index + step + options.length) % options.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = options.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    const target = options[nextIndex];
    if (target) {
      onChange(target.id);
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role={role}
      aria-orientation="horizontal"
      aria-label={ariaLabel}
      style={{
        gridTemplateColumns: `repeat(${Math.max(options.length, 1)}, minmax(0, 1fr))`,
      }}
      className={cn(
        'grid w-full rounded-t-xl border-b border-neutral-20/80 bg-transparent',
        className,
      )}
    >
      {options.map((option, index) => {
        const isActive = option.id === value;
        return (
          <button
            key={option.id}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role={itemRole}
            aria-selected={itemRole === 'tab' ? isActive : undefined}
            aria-checked={itemRole === 'radio' ? isActive : undefined}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(option.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              'relative flex min-h-10 cursor-pointer items-center justify-center rounded-t-xl px-2 py-2.5 text-xs whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring',
              isActive
                ? 'font-bold text-secondary-70'
                : 'font-medium text-neutral-60 hover:text-primary-80',
            )}
          >
            <span className="truncate">{option.label}</span>
            {isActive && (
              <motion.span
                layoutId={`underline-${layoutId}`}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 460, damping: 36 }
                }
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-secondary-70"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

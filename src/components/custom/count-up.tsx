import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';

/** Counts from the previously shown number to `value`. */
export function CountUp({
  value,
  from = 0,
  className,
}: {
  value: number;
  from?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(from);
  // Rendered once; later frames write to the DOM directly to avoid re-renders.
  const [initialText] = useState(() => formatNumber(from));
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const paint = (latest: number) => {
      shown.current = latest;
      if (ref.current) {
        ref.current.textContent = formatNumber(Math.round(latest));
      }
    };

    if (reduceMotion) {
      paint(value);
      return;
    }

    const controls = animate(shown.current, value, {
      duration: 0.8,
      ease: 'easeOut',
      onUpdate: paint,
    });
    return () => controls.stop();
  }, [value, reduceMotion]);

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {initialText}
    </span>
  );
}

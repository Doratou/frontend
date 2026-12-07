import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

interface FloatingShapeProps {
  className: string;
  distance?: number;
  duration?: number;
  delay?: number;
}

// Decorative shape that drifts slowly while in view and pauses offscreen.
export function FloatingShape({
  className,
  distance = 16,
  duration = 7,
  delay = 0,
}: FloatingShapeProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { amount: 0 });
  const reducedMotion = useReducedMotion();
  const shouldAnimate = !reducedMotion && inView;

  return (
    <motion.span
      ref={ref}
      aria-hidden="true"
      className={className}
      animate={
        shouldAnimate
          ? { y: [0, -distance, 0], x: [0, distance / 2, 0] }
          : undefined
      }
      transition={{
        duration: duration + delay * 0.4,
        ease: 'easeInOut',
        repeat: Infinity,
        delay,
      }}
    />
  );
}

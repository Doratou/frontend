import { motion, useReducedMotion } from 'motion/react';

interface FloatingShapeProps {
  className: string;
  distance?: number;
  duration?: number;
}

// Decorative shape that drifts slowly up and down. The phase is derived from
// the class name so shapes in the same section do not move in sync.
export function FloatingShape({
  className,
  distance = 16,
  duration = 7,
}: FloatingShapeProps) {
  const reducedMotion = useReducedMotion();
  const phase = (className.length % 7) * 0.6;

  return (
    <motion.span
      aria-hidden="true"
      className={className}
      animate={
        reducedMotion
          ? undefined
          : { y: [0, -distance, 0], x: [0, distance / 2, 0] }
      }
      transition={{
        duration: duration + phase,
        ease: 'easeInOut',
        repeat: Infinity,
        delay: phase,
      }}
    />
  );
}

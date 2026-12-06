import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

interface PhoneStageProps {
  src: string;
  alt: string;
  tone?: 'light' | 'dark';
  eager?: boolean;
  className?: string;
}

// Decorative dots that orbit together with the dotted ring.
const orbitDots = [
  { angle: -40, className: 'size-6 bg-accent-40 sm:size-7' },
  { angle: 168, className: 'size-4 bg-secondary-50 sm:size-5' },
  { angle: 24, className: 'size-3 bg-primary-30 sm:size-3.5' },
] as const;

const RING_RADIUS_PERCENT = 49;

function dotPosition(angle: number) {
  const radians = (angle * Math.PI) / 180;
  return {
    left: `${50 + RING_RADIUS_PERCENT * Math.cos(radians)}%`,
    top: `${50 + RING_RADIUS_PERCENT * Math.sin(radians)}%`,
  };
}

export function PhoneStage({
  src,
  alt,
  tone = 'light',
  eager = false,
  className,
}: PhoneStageProps) {
  const reducedMotion = useReducedMotion();
  const animate = !reducedMotion;
  const light = tone === 'light';

  return (
    <div
      className={cn(
        'relative mx-auto aspect-square w-full max-w-[34rem]',
        className,
      )}
    >
      {/* Backdrop circles breathe slowly (zoom in and out). */}
      {light && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-[7%] rounded-full bg-primary-20/60"
          animate={animate ? { scale: [1, 1.05, 1] } : undefined}
          transition={{ duration: 9, ease: 'easeInOut', repeat: Infinity }}
        />
      )}
      <motion.div
        aria-hidden="true"
        className={cn(
          'absolute rounded-full',
          light ? 'inset-[19%] bg-primary-60' : 'inset-[12%] bg-primary-70',
        )}
        animate={animate ? { scale: [1, 1.07, 1] } : undefined}
        transition={{
          duration: 7,
          ease: 'easeInOut',
          repeat: Infinity,
          delay: 0.8,
        }}
      />

      {/* Dotted ring and dots rotate as a single layer. */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0"
        animate={animate ? { rotate: 360 } : undefined}
        transition={{ duration: 90, ease: 'linear', repeat: Infinity }}
      >
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
          <circle
            cx="50"
            cy="50"
            r={RING_RADIUS_PERCENT}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            strokeDasharray="0 4.2"
            className={light ? 'text-primary-30' : 'text-primary-30/70'}
          />
        </svg>
        {orbitDots.map((dot) => (
          <span
            key={dot.angle}
            className={cn(
              'absolute -translate-x-1/2 -translate-y-1/2 rounded-full',
              dot.className,
            )}
            style={dotPosition(dot.angle)}
          />
        ))}
      </motion.div>

      {/* The phone itself floats and zooms a little. */}
      <motion.img
        src={src}
        alt={alt}
        decoding="async"
        fetchPriority={eager ? 'high' : 'auto'}
        loading={eager ? 'eager' : 'lazy'}
        className="absolute inset-0 size-full object-contain"
        animate={animate ? { scale: [1, 1.035, 1], y: [0, -8, 0] } : undefined}
        transition={{ duration: 6, ease: 'easeInOut', repeat: Infinity }}
      />
    </div>
  );
}

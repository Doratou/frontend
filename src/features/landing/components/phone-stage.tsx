import type { PointerEvent } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { cn } from '@/lib/utils';

interface PhoneStageProps {
  src: string;
  alt: string;
  tone?: 'light' | 'dark';
  eager?: boolean;
  className?: string;
}

interface Planet {
  angle: number;
  size: string;
  color: string;
  glow: string;
  moon?: boolean;
}

interface Orbit {
  // Orbit diameter relative to the stage, in percent.
  size: number;
  duration: number;
  direction: 1 | -1;
  style: 'dotted' | 'line';
  planets: readonly Planet[];
}

// A small "solar system": every orbit spins at its own speed and direction.
const orbits: readonly Orbit[] = [
  {
    size: 98,
    duration: 70,
    direction: 1,
    style: 'dotted',
    planets: [
      {
        angle: -40,
        size: 'size-7 sm:size-8',
        color: 'bg-accent-40',
        glow: 'shadow-[0_0_22px_6px] shadow-accent-40/50',
        moon: true,
      },
      {
        angle: 24,
        size: 'size-3 sm:size-3.5',
        color: 'bg-primary-30',
        glow: 'shadow-[0_0_12px_3px] shadow-primary-30/60',
      },
    ],
  },
  {
    size: 82,
    duration: 44,
    direction: -1,
    style: 'line',
    planets: [
      {
        angle: 168,
        size: 'size-5 sm:size-6',
        color: 'bg-secondary-50',
        glow: 'shadow-[0_0_18px_5px] shadow-secondary-50/50',
        moon: true,
      },
    ],
  },
  {
    size: 114,
    duration: 120,
    direction: 1,
    style: 'line',
    planets: [
      {
        angle: 100,
        size: 'size-3.5 sm:size-4',
        color: 'bg-primary-40',
        glow: 'shadow-[0_0_14px_4px] shadow-primary-40/50',
      },
      {
        angle: 292,
        size: 'size-2.5',
        color: 'bg-accent-30',
        glow: 'shadow-[0_0_10px_3px] shadow-accent-30/60',
      },
    ],
  },
];

const stars = [
  { left: '8%', top: '18%', delay: 0 },
  { left: '90%', top: '30%', delay: 1.2 },
  { left: '16%', top: '82%', delay: 2.1 },
  { left: '82%', top: '86%', delay: 0.7 },
  { left: '50%', top: '2%', delay: 1.7 },
  { left: '3%', top: '52%', delay: 2.8 },
] as const;

function planetPosition(angle: number) {
  const radians = (angle * Math.PI) / 180;
  return {
    left: `${50 + 50 * Math.cos(radians)}%`,
    top: `${50 + 50 * Math.sin(radians)}%`,
  };
}

function OrbitRing({
  orbit,
  light,
  animate,
}: {
  orbit: Orbit;
  light: boolean;
  animate: boolean;
}) {
  const offset = (100 - orbit.size) / 2;
  return (
    <motion.div
      aria-hidden="true"
      className="absolute"
      style={{
        width: `${orbit.size}%`,
        height: `${orbit.size}%`,
        left: `${offset}%`,
        top: `${offset}%`,
      }}
      animate={animate ? { rotate: 360 * orbit.direction } : undefined}
      transition={{
        duration: orbit.duration,
        ease: 'linear',
        repeat: Infinity,
      }}
    >
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 size-full overflow-visible"
      >
        <circle
          cx="50"
          cy="50"
          r="50"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth={orbit.style === 'dotted' ? 0.9 : 0.35}
          strokeDasharray={orbit.style === 'dotted' ? '0 4.2' : undefined}
          vectorEffect="non-scaling-stroke"
          className={cn(
            orbit.style === 'dotted'
              ? light
                ? 'text-primary-30'
                : 'text-primary-30/70'
              : light
                ? 'text-primary-30/60'
                : 'text-primary-30/35',
          )}
        />
      </svg>
      {orbit.planets.map((planet) => (
        <span
          key={planet.angle}
          className={cn(
            'absolute -translate-x-1/2 -translate-y-1/2 rounded-full',
            planet.size,
            planet.color,
            planet.glow,
          )}
          style={planetPosition(planet.angle)}
        >
          {planet.moon && (
            <motion.span
              className="absolute -inset-[110%]"
              animate={animate ? { rotate: -360 } : undefined}
              transition={{ duration: 7, ease: 'linear', repeat: Infinity }}
            >
              <span className="absolute top-0 left-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
            </motion.span>
          )}
        </span>
      ))}
    </motion.div>
  );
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

  // Pointer position (-1..1) drives a soft 3D tilt and a small parallax.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 90, damping: 16 });
  const smoothY = useSpring(pointerY, { stiffness: 90, damping: 16 });
  const rotateY = useTransform(smoothX, [-1, 1], [-9, 9]);
  const rotateX = useTransform(smoothY, [-1, 1], [7, -7]);
  const backdropX = useTransform(smoothX, [-1, 1], [14, -14]);
  const backdropY = useTransform(smoothY, [-1, 1], [14, -14]);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!animate || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
  }

  function handlePointerLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <div
      className={cn(
        'relative mx-auto aspect-square w-full max-w-[34rem]',
        className,
      )}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Soft pulses that spread out from behind the phone. */}
      {animate &&
        [0, 2.5].map((delay) => (
          <motion.span
            key={delay}
            aria-hidden="true"
            className={cn(
              'absolute rounded-full border-2',
              light
                ? 'inset-[19%] border-primary-40/50'
                : 'inset-[12%] border-secondary-50/40',
            )}
            initial={{ scale: 1, opacity: 0 }}
            animate={{ scale: [1, 1.45], opacity: [0.6, 0] }}
            transition={{
              duration: 5,
              ease: 'easeOut',
              repeat: Infinity,
              delay,
            }}
          />
        ))}

      {/* Backdrop circles breathe and shift against the pointer. */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ x: backdropX, y: backdropY }}
      >
        {light && (
          <motion.div
            className="absolute inset-[7%] rounded-full bg-primary-20/60"
            animate={animate ? { scale: [1, 1.06, 1] } : undefined}
            transition={{ duration: 9, ease: 'easeInOut', repeat: Infinity }}
          />
        )}
        <motion.div
          className={cn(
            'absolute rounded-full',
            light ? 'inset-[19%] bg-primary-60' : 'inset-[12%] bg-primary-70',
          )}
          animate={animate ? { scale: [1, 1.08, 1] } : undefined}
          transition={{
            duration: 7,
            ease: 'easeInOut',
            repeat: Infinity,
            delay: 0.8,
          }}
        />
      </motion.div>

      {stars.map((star) => (
        <motion.span
          key={star.left + star.top}
          aria-hidden="true"
          className="absolute size-1.5 rounded-full bg-secondary-50"
          style={{ left: star.left, top: star.top }}
          animate={
            animate
              ? { opacity: [0.2, 1, 0.2], scale: [0.8, 1.4, 0.8] }
              : { opacity: 0.6 }
          }
          transition={{
            duration: 3.2,
            ease: 'easeInOut',
            repeat: Infinity,
            delay: star.delay,
          }}
        />
      ))}

      {orbits.map((orbit) => (
        <OrbitRing
          key={orbit.size}
          orbit={orbit}
          light={light}
          animate={animate}
        />
      ))}

      {/* The phone tilts with the pointer and floats on its own. */}
      <motion.div
        className="absolute inset-0"
        style={{ rotateX, rotateY, transformPerspective: 900 }}
      >
        <motion.img
          src={src}
          alt={alt}
          decoding="async"
          fetchPriority={eager ? 'high' : 'auto'}
          loading={eager ? 'eager' : 'lazy'}
          className="size-full object-contain drop-shadow-[0_24px_30px_rgba(35,31,94,0.28)]"
          animate={
            animate ? { scale: [1, 1.04, 1], y: [0, -10, 0] } : undefined
          }
          transition={{ duration: 6, ease: 'easeInOut', repeat: Infinity }}
        />
      </motion.div>
    </div>
  );
}

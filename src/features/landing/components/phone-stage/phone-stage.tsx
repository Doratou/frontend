import { useRef, type PointerEvent } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { cn } from '@/lib/utils';
import { orbits, stars } from './orbit-data';
import { OrbitRing } from './orbit-ring';

interface PhoneStageProps {
  src: string;
  alt: string;
  tone?: 'light' | 'dark';
  eager?: boolean;
  className?: string;
}

// Restores the full original PhoneStage (pulse rings, breathing backdrops,
// 3D pointer tilt, orbits, moons, and stars) while pausing animations offscreen.
export function PhoneStage({
  src,
  alt,
  tone = 'light',
  eager = false,
  className,
}: PhoneStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { amount: 0.05 });
  const reducedMotion = useReducedMotion();
  const animate = !reducedMotion && inView;
  const light = tone === 'light';

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 90, damping: 16 });
  const smoothY = useSpring(pointerY, { stiffness: 90, damping: 16 });
  const rotateY = useTransform(smoothX, [-1, 1], [-9, 9]);
  const rotateX = useTransform(smoothY, [-1, 1], [7, -7]);
  const backdropX = useTransform(smoothX, [-1, 1], [14, -14]);
  const backdropY = useTransform(smoothY, [-1, 1], [14, -14]);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reducedMotion || event.pointerType !== 'mouse') return;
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
      ref={stageRef}
      className={cn(
        'relative mx-auto aspect-square w-full max-w-[34rem] select-none',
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
              'pointer-events-none absolute rounded-full border-2',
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
        className="pointer-events-none absolute inset-0"
        style={reducedMotion ? undefined : { x: backdropX, y: backdropY }}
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
          className="pointer-events-none absolute size-1.5 rounded-full bg-secondary-50"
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
        style={
          reducedMotion
            ? undefined
            : { rotateX, rotateY, transformPerspective: 900 }
        }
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

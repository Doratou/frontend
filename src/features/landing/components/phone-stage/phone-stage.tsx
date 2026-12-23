import { useEffect, useRef, useState, type PointerEvent } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
import { orbits, stars } from './orbit-data';
import { OrbitRing } from './orbit-ring';
import type { mountPhone } from './phone-renderer';
import type { Screen } from './phone-model';

interface PhoneStageProps {
  screen?: Screen;
  src: string;
  alt: string;
  tone?: 'light' | 'dark';
  eager?: boolean;
  className?: string;
}

export function PhoneStage({
  screen = 'polls',
  src,
  alt,
  tone = 'light',
  eager = false,
  className,
}: PhoneStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { amount: 0.05 });
  const reducedMotion = useReducedMotion();
  const [player, setPlayer] = useState<ReturnType<typeof mountPhone>>();
  const desktop = useMediaQuery('(min-width: 48rem) and (pointer: fine)');
  const playing = !reducedMotion && inView;
  const animate = desktop && playing;
  useEffect(() => {
    if (!player || !playing) return;
    const sync = () => player.play(!document.hidden);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      player.play(false);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [player, playing]);
  const light = tone === 'light';

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 90, damping: 16 });
  const smoothY = useSpring(pointerY, { stiffness: 90, damping: 16 });
  const posterRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const tapRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visible = useInView(stageRef, { once: true, margin: '150px' });
  useEffect(() => {
    const canvas = canvasRef.current;
    const poster = posterRef.current;
    const image = imageRef.current;
    const tap = tapRef.current;
    if (!visible || !poster || !image || !tap) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    async function setup() {
      const { createDemo, mountMobileDemo } = await import('./phone-demo');
      if (cancelled) return;
      if (desktop && canvas) {
        try {
          const [{ mountPhone }, demo] = await Promise.all([
            import('./phone-renderer'),
            createDemo(screen),
          ]);
          if (cancelled) return;
          const instance = mountPhone(
            canvas,
            poster!,
            screen,
            demo,
            smoothX,
            smoothY,
          );
          if (instance) return instance;
        } catch {
          // Keep the CSS handset and image player if WebGL is unavailable.
        }
      }
      if (!cancelled) return mountMobileDemo(image!, tap!, screen);
    }
    void setup()
      .then((instance) => {
        if (cancelled) {
          instance?.cleanup();
          return;
        }
        cleanup = instance?.cleanup;
        setPlayer(instance);
      })
      .catch(() => {
        /* The initial screenshot remains available offline. */
      });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [visible, desktop, screen, smoothX, smoothY]);

  const phoneX = useTransform(smoothX, [-1, 1], [-14, 14]);
  const phoneY = useTransform(smoothY, [-1, 1], [-10, 10]);
  const rotateY = useTransform(smoothX, [-1, 1], [-9, 9]);
  const rotateX = useTransform(smoothY, [-1, 1], [7, -7]);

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
        'relative mx-auto aspect-square w-full max-w-[25rem] select-none md:max-w-[min(31rem,68svh)]',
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

      {/* The orbits stay centered while the phone follows the pointer. */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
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
          animate={playing}
        />
      ))}

      <motion.div
        style={
          reducedMotion
            ? undefined
            : {
                x: phoneX,
                y: phoneY,
                ...(!desktop && {
                  rotateX,
                  rotateY,
                  transformPerspective: 900,
                }),
              }
        }
        className="pointer-events-none absolute inset-0"
      >
        <motion.div
          className={cn(
            'absolute -inset-[3%]',
            desktop && 'drop-shadow-[0_24px_30px_rgba(35,31,94,0.28)]',
          )}
          animate={
            !playing
              ? undefined
              : desktop
                ? { scale: [1, 1.04, 1], y: [0, -10, 0] }
                : {
                    transform: [
                      'translateY(0px)',
                      'translateY(-6px)',
                      'translateY(0px)',
                    ],
                  }
          }
          transition={{ duration: 6, ease: 'easeInOut', repeat: Infinity }}
        >
          <div
            aria-hidden="true"
            className="absolute right-[13%] bottom-[1%] h-[13%] w-[56%] -rotate-6 bg-[radial-gradient(ellipse,#231f5e29,transparent_70%)] md:hidden"
          />
          <div
            ref={posterRef}
            className="absolute top-[7%] left-[29%] h-[86%] w-[42%] [transform:perspective(1050px)_rotateZ(-12deg)_rotateX(16deg)_rotateY(21deg)] overflow-hidden rounded-[15%/7%] border-[clamp(3px,0.4vw,6px)] border-[#101119] bg-white [color-scheme:light] shadow-[-1px_1px_0_1px_#e2e4e9,-3px_3px_0_1px_#999eae,-6px_6px_0_1px_#686b79,-9px_18px_22px_#231f5e33]"
          >
            <div className="absolute top-[1.4%] left-[36%] h-[3.4%] w-[28%] rounded-full bg-black" />
            <div className="absolute top-[6%] h-[90%] w-full overflow-hidden">
              <img
                ref={imageRef}
                src={src}
                alt={alt}
                decoding="async"
                fetchPriority={eager ? 'high' : 'auto'}
                loading={eager ? 'eager' : 'lazy'}
                className="block h-auto w-full"
              />
              <span
                ref={tapRef}
                aria-hidden="true"
                className="absolute aspect-square w-[13%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary-60 bg-primary-50/40 opacity-0"
              />
            </div>
            <div className="absolute bottom-[1.3%] left-[35%] h-[0.5%] w-[30%] rounded-full bg-black" />
          </div>
          {desktop && (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="absolute inset-0 size-full opacity-0"
            />
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}

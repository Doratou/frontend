import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from 'motion/react';
import piggyIdleImg from '@/assets/dong/stat-my-share.webp';
import piggyMidImg from '@/assets/dong/stat-my-share-mid.webp';
import piggyUpImg from '@/assets/dong/stat-my-share-up.webp';
import piggyWinkImg from '@/assets/dong/stat-my-share-wink.webp';

type PiggyFrame = 'idle' | 'mid' | 'up' | 'wink';

const FRAMES: Record<PiggyFrame, string> = {
  idle: piggyIdleImg,
  mid: piggyMidImg,
  up: piggyUpImg,
  wink: piggyWinkImg,
};

const FRAME_KEYS: PiggyFrame[] = ['idle', 'mid', 'up', 'wink'];

const HOVER_CHARGE_MS = 780;
const ANTICIPATION_START_MS = 220;

const STAGE_SPARKLES = [
  { x: '-36%', y: '-28%', delay: 0.72, size: 12 },
  { x: '34%', y: '-22%', delay: 0.78, size: 15 },
  { x: '42%', y: '10%', delay: 0.86, size: 10 },
  { x: '-40%', y: '16%', delay: 0.92, size: 11 },
] as const;

interface PiggyBankEasterEggTriggerProps {
  className?: string;
  width?: number;
  height?: number;
}

/**
 * Interactive piggy bank illustration for "سهم من از هزینه‌ها".
 * Holding the cursor on the pig triggers a spotlight Easter egg where the
 * screen dims and the pig comes forward to lift its sunglasses and wink.
 */
export const PiggyBankEasterEggTrigger: React.FC<
  PiggyBankEasterEggTriggerProps
> = ({ className, width = 520, height = 390 }) => {
  const [isCharging, setIsCharging] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeFrame, setActiveFrame] = useState<PiggyFrame>('idle');
  const shouldReduceMotion = useReducedMotion();

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const chargeTimerRef = useRef<number | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const preloadedRef = useRef(false);

  const clearHoverTimers = () => {
    if (chargeTimerRef.current !== null) {
      window.clearTimeout(chargeTimerRef.current);
      chargeTimerRef.current = null;
    }
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    setIsCharging(false);
  };

  const preloadFrames = () => {
    if (preloadedRef.current) return;
    preloadedRef.current = true;
    for (const key of ['mid', 'up', 'wink'] as const) {
      const img = new window.Image();
      img.src = FRAMES[key];
    }
  };

  const closeStage = useCallback(() => {
    setIsOpen(false);
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }, []);

  const openStageNow = () => {
    preloadFrames();
    clearHoverTimers();
    setActiveFrame(shouldReduceMotion ? 'wink' : 'idle');
    setIsOpen(true);
  };

  const handlePointerEnter = () => {
    if (isOpen || shouldReduceMotion) return;
    preloadFrames();
    clearHoverTimers();

    chargeTimerRef.current = window.setTimeout(() => {
      setIsCharging(true);
    }, ANTICIPATION_START_MS);

    openTimerRef.current = window.setTimeout(() => {
      setIsCharging(false);
      setActiveFrame('idle');
      setIsOpen(true);
    }, HOVER_CHARGE_MS);
  };

  const handlePointerLeave = () => {
    clearHoverTimers();
  };

  useEffect(() => {
    return () => {
      if (chargeTimerRef.current !== null) {
        window.clearTimeout(chargeTimerRef.current);
      }
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  // Choreographed cel animation once spotlight stage opens
  useEffect(() => {
    if (!isOpen) return;

    dialogRef.current?.focus();

    const timers: number[] = [];
    let idleWinkInterval: number | null = null;

    if (!shouldReduceMotion) {
      const at = (ms: number, fn: () => void) => {
        timers.push(window.setTimeout(fn, ms));
      };

      at(340, () => setActiveFrame('mid'));
      at(480, () => setActiveFrame('up'));
      at(720, () => setActiveFrame('wink'));
      at(1380, () => setActiveFrame('up'));
      at(1620, () => setActiveFrame('wink'));
      at(2350, () => setActiveFrame('up'));

      idleWinkInterval = window.setInterval(() => {
        setActiveFrame('wink');
        const revertId = window.setTimeout(() => setActiveFrame('up'), 560);
        timers.push(revertId);
      }, 2800);
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeStage();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      for (const id of timers) window.clearTimeout(id);
      if (idleWinkInterval !== null) window.clearInterval(idleWinkInterval);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [closeStage, isOpen, shouldReduceMotion]);

  return (
    <MotionConfig reducedMotion="user">
      {/* Interactive card spot piggy */}
      <motion.button
        ref={triggerRef}
        type="button"
        aria-label="نمایش انیمیشن قلک پس‌انداز"
        onClick={openStageNow}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onTouchStart={handlePointerEnter}
        onTouchEnd={handlePointerLeave}
        onTouchCancel={handlePointerLeave}
        animate={
          isCharging && !shouldReduceMotion
            ? {
                rotate: [0, -3, 3, -2.5, 2, 0],
                scale: [1, 1.05, 1.03, 1.08, 1.05],
                y: [0, -2, 0],
              }
            : { rotate: 0, scale: 1, y: 0 }
        }
        transition={{
          duration: 0.5,
          repeat: isCharging && !shouldReduceMotion ? Infinity : 0,
          ease: 'easeInOut',
        }}
        className="relative shrink-0 cursor-pointer rounded-xl select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {isCharging && !shouldReduceMotion && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-1 rounded-full bg-accent-40/30 blur-md"
          />
        )}
        <img
          src={piggyIdleImg}
          alt=""
          aria-hidden="true"
          width={width}
          height={height}
          draggable={false}
          className={className}
        />
      </motion.button>

      {/* Dark Spotlight Easter Egg Portal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                ref={dialogRef}
                key="piggy-easter-egg-overlay"
                role="dialog"
                aria-modal="true"
                aria-label="انیمیشن قلک"
                tabIndex={-1}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28 }}
                onClick={closeStage}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    closeStage();
                  }
                }}
                className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-[#060919]/84 p-6 backdrop-blur-xs outline-none select-none"
              >
                {/* Centered Spotlight Stage */}
                <motion.div
                  initial={{ scale: 0.4, y: 48, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 0.55, y: 24, opacity: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 290,
                    damping: 20,
                  }}
                  className="relative flex flex-col items-center"
                >
                  {/* Warm Radial Stage Glow Behind Piggy */}
                  <motion.div
                    aria-hidden="true"
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.45, delay: 0.08 }}
                    className="pointer-events-none absolute top-1/2 left-1/2 size-[min(92vw,460px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,222,125,0.24)_0%,rgba(1,133,118,0.20)_42%,rgba(6,9,25,0)_72%)] blur-xl"
                  />

                  {/* Subtle Floating Wink Sparkles */}
                  {!shouldReduceMotion &&
                    STAGE_SPARKLES.map((sparkle, idx) => (
                      <motion.span
                        key={idx}
                        aria-hidden="true"
                        style={{
                          left: `calc(50% + ${sparkle.x})`,
                          top: `calc(46% + ${sparkle.y})`,
                          width: sparkle.size,
                          height: sparkle.size,
                        }}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{
                          scale: [0, 1.25, 0.85, 1.15, 0],
                          opacity: [0, 1, 0.75, 1, 0],
                          rotate: [0, 25, -15, 35],
                        }}
                        transition={{
                          duration: 1.6,
                          delay: sparkle.delay,
                          repeat: Infinity,
                          repeatDelay: 1.2,
                        }}
                        className="pointer-events-none absolute text-accent-30 drop-shadow-[0_0_8px_rgba(255,217,102,0.85)]"
                      >
                        <svg viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 1L14.9 9.1L23 12L14.9 14.9L12 23L9.1 14.9L1 12L9.1 9.1L12 1Z" />
                        </svg>
                      </motion.span>
                    ))}

                  {/* Cel Frame Stack (all 4 frames stacked cleanly for zero-flicker playback) */}
                  <motion.div
                    animate={
                      activeFrame === 'wink'
                        ? { scale: 1.035, y: -5 }
                        : activeFrame === 'up'
                          ? { scale: 1.01, y: -2 }
                          : { scale: 1, y: 0 }
                    }
                    transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                    className="relative w-[min(80vw,400px)] sm:w-[min(68vw,430px)]"
                  >
                    {FRAME_KEYS.map((frameKey) => (
                      <img
                        key={frameKey}
                        src={FRAMES[frameKey]}
                        alt={
                          frameKey === 'wink'
                            ? 'قلک با عینک بالارفته در حال چشمک زدن'
                            : ''
                        }
                        width={width}
                        height={height}
                        draggable={false}
                        className={`${
                          frameKey === 'idle'
                            ? 'relative block'
                            : 'pointer-events-none absolute inset-0'
                        } h-auto w-full drop-shadow-[0_22px_36px_rgba(0,0,0,0.65)] ${
                          activeFrame === frameKey ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    ))}
                  </motion.div>

                  {/* Soft Dismiss Hint */}
                  <motion.span
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.85, duration: 0.3 }}
                    className="mt-4 rounded-full border border-white/15 bg-white/8 px-3.5 py-1 text-[11px] font-medium text-white/80 backdrop-blur-xs"
                  >
                    حواسش به همه‌ی دنگ‌ها هست! • برای بستن کلیک کنید
                  </motion.span>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </MotionConfig>
  );
};

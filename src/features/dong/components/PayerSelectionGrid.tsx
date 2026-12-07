import React, { useEffect, useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Banknote, Lock, Wallet } from 'lucide-react';
import { UserAvatar } from '@/components/custom/user-avatar';
import type { DongMember } from '../types';

interface PayerSelectionGridProps {
  members: DongMember[];
  selectedPayerId: string;
  isEditMode?: boolean;
}

const BILL_PARTICLES = [
  {
    x: [-12, -34, -20, -42],
    y: [14, -22, 34, 96],
    rot: [-10, -26, 18, -22],
    delay: 0,
    dur: 1.38,
  },
  {
    x: [14, 38, 22, 46],
    y: [14, -26, 38, 102],
    rot: [12, 28, -20, 24],
    delay: 0.05,
    dur: 1.42,
  },
  {
    x: [0, -14, 16, -6],
    y: [10, -32, 44, 114],
    rot: [-6, 22, -24, 14],
    delay: 0.1,
    dur: 1.48,
  },
  {
    x: [-24, -52, -38, -56],
    y: [18, -10, 48, 92],
    rot: [-18, 14, -28, 16],
    delay: 0.15,
    dur: 1.32,
  },
  {
    x: [24, 52, 36, 54],
    y: [18, -14, 42, 98],
    rot: [16, -18, 26, -14],
    delay: 0.19,
    dur: 1.36,
  },
] as const;

const COIN_PARTICLES = [
  {
    x: [-6, -24, -32, -38],
    y: [14, -28, 36, 112],
    spinY: 720,
    delay: 0.02,
    dur: 1.22,
  },
  {
    x: [8, 26, 34, 42],
    y: [14, -30, 40, 118],
    spinY: -720,
    delay: 0.07,
    dur: 1.26,
  },
  {
    x: [-18, -44, -54, -62],
    y: [18, -14, 52, 104],
    spinY: 540,
    delay: 0.12,
    dur: 1.16,
  },
  {
    x: [18, 44, 54, 62],
    y: [18, -16, 48, 108],
    spinY: -540,
    delay: 0.16,
    dur: 1.2,
  },
  {
    x: [2, -8, -4, -10],
    y: [10, -36, 46, 126],
    spinY: 720,
    delay: 0.1,
    dur: 1.3,
  },
  {
    x: [-4, 12, 16, 20],
    y: [12, -24, 56, 120],
    spinY: -540,
    delay: 0.21,
    dur: 1.18,
  },
] as const;

const SPARKLE_PARTICLES = [
  { x: -34, y: -16, size: 11, delay: 0.08 },
  { x: 34, y: -18, size: 13, delay: 0.12 },
  { x: 0, y: -32, size: 10, delay: 0.18 },
] as const;

function PaperBanknoteArt() {
  const gradId = useId();
  return (
    <svg
      width="36"
      height="21"
      viewBox="0 0 36 21"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_4px_8px_rgba(6,78,59,0.28)]"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="36" y2="21">
          <stop offset="0%" stopColor="#a7f3d0" />
          <stop offset="55%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
      <rect
        x="1"
        y="1"
        width="34"
        height="19"
        rx="3.5"
        fill={`url(#${gradId})`}
        stroke="#065f46"
        strokeWidth="1.5"
      />
      <rect
        x="3.8"
        y="3.6"
        width="28.4"
        height="13.8"
        rx="2"
        stroke="#047857"
        strokeWidth="0.9"
        strokeDasharray="2 1.4"
        opacity="0.7"
      />
      <circle
        cx="18"
        cy="10.5"
        r="4.3"
        fill="#ecfdf5"
        stroke="#065f46"
        strokeWidth="1.1"
      />
      <circle cx="18" cy="10.5" r="1.7" fill="#10b981" />
      <circle cx="7.4" cy="10.5" r="1.2" fill="#065f46" opacity="0.65" />
      <circle cx="28.6" cy="10.5" r="1.2" fill="#065f46" opacity="0.65" />
      <path
        d="M5 2.5L13 18.5"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.28"
      />
    </svg>
  );
}

function GoldCoinArt() {
  const gradId = useId();
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_4px_7px_rgba(146,64,14,0.34)]"
    >
      <defs>
        <linearGradient id={gradId} x1="2" y1="2" x2="18" y2="18">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <circle
        cx="10"
        cy="10"
        r="8.8"
        fill={`url(#${gradId})`}
        stroke="#78350f"
        strokeWidth="1.4"
      />
      <circle
        cx="10"
        cy="10"
        r="6.2"
        stroke="#fef9c3"
        strokeWidth="1"
        opacity="0.75"
      />
      <path
        d="M10 6.3L11.2 8.8L13.7 10L11.2 11.2L10 13.7L8.8 11.2L6.3 10L8.8 8.8L10 6.3Z"
        fill="#fffbeb"
        stroke="#92400e"
        strokeWidth="0.7"
      />
      <path
        d="M5.5 4.8C6.7 3.8 8.2 3.3 9.8 3.3"
        stroke="white"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  );
}

/**
 * Displays the group's members while highlighting the locked current-user payer.
 * The backend always attributes new expenses to the authenticated creator.
 */
export const PayerSelectionGrid: React.FC<PayerSelectionGridProps> = ({
  members,
  selectedPayerId,
  isEditMode = false,
}) => {
  const gridId = useId();
  const labelId = useId();
  const shouldReduceMotion = useReducedMotion();
  const [burst, setBurst] = useState<{ id: string; key: number } | null>(null);

  useEffect(() => {
    if (!burst) return;
    const timer = window.setTimeout(() => setBurst(null), 1300);
    return () => window.clearTimeout(timer);
  }, [burst]);

  const handleSelectedCardClick = (id: string) => {
    if (!shouldReduceMotion) {
      setBurst((prev) => ({ id, key: (prev?.key ?? 0) + 1 }));
    }
  };

  return (
    <div className="flex flex-col gap-2.5 pt-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="flex size-5 items-center justify-center rounded-md bg-secondary-10 text-secondary-70">
            <Wallet className="size-3.5" />
          </span>
          <span id={labelId} className="text-caption font-bold text-primary-80">
            پرداخت‌کننده (ثبت‌کننده)
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-neutral-60">
          <Lock className="size-3" aria-hidden="true" />
          {isEditMode
            ? 'پرداخت‌کننده هزینه قابل تغییر نیست'
            : 'ثبت هزینه با نام حساب شما انجام می‌شود'}
        </span>
      </div>

      <ul
        aria-labelledby={labelId}
        className="grid grid-cols-2 gap-2 sm:grid-cols-3"
      >
        {members.map((m) => {
          const isSelected = selectedPayerId === m.id;
          const showBurst = !shouldReduceMotion && burst?.id === m.id;

          if (!isSelected) {
            return (
              <li
                key={m.id}
                className="relative z-0 flex min-h-11 items-center justify-between gap-2 rounded-xl border border-neutral-20/70 bg-neutral-10/35 px-3 py-2 text-start text-neutral-60 opacity-55 sm:min-h-0 sm:py-2.5"
              >
                <div className="relative z-10 flex min-w-0 items-center gap-2">
                  <UserAvatar
                    name={m.name}
                    avatarUrl={m.avatarUrl}
                    fallbackAvatarUrl={m.fallbackAvatarUrl}
                    size="xs"
                  />
                  <span className="truncate text-xs font-semibold text-primary-80">
                    {m.name}
                  </span>
                </div>
              </li>
            );
          }

          return (
            <li key={m.id} className="list-none">
              <motion.button
                type="button"
                aria-label={`${m.name} (پرداخت‌کننده فعلی)`}
                onClick={() => handleSelectedCardClick(m.id)}
                whileTap={!shouldReduceMotion ? { scale: 0.95 } : undefined}
                animate={
                  showBurst && !shouldReduceMotion
                    ? { scale: [1, 0.96, 1.04, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className={`relative flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 overflow-visible rounded-xl border border-secondary-70 px-3 py-2 text-start text-white shadow-[0_6px_18px_rgba(1,133,118,0.24)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-0 sm:py-2.5 ${
                  showBurst ? 'z-30' : 'z-10'
                }`}
              >
                {/* Gliding active background */}
                <motion.span
                  layoutId={`payer-active-card-bg-${gridId}`}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[11px] bg-linear-to-l from-secondary-70 to-[#0e9f8e]"
                />

                {/* Illustrated Money & Gold Coin Outflow Burst */}
                <AnimatePresence>
                  {showBurst && (
                    <span
                      key={burst.key}
                      aria-hidden="true"
                      style={{ perspective: 520 }}
                      className="pointer-events-none absolute inset-x-0 top-0 z-30 flex justify-center"
                    >
                      {/* Subtle dual pulse wave */}
                      <motion.span
                        initial={{ scale: 0.88, opacity: 0.7 }}
                        animate={{ scale: 1.18, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        className="absolute top-0.5 h-9.5 w-[94%] rounded-xl border-2 border-[#f4b738]"
                      />

                      {/* Fluttering Banknotes Cascading Out & Down */}
                      {BILL_PARTICLES.map((b, idx) => (
                        <motion.span
                          key={`bill-${idx}`}
                          initial={{
                            opacity: 0,
                            x: b.x[0],
                            y: b.y[0],
                            scale: 0.45,
                            rotate: b.rot[0],
                          }}
                          animate={{
                            opacity: [0, 1, 1, 0],
                            x: [...b.x],
                            y: [...b.y],
                            scale: [0.55, 1.05, 1, 0.88],
                            rotate: [...b.rot],
                          }}
                          transition={{
                            duration: b.dur,
                            delay: b.delay,
                            times: [0, 0.2, 0.68, 1],
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="absolute top-0"
                        >
                          <PaperBanknoteArt />
                        </motion.span>
                      ))}

                      {/* 3D Spinning Gold Coins Spilling Downward */}
                      {COIN_PARTICLES.map((c, idx) => (
                        <motion.span
                          key={`coin-${idx}`}
                          initial={{
                            opacity: 0,
                            x: c.x[0],
                            y: c.y[0],
                            scale: 0.45,
                            rotateY: 0,
                          }}
                          animate={{
                            opacity: [0, 1, 1, 0],
                            x: [...c.x],
                            y: [...c.y],
                            scale: [0.55, 1.12, 1, 0.8],
                            rotateY: [
                              0,
                              c.spinY * 0.35,
                              c.spinY * 0.72,
                              c.spinY,
                            ],
                          }}
                          transition={{
                            duration: c.dur,
                            delay: c.delay,
                            times: [0, 0.2, 0.68, 1],
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="absolute top-0"
                        >
                          <GoldCoinArt />
                        </motion.span>
                      ))}

                      {/* Apex Shimmer Sparkles */}
                      {SPARKLE_PARTICLES.map((s, idx) => (
                        <motion.span
                          key={`spark-${idx}`}
                          style={{ width: s.size, height: s.size }}
                          initial={{ opacity: 0, scale: 0, x: s.x, y: s.y }}
                          animate={{
                            opacity: [0, 1, 0],
                            scale: [0, 1.3, 0],
                            rotate: [0, 45],
                          }}
                          transition={{
                            duration: 0.52,
                            delay: s.delay,
                            ease: 'easeOut',
                          }}
                          className="absolute top-0 text-accent-30 drop-shadow-[0_0_6px_rgba(255,217,102,0.9)]"
                        >
                          <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 1L14.9 9.1L23 12L14.9 14.9L12 23L9.1 14.9L1 12L9.1 9.1L12 1Z" />
                          </svg>
                        </motion.span>
                      ))}
                    </span>
                  )}
                </AnimatePresence>

                {/* Avatar + Name (RTL Start / Right) */}
                <div className="relative z-10 flex min-w-0 items-center gap-2">
                  <UserAvatar
                    name={m.name}
                    avatarUrl={m.avatarUrl}
                    fallbackAvatarUrl={m.fallbackAvatarUrl}
                    size="xs"
                    className="ring-2 ring-white/40"
                  />
                  <span className="truncate text-xs font-bold text-white">
                    {m.name}
                  </span>
                </div>

                {/* Active Cash Indicator (RTL End / Left) */}
                <motion.span
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                  className="relative z-10 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/20 text-white"
                >
                  <Banknote className="size-3" />
                </motion.span>
              </motion.button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

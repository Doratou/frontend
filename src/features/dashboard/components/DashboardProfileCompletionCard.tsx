import { Link } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';
import completionGiftIcon from '@/assets/profile/completion-gift.webp';
import { formatNumber } from '@/utils/format';

export interface DashboardProfileCompletionCardProps {
  completedCount: number;
  totalCount: number;
  rewardTokens?: number;
  href?: string;
}

export function DashboardProfileCompletionCard({
  completedCount,
  totalCount,
  rewardTokens = 3,
  href = '/home/profile',
}: DashboardProfileCompletionCardProps) {
  const reduceMotion = useReducedMotion();
  const safeTotal = Math.max(1, totalCount);
  const clampedCompleted = Math.min(Math.max(0, completedCount), safeTotal);
  const percentage = Math.round((clampedCompleted / safeTotal) * 100);
  const allCompleted = clampedCompleted >= safeTotal;

  return (
    <Link
      to={href}
      aria-label={`تکمیل پروفایل، ${formatNumber(percentage)} درصد تکمیل شده`}
      className="group relative isolate flex h-full flex-col justify-between gap-3.5 overflow-hidden rounded-[20px] px-5 py-4.5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_10px_28px_rgba(35,31,94,0.18)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-70 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:px-6 sm:py-5"
      style={{
        backgroundImage:
          'linear-gradient(145deg, #5146b3 0%, #3a3587 50%, #27216b 100%)',
      }}
    >
      {/* Flowing silk waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-24 w-full"
      >
        <path
          d="M0 72 C140 22 260 20 400 64 C540 108 660 94 800 48 V120 H0 Z"
          fill="rgba(255,255,255,0.05)"
        />
        <path
          d="M0 98 C160 58 300 66 440 94 C580 122 700 104 800 78 V120 H0 Z"
          fill="rgba(255,255,255,0.06)"
        />
      </svg>

      {/* Decorative translucent rings */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -end-12 -top-16 size-44 rounded-full border border-white/10"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 -top-28 size-64 rounded-full border border-white/8"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -start-10 -top-20 size-48 rounded-full border border-white/10"
      />

      {/* Subtle twinkling sparkles */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 18 18"
        fill="none"
        className="pointer-events-none absolute start-[52%] top-3.5 size-4 text-accent-30/80"
        animate={
          reduceMotion
            ? undefined
            : { opacity: [0.45, 1, 0.45], scale: [0.9, 1.12, 0.9] }
        }
        transition={
          reduceMotion
            ? undefined
            : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        <path
          d="M9 0L10.8 7.2L18 9L10.8 10.8L9 18L7.2 10.8L0 9L7.2 7.2L9 0Z"
          fill="currentColor"
        />
      </motion.svg>
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 14 14"
        fill="none"
        className="pointer-events-none absolute start-[31%] top-6 hidden size-3 text-accent-30/70 sm:block"
        animate={
          reduceMotion
            ? undefined
            : { opacity: [0.35, 0.95, 0.35], scale: [0.9, 1.1, 0.9] }
        }
        transition={
          reduceMotion
            ? undefined
            : {
                duration: 4.1,
                delay: 0.9,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
      >
        <path
          d="M7 0L8.4 5.6L14 7L8.4 8.4L7 14L5.6 8.4L0 7L5.6 5.6L7 0Z"
          fill="currentColor"
        />
      </motion.svg>

      {/* Header row */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-heading-5 leading-7 font-bold text-white">
            تکمیل پروفایل
          </h2>
          <p className="mt-0.5 text-caption leading-5 text-white/80 sm:text-paragraph-sm">
            {allCompleted
              ? `تبریک! همه‌ی مراحل تکمیل شد و ${formatNumber(rewardTokens)} توکن هدیه دریافت کردید`
              : `با تکمیل همه‌ی مراحل ${formatNumber(rewardTokens)} توکن هدیه می‌گیرید`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
          <span className="text-heading-3 font-extrabold text-white tabular-nums sm:text-[32px]">
            {formatNumber(percentage)}٪
          </span>
          <img
            src={completionGiftIcon}
            alt=""
            aria-hidden="true"
            width={68}
            height={68}
            className="size-13 shrink-0 object-contain drop-shadow-[0_8px_16px_rgba(15,10,50,0.34)] transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 sm:size-16"
          />
        </div>
      </div>

      {/* Progress bar */}
      <div
        role="progressbar"
        aria-label="درصد تکمیل پروفایل"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        className="relative z-10 h-3.5 w-full overflow-hidden rounded-full bg-white/22"
      >
        <div
          className="h-full rounded-full bg-gradient-to-l from-[#ffd27a] via-[#fccc73] to-[#f9b233] transition-[width] duration-500 motion-reduce:transition-none"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Footer count */}
      <p className="relative z-10 text-caption leading-[18px] text-white/85 tabular-nums">
        {formatNumber(clampedCompleted)} از {formatNumber(safeTotal)} مرحله
        انجام شده
      </p>
    </Link>
  );
}

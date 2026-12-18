import { Link } from 'react-router';
import { Plus } from 'lucide-react';
import coinIcon from '@/assets/header/coin.svg';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/utils/format';

export interface ProfileWalletCardProps {
  balance: number;
  walletHref?: string;
  onIncreaseTokens: () => void;
}

export function ProfileWalletCard({
  balance,
  walletHref = '/home/wallet',
  onIncreaseTokens,
}: ProfileWalletCardProps) {
  return (
    <section
      aria-label="کیف پول من"
      className="relative isolate flex flex-col justify-between gap-4 overflow-hidden rounded-[20px] p-[18px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_12px_28px_rgba(34,24,108,0.22)] sm:p-5"
      style={{
        backgroundImage:
          'linear-gradient(145deg, #564bc0 0%, #3a318f 48%, #211a5a 100%)',
      }}
    >
      {/* Flowing silk waves matching WalletHeroCard */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-24 w-full"
      >
        <path
          d="M0 70 C140 20 260 20 400 62 C540 104 660 96 800 48 V120 H0 Z"
          fill="rgba(255,255,255,0.05)"
        />
        <path
          d="M0 96 C160 58 300 64 440 92 C580 120 700 104 800 78 V120 H0 Z"
          fill="rgba(255,255,255,0.06)"
        />
      </svg>

      {/* Subtle cohesive lavender glows */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -end-6 -top-6 size-36 rounded-full bg-primary-40/25 blur-2xl"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute start-6 bottom-8 size-28 rounded-full bg-primary-50/20 blur-2xl"
      />

      {/* Decorative translucent rings */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -start-[50px] -top-[90px] size-[200px] rounded-full border border-white/10"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -start-[80px] -top-[120px] size-[260px] rounded-full border border-white/8"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -end-[60px] -bottom-[50px] size-[120px] rounded-full border border-white/10"
      />

      {/* Faint tilted white coinIcon watermark in top-left (RTL end) */}
      <img
        src={coinIcon}
        alt=""
        aria-hidden="true"
        width={144}
        height={144}
        className="pointer-events-none absolute -end-4 -top-4 z-0 size-36 rotate-[16deg] object-contain opacity-[0.12] brightness-0 invert"
      />

      {/* Top row: Coin tile + Title */}
      <div className="relative z-10 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-[0_2px_10px_rgba(34,24,108,0.22)] ring-4 ring-white/20"
        >
          <img
            src={coinIcon}
            alt=""
            width={24}
            height={24}
            className="size-6 object-contain"
          />
        </span>
        <div className="min-w-0">
          <Link
            to={walletHref}
            className="block truncate text-heading-6 leading-6 font-bold text-white transition-opacity hover:opacity-90 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            کیف پول من
          </Link>
          <p className="truncate text-caption leading-[18px] text-white/70">
            موجودی توکن شما
          </p>
        </div>
      </div>

      {/* Balance row */}
      <div className="relative z-10 flex items-baseline justify-start gap-2">
        <span className="text-[40px] leading-[60px] font-bold tracking-tight text-white tabular-nums">
          {formatNumber(balance)}
        </span>
        <span className="text-heading-6 leading-6 font-bold text-accent-30">
          توکن
        </span>
      </div>

      {/* Bottom CTA button */}
      <Button
        type="button"
        tone="accent"
        size="lg"
        onClick={onIncreaseTokens}
        startIcon={<Plus className="size-5 stroke-[2.25]" />}
        className="relative z-10 h-[42px] w-full cursor-pointer touch-manipulation rounded-[12px] bg-accent-40 text-button-lg font-medium text-primary-80 shadow-[0_6px_18px_rgba(249,178,51,0.28)] transition-all hover:bg-accent-30 active:scale-[0.99] active:brightness-95"
      >
        افزایش توکن
      </Button>
    </section>
  );
}

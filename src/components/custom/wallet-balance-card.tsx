import { Link } from 'react-router';
import { Database, Plus } from 'lucide-react';
import walletCoinsImg from '@/assets/dashboard/wallet-coins.png';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/utils/format';

export interface WalletBalanceCardProps {
  balance: number;
  tokenPriceToman?: number | null;
  walletHref?: string;
  onIncreaseTokens: () => void;
}

export function WalletBalanceCard({
  balance,
  tokenPriceToman,
  walletHref = '/home/wallet',
  onIncreaseTokens,
}: WalletBalanceCardProps) {
  return (
    <section
      aria-label="کیف پول من"
      className="relative isolate flex h-full flex-col justify-between gap-2 overflow-hidden rounded-[20px] border border-[#f5e3b8] bg-[#fffaf0] px-4.5 py-4 shadow-[0_4px_18px_rgba(208,144,29,0.06)]"
    >
      {/* Transparent golden coins image positioned to peek cleanly above the button */}
      <img
        src={walletCoinsImg}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute end-3 bottom-9 -z-10 h-32 w-auto object-contain select-none"
      />

      {/* Top row: Stacked coins icon + Title | Token price badge */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#fff0c8] text-[#9c6908]"
          >
            <Database className="size-5" strokeWidth={2} />
          </span>
          <Link
            to={walletHref}
            className="truncate text-heading-6 font-bold text-primary-80 transition-opacity hover:opacity-80 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60"
          >
            کیف پول من
          </Link>
        </div>

        {tokenPriceToman != null && tokenPriceToman > 0 && (
          <span className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-[#f0d28b] bg-white/95 px-2.5 text-[11px] font-semibold whitespace-nowrap text-[#875800] tabular-nums shadow-[0_2px_8px_rgba(208,144,29,0.1)]">
            <span>هر توکن:</span>
            <span className="font-bold text-primary-80">
              {formatNumber(tokenPriceToman)}
            </span>
            <span className="text-[10px] text-neutral-60">تومان</span>
          </span>
        )}
      </div>

      {/* Balance row */}
      <div className="relative z-10 flex min-h-21 flex-col justify-center gap-0.5 pe-38 pb-1">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[32px] leading-none font-extrabold tracking-tight text-primary-80 tabular-nums sm:text-[34px]">
            {formatNumber(balance)}
          </span>
          <span className="text-heading-6 font-bold text-primary-80">توکن</span>
        </div>
        <p className="text-[11.5px] font-medium text-neutral-60">
          موجودی توکن شما
        </p>
      </div>

      {/* Bottom CTA button */}
      <Button
        type="button"
        tone="accent"
        size="lg"
        onClick={onIncreaseTokens}
        startIcon={<Plus className="size-5 stroke-[2.5]" />}
        className="relative z-20 h-[42px] w-full cursor-pointer touch-manipulation rounded-[12px] bg-gradient-to-b from-[#ffb82e] to-[#f29d18] text-button-lg font-bold text-white shadow-[0_6px_16px_rgba(242,157,24,0.32)] transition-all hover:from-[#ffc247] hover:to-[#f5a623] active:scale-[0.99] active:brightness-95"
      >
        افزایش توکن
      </Button>
    </section>
  );
}

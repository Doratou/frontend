import { ArrowDownLeft, ArrowUpRight, Coins } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/utils/format';

export interface WalletHeroCardProps {
  balance: number;
  totalPurchased: number;
  totalSpent: number;
  tokenRateToman: number;
  onOpenTransactions: () => void;
}

export function WalletHeroCard({
  balance,
  totalPurchased,
  totalSpent,
  tokenRateToman,
  onOpenTransactions,
}: WalletHeroCardProps) {
  const estimatedValueToman = balance * tokenRateToman;

  return (
    <section
      aria-label="موجودی کیف پول"
      className="relative overflow-hidden rounded-[22px] p-4.5 text-white shadow-[0_14px_32px_rgba(35,31,94,0.22)] sm:rounded-[24px] sm:p-6"
      style={{
        backgroundImage:
          'linear-gradient(135deg, #4b419e 0%, #372d85 45%, #241d61 100%)',
      }}
    >
      {/* Decorative translucent rings & stacked coin silhouette on the end side */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -start-10 -top-16 size-52 rounded-full border border-white/10 bg-white/[0.03]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute end-1/4 -bottom-24 size-72 rounded-full border border-white/10"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 180 180"
        fill="none"
        className="pointer-events-none absolute end-6 top-4 hidden size-40 text-white/[0.06] sm:block"
      >
        <ellipse
          cx="90"
          cy="44"
          rx="54"
          ry="18"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <path
          d="M36 44v26c0 9.941 24.177 18 54 18s54-8.059 54-18V44"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <path
          d="M36 70v26c0 9.941 24.177 18 54 18s54-8.059 54-18V70"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <path
          d="M36 96v26c0 9.941 24.177 18 54 18s54-8.059 54-18V96"
          stroke="currentColor"
          strokeWidth="2.5"
        />
      </svg>

      {/* Subtle gold 4-point sparkles */}
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="pointer-events-none absolute start-[36%] top-7 size-3.5 text-accent-40/85"
        fill="currentColor"
      >
        <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="pointer-events-none absolute start-[44%] top-22 size-2.5 text-accent-30/70"
        fill="currentColor"
      >
        <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
      </svg>

      <div className="relative flex flex-col gap-5">
        {/* Top row: Balance & history CTA */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col items-start gap-2">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-xl bg-accent-40 text-accent-80 shadow-[0_4px_12px_rgba(249,178,51,0.35)]"
              >
                <Coins className="size-5" />
              </span>
              <span className="text-paragraph-sm font-medium text-white/85">
                موجودی توکن شما
              </span>
            </div>

            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-[40px] leading-none font-extrabold tracking-tight text-white tabular-nums sm:text-[46px]">
                {formatNumber(balance)}
              </span>
              <span className="text-heading-5 font-bold text-accent-40">
                توکن
              </span>
            </div>

            <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-caption text-white/90 backdrop-blur-xs">
              <span>
                ارزش موجودی ≈ {formatNumber(estimatedValueToman)} تومان
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="lg"
            radius="md"
            onClick={onOpenTransactions}
            className="h-10.5 w-full shrink-0 bg-white px-5 text-button-sm font-bold text-primary-80 shadow-[0_4px_14px_rgba(15,10,50,0.18)] hover:bg-primary-10 active:bg-primary-20 sm:h-10 sm:w-auto"
          >
            تاریخچه‌ی تراکنش‌ها
          </Button>
        </div>

        {/* Bottom row: Purchased & Spent glass stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.08] px-3.5 py-3 backdrop-blur-xs sm:px-4">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/12 text-white/90 sm:size-10"
            >
              <ArrowDownLeft className="size-4.5 sm:size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-caption text-white/70">
                <span className="sm:hidden">خرید</span>
                <span className="hidden sm:inline">مجموع خرید</span>
              </p>
              <p className="mt-0.5 truncate text-heading-mobile-6 font-bold text-white tabular-nums sm:text-heading-6">
                {formatNumber(totalPurchased)} توکن
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.08] px-3.5 py-3 backdrop-blur-xs sm:px-4">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/12 text-white/90 sm:size-10"
            >
              <ArrowUpRight className="size-4.5 sm:size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-caption text-white/70">مصرف‌شده</p>
              <p className="mt-0.5 truncate text-heading-mobile-6 font-bold text-white tabular-nums sm:text-heading-6">
                {formatNumber(totalSpent)} توکن
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

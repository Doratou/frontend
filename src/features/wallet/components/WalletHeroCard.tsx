import { ArrowDownLeft, ArrowUpRight, ChevronLeft, Coins } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/utils/format';

export interface WalletHeroCardProps {
  balance: number;
  totalPurchased: number;
  totalSpent: number;
  estimatedValueToman: number | null;
  onOpenTransactions: () => void;
}

const COIN_Y = [172, 146, 120, 94];

const STARS = [
  { cls: 'start-[8%] top-[18%] size-1', delay: '0s' },
  { cls: 'start-[22%] top-[10%] size-1.5', delay: '0.8s' },
  { cls: 'start-[34%] top-[28%] size-1', delay: '1.6s' },
  { cls: 'start-[47%] top-[12%] size-1', delay: '0.4s' },
  { cls: 'start-[58%] top-[34%] size-1.5', delay: '1.2s' },
  { cls: 'start-[66%] top-[16%] size-1', delay: '2s' },
  { cls: 'start-[14%] top-[46%] size-1', delay: '1s' },
];

export function WalletHeroCard({
  balance,
  totalPurchased,
  totalSpent,
  estimatedValueToman,
  onOpenTransactions,
}: WalletHeroCardProps) {
  return (
    <section
      aria-label="موجودی کیف پول"
      className="relative isolate overflow-hidden rounded-[22px] p-4 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] sm:rounded-[26px] sm:p-7"
      style={{
        // نور طلایی دقیقاً پشت ستون سکه‌ها (سمت چپ کارت) قرار می‌گیرد
        backgroundImage:
          'radial-gradient(38% 80% at 12% 42%, rgba(249,178,51,0.26) 0%, rgba(249,178,51,0) 70%), linear-gradient(135deg, #5146b3 0%, #372d85 48%, #211a5a 100%)',
      }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 800 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-28 w-full sm:h-32"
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

      {STARS.map((star) => (
        <span
          key={star.cls}
          aria-hidden="true"
          style={{ animationDelay: star.delay }}
          className={`pointer-events-none absolute -z-10 rounded-full bg-white/70 motion-safe:animate-pulse ${star.cls}`}
        />
      ))}
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="pointer-events-none absolute end-[34%] top-5 -z-10 size-3 text-accent-40 sm:hidden"
        fill="currentColor"
      >
        <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="pointer-events-none absolute start-[40%] top-8 -z-10 hidden size-3.5 text-accent-40 sm:block"
        fill="currentColor"
      >
        <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="pointer-events-none absolute start-[52%] top-1/2 -z-10 hidden size-2.5 text-accent-30/80 sm:block"
        fill="currentColor"
      >
        <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
      </svg>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex min-w-0 flex-col gap-3.5 sm:gap-7">
          <div className="flex flex-col items-start gap-1.5 sm:gap-2">
            <div className="flex items-center gap-2 sm:gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-accent-30 to-accent-40 text-accent-80 shadow-[0_4px_14px_rgba(249,178,51,0.45)] ring-4 ring-accent-40/20 sm:size-9"
              >
                <Coins className="size-4.5 sm:size-5" />
              </span>
              <span className="text-paragraph-sm font-medium text-white/80">
                موجودی توکن شما
              </span>
            </div>

            <div className="mt-0.5 flex items-baseline gap-2 sm:mt-1">
              <span className="text-[36px] leading-none font-extrabold tracking-tight tabular-nums drop-shadow-[0_2px_10px_rgba(15,10,50,0.35)] sm:text-[60px]">
                {formatNumber(balance)}
              </span>
              <span className="text-heading-5 font-bold text-accent-40">
                توکن
              </span>
            </div>

            {estimatedValueToman != null && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-caption text-white/90 backdrop-blur-xs sm:px-3.5 sm:py-1">
                ارزش موجودی ≈
                <b className="font-bold tabular-nums">
                  {formatNumber(estimatedValueToman)}
                </b>
                تومان
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:gap-3">
            <div className="flex items-center gap-2.5 rounded-2xl border border-white/12 bg-gradient-to-b from-white/[0.13] to-white/[0.05] px-3 py-2 backdrop-blur-xs sm:min-w-52 sm:gap-3 sm:px-4 sm:py-3">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white sm:size-10"
              >
                <ArrowDownLeft className="size-4 sm:size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-caption text-white/70">
                  <span className="sm:hidden">خرید</span>
                  <span className="hidden sm:inline">مجموع خرید</span>
                </p>
                <p className="mt-0.5 truncate text-heading-mobile-6 font-bold tabular-nums sm:text-heading-6">
                  {formatNumber(totalPurchased)} توکن
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-2xl border border-white/12 bg-gradient-to-b from-white/[0.13] to-white/[0.05] px-3 py-2 backdrop-blur-xs sm:min-w-52 sm:gap-3 sm:px-4 sm:py-3">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent-40/20 text-accent-40 sm:size-10"
              >
                <ArrowUpRight className="size-4 sm:size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-caption text-white/70">مصرف‌شده</p>
                <p className="mt-0.5 truncate text-heading-mobile-6 font-bold tabular-nums sm:text-heading-6">
                  {formatNumber(totalSpent)} توکن
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 sm:w-60 sm:shrink-0 sm:gap-5">
          <div className="absolute end-2 top-2 size-22 sm:relative sm:end-auto sm:top-auto sm:size-44">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-7 hidden rounded-full border border-white/10 sm:block"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1 hidden rounded-full border border-white/10 bg-white/[0.04] sm:block"
            />

            <svg
              aria-hidden="true"
              viewBox="0 0 200 220"
              className="relative size-full drop-shadow-[0_0_28px_rgba(249,178,51,0.35)]"
            >
              <defs>
                <linearGradient id="hero-coin-side" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor="#B8760E" />
                  <stop offset="0.5" stopColor="#F2A71E" />
                  <stop offset="1" stopColor="#A86A0B" />
                </linearGradient>
                <linearGradient id="hero-coin-top" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="#FFEBA8" />
                  <stop offset="1" stopColor="#F9B233" />
                </linearGradient>
              </defs>

              <ellipse
                cx="100"
                cy="206"
                rx="72"
                ry="10"
                fill="#0F0A32"
                fillOpacity="0.35"
              />

              {COIN_Y.map((y) => (
                <g key={y}>
                  <path
                    d={`M40 ${y} v16 a60 22 0 0 0 120 0 v-16 z`}
                    fill="url(#hero-coin-side)"
                  />
                  <ellipse
                    cx="100"
                    cy={y}
                    rx="60"
                    ry="22"
                    fill="url(#hero-coin-top)"
                  />
                  <ellipse
                    cx="100"
                    cy={y}
                    rx="44"
                    ry="15"
                    fill="none"
                    stroke="#C98512"
                    strokeOpacity="0.45"
                    strokeWidth="2"
                  />
                </g>
              ))}

              <g transform="rotate(-9 100 66)">
                <path
                  d="M44 66 v14 a56 20 0 0 0 112 0 v-14 z"
                  fill="url(#hero-coin-side)"
                />
                <ellipse
                  cx="100"
                  cy="66"
                  rx="56"
                  ry="20"
                  fill="url(#hero-coin-top)"
                />
                <ellipse
                  cx="100"
                  cy="66"
                  rx="41"
                  ry="14"
                  fill="none"
                  stroke="#C98512"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                />
              </g>
            </svg>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="lg"
            radius="md"
            onClick={onOpenTransactions}
            className="group h-9.5 w-full justify-center gap-1.5 bg-white px-5 text-button-sm font-bold text-primary-80 shadow-[0_6px_18px_rgba(15,10,50,0.25)] hover:bg-primary-10 active:bg-primary-20 sm:h-10 sm:w-auto"
          >
            <span>تاریخچه‌ی تراکنش‌ها</span>
            <ChevronLeft
              aria-hidden="true"
              className="size-4 text-primary-60 transition-transform group-hover:-translate-x-0.5"
            />
          </Button>
        </div>
      </div>
    </section>
  );
}

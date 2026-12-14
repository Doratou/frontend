import { useEffect, useState } from 'react';
import { formatNumber } from '@/utils/format';

export interface PremiumExpiryBannerProps {
  remainingDays: number;
  canManage: boolean;
  onRenewClick: () => void;
  onDismiss?: () => void;
}

const TICKER_INTERVAL_MS = 3400;

export function PremiumExpiryBanner({
  remainingDays,
  canManage,
  onRenewClick,
}: PremiumExpiryBannerProps) {
  const messages = [
    <span key="expiry">
      {remainingDays <= 0 ? (
        <>
          اشتراک «پرو»{' '}
          <strong className="font-bold text-danger-50">
            به‌زودی تمام می‌شود!
          </strong>
        </>
      ) : (
        <>
          پریمیوم تا{' '}
          <strong className="font-bold text-[#c2410c] tabular-nums">
            {formatNumber(remainingDays)} روز دیگر
          </strong>{' '}
          تمام می‌شود!
        </>
      )}
    </span>,
    <span key="settle">
      پس از پایان، اکیپ وارد{' '}
      <strong className="font-bold text-[#018576]">تسویه</strong> می‌شود!
    </span>,
    <span key="archive">
      بعد از تسویه، اکیپ{' '}
      <strong className="font-bold text-[#018576]">آرشیو</strong> می‌شود!
    </span>,
    ...(canManage
      ? [
          <span key="renew">
            برای ادامه بدون وقفه،{' '}
            <strong className="font-bold text-[#018576]">تمدید کنید!</strong>
          </span>,
        ]
      : []),
  ];

  const [ticker, setTicker] = useState<{
    active: number;
    prev: number | null;
    cycle: number;
  }>({ active: 0, prev: null, cycle: 0 });

  const messageCount = messages.length;

  useEffect(() => {
    if (messageCount <= 1) return;
    const timer = window.setInterval(() => {
      setTicker((current) => ({
        active: (current.active + 1) % messageCount,
        prev: current.active,
        cycle: current.cycle + 1,
      }));
    }, TICKER_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [messageCount]);

  return (
    <div
      role="status"
      dir="rtl"
      className="mx-3 flex h-11.5 items-center justify-between gap-2.5 rounded-full bg-[linear-gradient(90deg,#fff3e4_0%,#fff7ed_58%,rgba(255,255,255,0)_96%)] py-1.5 pr-1 pl-1.5 md:mx-0"
    >
      {/* Right: Pro Badge matching reference D-shape (curved right, soft-rounded left) */}
      <span
        aria-hidden="true"
        className="flex shrink-0 items-center justify-center rounded-l-[5px] rounded-r-full bg-linear-to-br from-[#e6a42b] to-[#c47f10] px-2.5 py-1 text-xs leading-none font-extrabold tracking-tight text-white shadow-2xs"
      >
        Pro
      </span>

      {/* Center: Vertical Rolling Ticker */}
      <div className="relative h-5.5 min-w-0 flex-1 overflow-hidden">
        {ticker.prev !== null && ticker.prev !== ticker.active && (
          <div
            key={`out-${ticker.cycle}-${ticker.prev}`}
            aria-hidden="true"
            className="dorato-ticker-out pointer-events-none absolute inset-0 flex items-center text-right text-[11px] leading-5 font-medium whitespace-nowrap text-neutral-80 sm:text-xs"
          >
            {messages[ticker.prev]}
          </div>
        )}
        <div
          key={`in-${ticker.cycle}-${ticker.active}`}
          className={`${
            ticker.prev !== null ? 'dorato-ticker-in' : ''
          } absolute inset-0 flex items-center text-right text-[11px] leading-5 font-medium whitespace-nowrap text-neutral-80 sm:text-xs`}
        >
          {messages[ticker.active]}
        </div>
      </div>

      {/* Left: White Pill Renew CTA tucked into the rounded end */}
      {canManage && (
        <button
          type="button"
          onClick={onRenewClick}
          className="m-0 flex h-8.5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white px-4.5 text-xs font-bold whitespace-nowrap text-[#b45309] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all hover:bg-[#fffaf2] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d0901d]"
        >
          تمدید
        </button>
      )}
    </div>
  );
}

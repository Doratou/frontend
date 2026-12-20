import { Link } from 'react-router';
import { ChevronLeft, Clock, Headphones, Info } from 'lucide-react';
import coinIcon from '@/assets/header/coin.svg';
import completionGiftIcon from '@/assets/profile/completion-gift.webp';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/utils/format';

export interface WalletTokenValueCardProps {
  tokenRateToman: number | null;
  rateUpdatedAt: string | null;
}

export function WalletTokenValueCard({
  tokenRateToman,
  rateUpdatedAt,
}: WalletTokenValueCardProps) {
  return (
    <section
      aria-label="ارزش توکن"
      className="relative isolate flex flex-col gap-2.5 overflow-hidden rounded-[20px] border border-primary-10 bg-gradient-to-br from-white via-white to-accent-10/70 p-3.5 sm:gap-5 sm:rounded-[24px] sm:p-6"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -end-12 -top-12 -z-10 size-44 rounded-full bg-accent-10 blur-3xl"
      />
      <img
        src={coinIcon}
        alt=""
        aria-hidden="true"
        width={120}
        height={120}
        className="pointer-events-none absolute -start-5 -bottom-5 -z-10 size-28 rotate-[-12deg] object-contain opacity-[0.12]"
      />

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-white shadow-[0_2px_10px_rgba(58,53,135,0.12)] ring-4 ring-accent-10 sm:size-11"
          >
            <img
              src={coinIcon}
              alt=""
              width={24}
              height={24}
              className="size-5 object-contain sm:size-6"
            />
          </span>
          <div>
            <h2 className="text-heading-6 font-bold text-primary-80">
              ارزش توکن
            </h2>
            <p className="text-caption text-neutral-50">برای هر ۱ توکن</p>
          </div>
        </div>

        {rateUpdatedAt && (
          <span className="flex items-center gap-1.5 rounded-full bg-primary-10/70 px-2.5 py-1 text-caption text-neutral-60">
            <Clock className="size-3.5 text-primary-60" aria-hidden="true" />
            <span className="font-semibold text-primary-80">
              {rateUpdatedAt}
            </span>
          </span>
        )}
      </div>

      <div className="flex items-baseline gap-2">
        {tokenRateToman != null ? (
          <>
            <span className="text-[28px] leading-none font-extrabold tracking-tight text-primary-80 tabular-nums sm:text-[38px]">
              {formatNumber(tokenRateToman)}
            </span>
            <span className="text-body-2 font-semibold text-neutral-60">
              تومان
            </span>
          </>
        ) : (
          <span className="text-heading-5 font-bold text-neutral-50">
            نرخ موقتاً نامشخص
          </span>
        )}
      </div>

      <p className="flex items-start gap-2 border-t border-primary-10 pt-2.5 text-caption leading-5 text-neutral-50 sm:pt-3.5">
        <Info
          className="mt-0.5 size-4 shrink-0 text-primary-60"
          aria-hidden="true"
        />
        <span>
          نرخ توکن ممکن است تغییر کند؛ مبلغ نهایی هر خرید هنگام پرداخت نمایش
          داده می‌شود.
        </span>
      </p>
    </section>
  );
}

export interface WalletFreeTokensCardProps {
  completedSteps: number;
  totalSteps: number;
  giftTokens: number;
  rewardGranted?: boolean;
}

export function WalletFreeTokensCard({
  completedSteps,
  totalSteps,
  giftTokens,
  rewardGranted = false,
}: WalletFreeTokensCardProps) {
  const safeTotal = Math.max(1, totalSteps);
  const clampedCompleted = Math.min(safeTotal, Math.max(0, completedSteps));
  const percentage = Math.round((clampedCompleted / safeTotal) * 100);
  const isCompleted = rewardGranted || clampedCompleted >= safeTotal;

  return (
    <section
      aria-label="توکن رایگان بگیرید"
      className="flex flex-col gap-2.5 rounded-[20px] border border-accent-20 bg-accent-10/70 p-3.5 sm:gap-3.5 sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-heading-6 font-bold text-accent-80">
            توکن رایگان بگیرید
          </h2>
          <p className="mt-0.5 text-caption leading-5 text-accent-70/90">
            {isCompleted
              ? `همه‌ی مراحل پروفایل تکمیل شد و ${formatNumber(giftTokens)} توکن هدیه دریافت کردید`
              : `با تکمیل پروفایل ${formatNumber(giftTokens)} توکن هدیه می‌گیرید`}
          </p>
        </div>
        <img
          src={completionGiftIcon}
          alt=""
          aria-hidden="true"
          width={56}
          height={56}
          className="size-10 shrink-0 object-contain drop-shadow-[0_6px_12px_rgba(167,112,13,0.22)] select-none sm:size-13"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="درصد تکمیل پروفایل"
          className="h-2 w-full overflow-hidden rounded-full bg-accent-20/80"
        >
          <div
            className="h-full rounded-full bg-accent-40 transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <p className="text-center text-caption text-accent-70 tabular-nums">
          {formatNumber(percentage)}٪ تکمیل شده ·{' '}
          {formatNumber(clampedCompleted)} از {formatNumber(safeTotal)} مرحله
        </p>
      </div>

      <Button
        variant="outline"
        tone="accent"
        size="lg"
        radius="lg"
        asChild
        className="h-9.5 w-full border-accent-30 bg-white text-button-sm font-semibold text-accent-80 hover:bg-accent-10 sm:h-10.5"
      >
        <Link to="/home/profile">
          {isCompleted ? 'مشاهده‌ی پروفایل' : 'تکمیل پروفایل'}
        </Link>
      </Button>
    </section>
  );
}

export interface WalletSupportCardProps {
  onOpenSupport: () => void;
}

export function WalletSupportCard({ onOpenSupport }: WalletSupportCardProps) {
  return (
    <section
      aria-label="پشتیبانی پرداخت"
      className="relative isolate flex flex-col gap-2.5 overflow-hidden rounded-[20px] border border-primary-10 bg-gradient-to-br from-white via-white to-primary-10/70 p-3.5 sm:gap-4 sm:rounded-[24px] sm:p-6"
    >
      {/* تزئین پس‌زمینه: درخشش نرم + آیکون بزرگ و کم‌رنگ */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -end-12 -top-12 -z-10 size-44 rounded-full bg-primary-10 blur-3xl"
      />
      <Headphones
        aria-hidden="true"
        strokeWidth={1.5}
        className="pointer-events-none absolute -start-6 -bottom-6 -z-10 size-32 rotate-[-12deg] text-primary-60 opacity-[0.08]"
      />

      <div className="flex items-start gap-2.5 sm:gap-3">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-white text-primary-70 shadow-[0_2px_10px_rgba(58,53,135,0.12)] ring-4 ring-primary-10 sm:size-11"
        >
          <Headphones className="size-4.5 sm:size-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-heading-6 font-bold text-primary-80">
            مشکلی در پرداخت دارید؟
          </h2>
          <p className="mt-0.5 text-caption leading-5 text-neutral-50 sm:mt-1">
            اگر مبلغ کسر شد ولی توکن اضافه نشد، با ما تماس بگیرید.
          </p>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        tone="primary"
        size="lg"
        radius="lg"
        onClick={onOpenSupport}
        className="group h-9.5 w-full justify-between border-primary-20 bg-white/80 text-button-sm font-semibold text-primary-80 shadow-[0_2px_8px_rgba(58,53,135,0.06)] hover:bg-white sm:h-10.5"
      >
        <span>ارتباط با پشتیبانی</span>
        <ChevronLeft
          aria-hidden="true"
          className="size-4 text-primary-60 transition-transform group-hover:-translate-x-0.5"
        />
      </Button>
    </section>
  );
}

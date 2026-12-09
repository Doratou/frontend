import { Link } from 'react-router';
import { Coins, Gift, Headphones, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/utils/format';

export interface WalletTokenValueCardProps {
  balance: number;
  tokenRateToman: number;
  rateUpdatedAt: string;
}

export function WalletTokenValueCard({
  balance,
  tokenRateToman,
  rateUpdatedAt,
}: WalletTokenValueCardProps) {
  const balanceValueToman = balance * tokenRateToman;

  return (
    <section
      aria-label="ارزش توکن"
      className="flex flex-col gap-3.5 rounded-[20px] border border-white bg-white p-4.5 shadow-[0_4px_14px_rgba(58,53,135,0.05)] sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-10 text-accent-50"
          >
            <Coins className="size-5" />
          </span>
          <div>
            <h2 className="text-heading-6 font-bold text-primary-80">
              ارزش توکن
            </h2>
            <p className="text-caption text-neutral-50">برای هر ۱ توکن</p>
          </div>
        </div>

        <div className="text-end">
          <div className="flex items-baseline justify-end gap-1">
            <span className="text-heading-3 font-extrabold text-primary-80 tabular-nums sm:text-heading-2">
              {formatNumber(tokenRateToman)}
            </span>
            <span className="text-caption font-medium text-neutral-60">
              تومان
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-primary-10 pt-3 text-caption">
        <div className="flex items-center justify-between gap-2">
          <span className="text-neutral-50">ارزش موجودی شما</span>
          <span className="font-bold text-primary-80 tabular-nums">
            {formatNumber(balanceValueToman)} تومان
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-neutral-50">آخرین به‌روزرسانی نرخ</span>
          <span className="font-bold text-primary-80">{rateUpdatedAt}</span>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl bg-primary-10/75 p-3 text-caption leading-5 text-neutral-60">
        <Info
          className="mt-0.5 size-4 shrink-0 text-primary-60"
          aria-hidden="true"
        />
        <p>
          نرخ توکن ممکن است تغییر کند؛ مبلغ نهایی هر خرید هنگام پرداخت نمایش
          داده می‌شود.
        </p>
      </div>
    </section>
  );
}

export interface WalletFreeTokensCardProps {
  completedSteps: number;
  totalSteps: number;
  giftTokens: number;
}

export function WalletFreeTokensCard({
  completedSteps,
  totalSteps,
  giftTokens,
}: WalletFreeTokensCardProps) {
  const safeTotal = Math.max(1, totalSteps);
  const clampedCompleted = Math.min(safeTotal, Math.max(0, completedSteps));
  const percentage = Math.round((clampedCompleted / safeTotal) * 100);
  const isCompleted = clampedCompleted >= safeTotal;

  return (
    <section
      aria-label="توکن رایگان بگیرید"
      className="flex flex-col gap-3.5 rounded-[20px] border border-accent-20 bg-accent-10/70 p-4.5 shadow-[0_4px_14px_rgba(249,178,51,0.08)] sm:p-5"
    >
      <div className="flex items-start gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-20/80 text-accent-70"
        >
          <Gift className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-heading-6 font-bold text-accent-80">
            توکن رایگان بگیرید
          </h2>
          <p className="mt-0.5 text-caption text-accent-70/90">
            {isCompleted
              ? `همه‌ی مراحل پروفایل تکمیل شد و ${formatNumber(giftTokens)} توکن هدیه دریافت کردید`
              : `با تکمیل پروفایل ${formatNumber(giftTokens)} توکن هدیه می‌گیرید`}
          </p>
        </div>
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
        className="w-full border-accent-30 bg-white text-button-sm font-semibold text-accent-80 hover:bg-accent-10"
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
      className="flex flex-col gap-3.5 rounded-[20px] border border-white bg-white p-4.5 shadow-[0_4px_14px_rgba(58,53,135,0.05)] sm:p-5"
    >
      <div className="flex items-start gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-10 text-primary-70"
        >
          <Headphones className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-heading-6 font-bold text-primary-80">
            مشکلی در پرداخت دارید؟
          </h2>
          <p className="mt-0.5 text-caption leading-5 text-neutral-50">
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
        className="w-full border-primary-20 bg-white text-button-sm font-semibold text-primary-80 hover:bg-primary-10/60"
      >
        ارتباط با پشتیبانی
      </Button>
    </section>
  );
}

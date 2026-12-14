import { Coins, RefreshCw } from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import {
  formatPerPersonTokens,
  formatShareTomanRange,
  formatTokens,
  formatTokensAndToman,
} from '../format';
import type { PremiumPaymentsSummary } from '../types';
import { resolveDongShareState } from '../utils';

export interface PremiumDongExpenseCardProps {
  summary: PremiumPaymentsSummary | undefined;
  isLoading: boolean;
  canManage: boolean;
  ownerName?: string;
  onShareToDong: () => void;
  isSharing: boolean;
}

export function PremiumDongExpenseCard({
  summary,
  isLoading,
  canManage,
  ownerName,
  onShareToDong,
  isSharing,
}: PremiumDongExpenseCardProps) {
  if (isLoading && !summary) {
    return (
      <section className="flex w-full flex-col gap-3 rounded-2xl border border-accent-30 bg-accent-10 p-5">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-10.5 w-full rounded-xl" />
      </section>
    );
  }

  if (!summary) return null;

  const dongState = resolveDongShareState(summary);
  const memberCount = summary.sharePreview.memberCount;
  const perPersonTokensLabel = formatPerPersonTokens(
    summary.totalTokens,
    memberCount,
  );
  const perPersonTomanLabel =
    summary.sharePreview.maxShareToman > 0
      ? formatShareTomanRange(summary.sharePreview)
      : null;

  return (
    <section className="flex w-full flex-col gap-3.5 rounded-2xl border border-accent-30 bg-accent-10 p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-heading-5 text-accent-80">
          هزینه‌ی پریمیوم در دنگ
        </h2>
        <span
          className={cn(
            'shrink-0 rounded-full border px-2.5 py-0.5 text-caption font-medium',
            dongState === 'outdated' &&
              'border-warning-30 bg-warning-10 text-warning-60',
            dongState === 'notAdded' &&
              'border-accent-30 bg-white text-accent-80',
            dongState === 'synced' &&
              'border-success-30 bg-success-10 text-success-60',
            dongState === 'unavailable' &&
              'border-neutral-30 bg-white text-neutral-70',
          )}
        >
          {dongState === 'outdated' && 'نیاز به به‌روزرسانی'}
          {dongState === 'notAdded' && 'ثبت‌نشده'}
          {dongState === 'synced' && 'ثبت‌شده در دنگ'}
          {dongState === 'unavailable' && 'قابل ثبت نیست'}
        </span>
      </div>

      <div className="flex flex-col gap-2 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-paragraph-sm text-accent-70">
            مبلغ کل پریمیوم
          </span>
          <span className="font-bold text-accent-80 tabular-nums">
            {formatTokensAndToman(
              summary.totalTokens,
              summary.totalPricedToman > 0 ? summary.totalPricedToman : null,
            )}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-paragraph-sm text-accent-70">
            اعضای حاضر در اکیپ
          </span>
          <span className="font-bold text-accent-80 tabular-nums">
            {formatNumber(memberCount)} نفر
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-paragraph-sm text-accent-70">سهم هر نفر</span>
          <span className="font-bold text-accent-80 tabular-nums">
            {perPersonTomanLabel
              ? `${perPersonTokensLabel} · ${perPersonTomanLabel}`
              : perPersonTokensLabel}
          </span>
        </div>
      </div>

      {dongState === 'outdated' && (
        <div className="rounded-xl bg-warning-10 px-3 py-2 text-right text-caption text-warning-60">
          بعد از آخرین ثبت: {formatNumber(summary.shareableCount)} پرداخت جدید (
          {formatTokens(summary.unsharedTokens)}) در دنگ اعمال نشده است.
        </div>
      )}

      {summary.unpricedCount > 0 && (
        <div className="rounded-xl bg-white/80 px-3 py-2 text-right text-caption text-accent-80">
          {formatNumber(summary.unpricedCount)} پرداخت قدیمی بدون نرخ تومانی ثبت
          شده و در دنگ لحاظ نمی‌شود.
        </div>
      )}

      {canManage &&
        summary.canShare &&
        (dongState === 'notAdded' || dongState === 'outdated') && (
          <LoadingButton
            type="button"
            tone="accent"
            size="lg"
            radius="lg"
            isLoading={isSharing}
            loadingText={
              dongState === 'outdated'
                ? 'در حال به‌روزرسانی…'
                : 'در حال ثبت در دنگ…'
            }
            onClick={onShareToDong}
            startIcon={
              dongState === 'outdated' ? (
                <RefreshCw className="size-5" />
              ) : (
                <Coins className="size-5" />
              )
            }
            className="w-full text-accent-80 hover:text-accent-80"
          >
            {dongState === 'outdated'
              ? 'به‌روزرسانی هزینه در دنگ'
              : 'افزودن هزینه به دنگ'}
          </LoadingButton>
        )}

      <p className="text-right text-caption text-accent-70">
        {!canManage
          ? `ثبت و به‌روزرسانی هزینه در دنگ فقط توسط مالک اکیپ${ownerName ? ` (${ownerName})` : ''} انجام می‌شود.`
          : dongState === 'outdated'
            ? 'همان هزینه‌ی قبلی در دنگ به‌روز می‌شود و هزینه‌ی تکراری ساخته نمی‌شود.'
            : dongState === 'notAdded'
              ? 'یک هزینه‌ی مشترک به اندازه‌ی کل پریمیوم در دنگ ثبت و بین اعضای حاضر تقسیم می‌شود.'
              : dongState === 'synced'
                ? 'همه‌ی پرداخت‌های پریمیوم در دنگ اکیپ ثبت و تقسیم شده است.'
                : 'در حال حاضر پرداخت قابل ثبتی برای دنگ وجود ندارد.'}
      </p>
    </section>
  );
}

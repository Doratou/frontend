import { Coins, RefreshCw } from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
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
  summary: PremiumPaymentsSummary;
  canManage: boolean;
  ownerName?: string;
  onShareToDong: () => void;
  isSharing: boolean;
}

export function PremiumDongExpenseCard({
  summary,
  canManage,
  ownerName,
  onShareToDong,
  isSharing,
}: PremiumDongExpenseCardProps) {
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
    <div className="flex flex-col gap-3 rounded-2xl border border-accent-30 bg-accent-10 p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-heading-6 text-primary-80">
          هزینه‌ی پریمیوم در دنگ
        </h3>
        <span
          className={cn(
            'shrink-0 rounded-lg border px-2.5 py-0.5 text-caption',
            dongState === 'outdated' &&
              'border-warning-30 bg-warning-10 text-warning-60',
            dongState === 'notAdded' &&
              'border-neutral-30 bg-neutral-10 text-neutral-70',
            dongState === 'synced' &&
              'border-success-30 bg-success-10 text-success-60',
            dongState === 'unavailable' &&
              'border-neutral-30 bg-neutral-10 text-neutral-70',
          )}
        >
          {dongState === 'outdated' && 'نیاز به به‌روزرسانی'}
          {dongState === 'notAdded' && 'هنوز در دنگ ثبت نشده'}
          {dongState === 'synced' && 'ثبت‌شده در دنگ'}
          {dongState === 'unavailable' && 'قابل ثبت نیست'}
        </span>
      </div>

      <div className="flex flex-col gap-2 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-paragraph-sm text-neutral-70">
            مبلغ هزینه‌ی دنگ
          </span>
          <span className="font-bold text-primary-80">
            {formatTokensAndToman(
              summary.totalTokens,
              summary.totalPricedToman > 0 ? summary.totalPricedToman : null,
            )}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-paragraph-sm text-neutral-70">
            اعضای حاضر در اکیپ
          </span>
          <span className="font-bold text-primary-80">
            {formatNumber(memberCount)} نفر
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-paragraph-sm text-neutral-70">سهم هر نفر</span>
          <span className="font-bold text-primary-80">
            {perPersonTomanLabel
              ? `${perPersonTokensLabel} · ${perPersonTomanLabel}`
              : perPersonTokensLabel}
          </span>
        </div>
      </div>

      {dongState === 'outdated' && (
        <div className="rounded-lg border border-warning-30 bg-warning-10 px-2.5 py-2 text-right text-caption text-warning-60">
          بعد از آخرین ثبت: {formatNumber(summary.shareableCount)} پرداخت جدید (
          {formatTokens(summary.unsharedTokens)}) در دنگ اعمال نشده است.
        </div>
      )}

      {summary.unpricedCount > 0 && (
        <div className="rounded-lg border border-neutral-30 bg-white px-2.5 py-2 text-right text-caption text-neutral-70">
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
            className="w-full text-primary-80 hover:text-primary-80"
          >
            {dongState === 'outdated'
              ? 'به‌روزرسانی هزینه در دنگ'
              : 'افزودن هزینه به دنگ'}
          </LoadingButton>
        )}

      <p className="text-right text-caption text-neutral-70">
        {!canManage
          ? `ثبت و به‌روزرسانی هزینه در دنگ فقط توسط مالک اکیپ${ownerName ? ` (${ownerName})` : ''} انجام می‌شود.`
          : dongState === 'outdated'
            ? 'با زدن دکمه، کل دنگ دوباره محاسبه می‌شود و همان هزینه‌ی قبلی در دنگ به‌روز می‌شود؛ هزینه‌ی تازه‌ای ساخته نمی‌شود.'
            : dongState === 'notAdded'
              ? 'یک هزینه‌ی مشترک به اندازه‌ی کل پریمیوم در دنگ اکیپ ثبت و بین اعضای حاضر تقسیم می‌شود.'
              : dongState === 'synced'
                ? 'همه‌ی پرداخت‌های پریمیوم در دنگ اکیپ ثبت و بین اعضا تقسیم شده است.'
                : 'در حال حاضر پرداخت قابل ثبتی برای دنگ وجود ندارد.'}
      </p>
    </div>
  );
}

import { useState } from 'react';
import {
  BarChart3,
  ChevronLeft,
  Cloud,
  Coins,
  Crown,
  FileText,
  Info,
  Plus,
  RefreshCw,
  Sparkles,
  Users,
} from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import {
  formatPerPersonTokens,
  formatPersianLongDate,
  formatShareTomanRange,
  formatTokens,
  formatTokensAndToman,
  getPaymentKindTitle,
} from '../format';
import type {
  GroupPlan,
  PremiumPaymentsResponse,
  PremiumTopUpKind,
} from '../types';
import { clampPercent, resolveDongShareState } from '../utils';
import { PremiumQuoteErrorAlert } from './PremiumQuoteErrorAlert';

export interface PremiumActiveMobileViewProps {
  groupTitle: string;
  plan: GroupPlan;
  canManage: boolean;
  remainingDays: number;
  memberLimit: number;
  freeMemberSlots: number;
  storageUsedMib: number;
  storageLimitMib: number;
  storageFreeMib: number;
  hamyarTotal: number;
  hamyarRemaining: number;
  isHamyarExhausted: boolean;
  paymentsData: PremiumPaymentsResponse | undefined;
  isPaymentsLoading: boolean;
  isPaymentsError: boolean;
  paymentsErrorMessage: string | null;
  onRetryPayments: () => void;
  onOpenModal: (kind: PremiumTopUpKind) => void;
  onOpenInfo: () => void;
  onShareToDong: () => void;
  isSharing: boolean;
}

export function PremiumActiveMobileView({
  groupTitle,
  plan,
  canManage,
  remainingDays,
  memberLimit,
  freeMemberSlots,
  storageUsedMib,
  storageLimitMib,
  storageFreeMib,
  hamyarTotal,
  hamyarRemaining,
  isHamyarExhausted,
  paymentsData,
  isPaymentsLoading,
  isPaymentsError,
  paymentsErrorMessage,
  onRetryPayments,
  onOpenModal,
  onOpenInfo,
  onShareToDong,
  isSharing,
}: PremiumActiveMobileViewProps) {
  const [historyOpen, setHistoryOpen] = useState(false);

  const summary = paymentsData?.summary;
  const dongState = summary ? resolveDongShareState(summary) : null;
  const paymentItems = paymentsData?.items ?? [];

  const statusBadgeText =
    plan.status === 'SETTLING'
      ? 'در حال تسویه'
      : plan.status === 'CLOSED'
        ? 'بسته / آرشیوشده'
        : 'حساب پریمیوم فعال';

  return (
    <div dir="rtl" className="flex flex-col gap-4 md:hidden">
      {/* Top Golden Summary Card */}
      <section className="flex flex-col gap-2.5 rounded-2xl border border-[#f2d7ad] bg-linear-to-b from-[#fffbf2] to-[#fff4e2] p-4 shadow-[0_4px_16px_-6px_rgba(208,144,29,0.22)]">
        <div className="flex items-center gap-2">
          <Crown className="size-5 shrink-0 text-[#d0901d]" />
          <h2 className="truncate text-sm font-bold text-neutral-90">
            {groupTitle}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#fcebd0] px-2.5 py-1 text-[11px] font-semibold text-[#92400e]">
            <Sparkles className="size-3 text-[#d0901d]" />
            <span>{statusBadgeText}</span>
          </span>
        </div>

        {plan.status === 'ACTIVE' && (
          <p className="text-xs font-medium text-neutral-70 tabular-nums">
            {formatNumber(remainingDays)} روز مانده
            {plan.premiumUntil
              ? ` (تا ${formatPersianLongDate(plan.premiumUntil)})`
              : ''}
          </p>
        )}

        <div className="mt-0.5 flex items-center justify-between gap-2 pt-1">
          {canManage ? (
            <button
              type="button"
              onClick={() => onOpenModal('duration')}
              className="m-0 flex h-8.5 cursor-pointer items-center justify-center rounded-xl border border-[#d0901d]/60 bg-white px-3.5 text-xs font-bold text-[#92400e] shadow-2xs transition-colors hover:bg-[#fffaf2] active:scale-95"
            >
              تمدید پریمیوم
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={onOpenInfo}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-neutral-70 transition-colors hover:bg-black/5"
          >
            <span>جزئیات اشتراک</span>
            <Info className="size-4 text-neutral-60" />
          </button>
        </div>
      </section>

      {/* Section 1: Resources & Capacities */}
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center gap-1.5 px-0.5">
          <BarChart3 className="size-4 text-[#018576]" />
          <h3 className="text-xs font-bold text-neutral-90">
            وضعیت منابع و ظرفیت‌ها
          </h3>
        </div>

        {/* Members */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-20 bg-white px-3.5 py-3 shadow-2xs">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-right">
            <div className="flex items-center gap-1.5">
              <Users className="size-4 shrink-0 text-[#018576]" />
              <span className="text-xs font-bold text-neutral-90">
                اعضای اکیپ
              </span>
            </div>
            <p className="text-[11px] text-neutral-60 tabular-nums">
              {formatNumber(plan.activeMembers)} از {formatNumber(memberLimit)}{' '}
              نفر{' '}
              <span className="text-neutral-50">
                (
                {freeMemberSlots > 0
                  ? `${formatNumber(freeMemberSlots)} ظرفیت خالی`
                  : 'ظرفیت تکمیل'}
                )
              </span>
            </p>
          </div>

          {canManage && (
            <button
              type="button"
              onClick={() => onOpenModal('members')}
              className="m-0 flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#018576]/45 bg-white px-3 text-[11px] font-bold text-[#018576] transition-colors hover:bg-[#ebfffd] active:scale-95"
            >
              افزایش ظرفیت
            </button>
          )}
        </div>

        {/* Hamyar */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-20 bg-white px-3.5 py-3 shadow-2xs">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-right">
            <div className="flex items-center gap-1.5">
              <Sparkles className="size-4 shrink-0 text-[#018576]" />
              <span className="text-xs font-bold text-neutral-90">
                همیار هوشمند
              </span>
            </div>
            <p className="text-[11px] text-neutral-60 tabular-nums">
              {formatNumber(hamyarRemaining)} از {formatNumber(hamyarTotal)}{' '}
              درخواست باقی‌مانده
            </p>
          </div>

          {canManage && (
            <button
              type="button"
              onClick={() => onOpenModal('hamyar')}
              className={cn(
                'm-0 flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl border px-3 text-[11px] font-bold transition-colors active:scale-95',
                isHamyarExhausted
                  ? 'border-[#d0901d] bg-[#fff7ea] text-[#92400e]'
                  : 'border-[#018576]/45 bg-white text-[#018576] hover:bg-[#ebfffd]',
              )}
            >
              <Plus className="size-3.5" />
              <span>{isHamyarExhausted ? 'تمدید' : 'افزودن'}</span>
            </button>
          )}
        </div>

        {/* Gallery Storage */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-20 bg-white px-3.5 py-3 shadow-2xs">
          <div className="flex min-w-0 flex-1 flex-col gap-1 text-right">
            <div className="flex items-center gap-1.5">
              <Cloud className="size-4 shrink-0 text-[#018576]" />
              <span className="text-xs font-bold text-neutral-90">
                فضای گالری
              </span>
            </div>
            <p className="text-[11px] text-neutral-60 tabular-nums">
              {formatNumber(storageUsedMib)} از {formatNumber(storageLimitMib)}{' '}
              مگابایت{' '}
              <span className="text-neutral-50">
                ({formatNumber(storageFreeMib)}MB آزاد)
              </span>
            </p>
            <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-20/80">
              <div
                style={{
                  width: `${clampPercent(storageUsedMib, storageLimitMib)}%`,
                }}
                className="h-full rounded-full bg-[#018576]"
              />
            </div>
          </div>

          {canManage && (
            <button
              type="button"
              onClick={() => onOpenModal('storage')}
              className="m-0 flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#018576]/45 bg-white px-3 text-[11px] font-bold text-[#018576] transition-colors hover:bg-[#ebfffd] active:scale-95"
            >
              <Plus className="size-3.5" />
              <span>افزایش فضا</span>
            </button>
          )}
        </div>
      </section>

      {/* Section 2: Dong & Premium Expenses */}
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center gap-1.5 px-0.5">
          <Coins className="size-4 text-[#d0901d]" />
          <h3 className="text-xs font-bold text-neutral-90">
            دنگ و هزینه‌های پریمیوم
          </h3>
        </div>

        {isPaymentsLoading && !summary ? (
          <Skeleton className="h-28 w-full rounded-2xl" />
        ) : summary ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-3.5 shadow-2xs">
            <div className="grid grid-cols-2 divide-x divide-x-reverse divide-neutral-20">
              <div className="flex flex-col gap-0.5 pl-3 text-right">
                <span className="text-[11px] text-neutral-60">مبلغ کل:</span>
                <span className="text-xs font-bold text-neutral-90 tabular-nums">
                  {formatTokensAndToman(summary.totalTokens)}
                </span>
              </div>

              <div className="flex flex-col gap-0.5 pr-3 text-right">
                <span className="text-[11px] text-neutral-60">
                  سهم هر نفر:
                </span>
                <span className="text-xs font-bold text-neutral-90 tabular-nums">
                  {summary.sharePreview.maxShareToman > 0
                    ? `${formatShareTomanRange(summary.sharePreview)} (${formatPerPersonTokens(summary.totalTokens, summary.sharePreview.memberCount)})`
                    : formatPerPersonTokens(
                        summary.totalTokens,
                        summary.sharePreview.memberCount,
                      )}
                </span>
              </div>
            </div>

            {dongState === 'synced' ? (
              <div className="flex items-center justify-center rounded-xl bg-[#ecfdf5] px-3 py-1.5 text-[11px] font-semibold text-[#018576]">
                ✓ ثبت و تقسیم شده در دنگ اکیپ
              </div>
            ) : (
              canManage &&
              (dongState === 'notAdded' || dongState === 'outdated') && (
                <LoadingButton
                  type="button"
                  tone="secondary"
                  size="sm"
                  radius="md"
                  loading={isSharing}
                  onClick={onShareToDong}
                  startIcon={<RefreshCw className="size-3.5" />}
                  className="w-full"
                >
                  {dongState === 'outdated'
                    ? 'به‌روزرسانی هزینه در دنگ'
                    : 'ثبت و تقسیم در دنگ اکیپ'}
                </LoadingButton>
              )
            )}
          </div>
        ) : null}
      </section>

      {/* Section 3: Collapsible Payment History */}
      <section className="flex flex-col">
        <div className="overflow-hidden rounded-2xl border border-neutral-20 bg-white shadow-2xs">
          <button
            type="button"
            aria-expanded={historyOpen}
            onClick={() => setHistoryOpen((prev) => !prev)}
            className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-3 text-right transition-colors hover:bg-neutral-10/60"
          >
            <div className="flex items-center gap-2">
              <FileText className="size-4 text-[#018576]" />
              <span className="text-xs font-bold text-neutral-90 tabular-nums">
                تاریخچه پرداخت‌ها ({formatNumber(paymentItems.length)} مورد)
              </span>
            </div>
            <ChevronLeft
              className={cn(
                'size-4 text-neutral-60 transition-transform duration-200',
                historyOpen && '-rotate-90',
              )}
            />
          </button>

          {historyOpen && (
            <div className="border-t border-neutral-20 px-3.5 py-3">
              {isPaymentsLoading && !paymentsData ? (
                <Skeleton className="h-14 w-full rounded-xl" />
              ) : isPaymentsError ? (
                <PremiumQuoteErrorAlert
                  message={
                    paymentsErrorMessage ?? 'دریافت تاریخچه پرداخت‌ها انجام نشد.'
                  }
                  onRetry={onRetryPayments}
                  className="rounded-xl p-3"
                />
              ) : paymentItems.length > 0 ? (
                <div className="flex flex-col divide-y divide-neutral-20">
                  {paymentItems.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0 flex-1 text-right">
                        <p className="truncate text-xs font-semibold text-neutral-90">
                          {getPaymentKindTitle(payment)}
                        </p>
                        <p className="text-[11px] text-neutral-60">
                          {formatPersianLongDate(payment.purchasedAt)}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-[#018576] tabular-nums">
                        {formatTokens(payment.tokensSpent)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-2 text-center text-xs text-neutral-60">
                  هنوز پرداختی ثبت نشده است.
                </p>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

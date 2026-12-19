import type { ReactNode } from 'react';
import { useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  Cloud,
  Crown,
  FileText,
  Info,
  RefreshCw,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import {
  formatPerPersonTokens,
  formatPersianLongDate,
  formatShareTomanRange,
  formatTokens,
  formatToman,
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

function MobileResourceRow({
  icon,
  iconClassName,
  title,
  subtitle,
  progressPercent,
  action,
}: {
  icon: ReactNode;
  iconClassName?: string;
  title: string;
  subtitle: ReactNode;
  progressPercent?: number;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border border-neutral-20/80 bg-white px-3.5 py-3">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span
          aria-hidden="true"
          className={cn(
            'grid size-11 shrink-0 place-items-center rounded-full bg-neutral-10',
            iconClassName,
          )}
        >
          {icon}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-right">
          <span className="truncate text-[13px] font-bold text-neutral-80">
            {title}
          </span>
          <p className="text-xs font-normal text-neutral-60 tabular-nums">
            {subtitle}
          </p>
          {progressPercent !== undefined && (
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-20/80">
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full rounded-full bg-[#018576]"
              />
            </div>
          )}
        </div>
      </div>
      {action}
    </div>
  );
}

export function PremiumActiveMobileView({
  groupTitle: _groupTitle,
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
  const [historyTab, setHistoryTab] = useState<'current' | 'past'>('current');

  const summary = paymentsData?.summary;
  const dongState = summary ? resolveDongShareState(summary) : null;
  const paymentItems = paymentsData?.items ?? [];
  void _groupTitle;

  const rowActionClass =
    'm-0 inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#018576] transition-colors hover:bg-secondary-10/60 active:scale-95';

  return (
    <div dir="rtl" className="flex flex-col gap-4">
      {/* Top Golden Membership Card */}
      <section className="relative flex min-h-44 flex-col justify-between gap-7 overflow-hidden rounded-2xl bg-linear-to-bl from-[#b06f0b] via-[#d0901d] to-[#e6ab3c] p-5 text-white">
        {/* Fading repeating crown pattern + large crown watermark on the left */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 h-full w-3/5 text-white/15 [mask-image:linear-gradient(to_right,black,transparent)]"
        >
          <defs>
            <pattern
              id="premium-crown-pattern"
              width="34"
              height="34"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-14)"
            >
              <path
                d="M7 22L5.5 11.5L11.5 16L17 9.5L22.5 16L28.5 11.5L27 22H7Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#premium-crown-pattern)" />
        </svg>
        <Crown
          aria-hidden="true"
          strokeWidth={1.3}
          className="pointer-events-none absolute -bottom-6 -left-5 size-36 -rotate-12 text-white/15"
        />

        <button
          type="button"
          onClick={onOpenInfo}
          className="absolute top-3.5 left-3.5 z-10 inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs transition-colors hover:bg-white/25"
        >
          <span>جزئیات</span>
          <Info className="size-3.5 text-white/90" />
        </button>

        <div className="relative flex flex-col gap-1.5 pe-20">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/20 text-white backdrop-blur-xs"
            >
              <Crown className="size-4.5" />
            </span>
            <h2 className="truncate text-[15px] font-extrabold text-white">
              گروه پرمیوم فعال
            </h2>
          </div>
          <p className="text-xs font-medium text-white/90">
            همه امکانات ویژه برای اکیپ شما فعال است.
          </p>
        </div>

        <div className="relative flex items-end justify-between gap-3">
          {plan.status === 'ACTIVE' ? (
            <div className="flex w-fit flex-col gap-2">
              {plan.premiumUntil && (
                <div className="flex items-baseline gap-1.5 text-white">
                  <span className="text-[11px] font-medium text-white/80">
                    اعتبار تا:
                  </span>
                  <span className="text-sm font-extrabold tabular-nums">
                    {formatPersianLongDate(plan.premiumUntil)}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-1.5 border-t border-white/25 pt-2 text-xs font-medium text-white/95 tabular-nums">
                <CalendarDays
                  className="size-3.5 text-white/85"
                  aria-hidden="true"
                />
                <span className="text-sm font-extrabold text-white">
                  {formatNumber(remainingDays)}
                </span>
                <span>روز مانده از اشتراک</span>
              </div>
            </div>
          ) : (
            <span />
          )}

          {canManage && (
            <button
              type="button"
              onClick={() => onOpenModal('duration')}
              className="m-0 flex h-8.5 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white px-4 text-xs font-extrabold text-[#92400e] shadow-sm transition-all hover:bg-[#fffaf0] active:scale-95"
            >
              تمدید
            </button>
          )}
        </div>
      </section>

      {/* Section 1: Resources & Capacities */}
      <section className="flex flex-col gap-2.5">
        <div className="px-0.5">
          <h3 className="text-base font-bold text-neutral-90">
            وضعیت منابع و ظرفیت‌ها
          </h3>
        </div>

        <div className="flex flex-col gap-2.5">
          <MobileResourceRow
            icon={<Users className="size-5" strokeWidth={1.8} />}
            iconClassName="text-primary-60"
            title="اعضای اکیپ"
            subtitle={
              <>
                {formatNumber(plan.activeMembers)} از {formatNumber(memberLimit)}{' '}
                نفر •{' '}
                {freeMemberSlots > 0
                  ? `${formatNumber(freeMemberSlots)} ظرفیت خالی`
                  : 'ظرفیت تکمیل'}
              </>
            }
            action={
              canManage ? (
                <button
                  type="button"
                  onClick={() => onOpenModal('members')}
                  className={rowActionClass}
                >
                  <span>افزایش</span>
                  <ChevronLeft className="size-3.5" aria-hidden="true" />
                </button>
              ) : undefined
            }
          />

          <MobileResourceRow
            icon={<Sparkles className="size-5" strokeWidth={1.8} />}
            iconClassName="text-[#d0901d]"
            title="همیار هوشمند"
            subtitle={`${formatNumber(hamyarRemaining)} از ${formatNumber(hamyarTotal)} درخواست باقی‌مانده`}
            action={
              canManage ? (
                <button
                  type="button"
                  onClick={() => onOpenModal('hamyar')}
                  className={cn(
                    rowActionClass,
                    isHamyarExhausted && 'text-[#92400e] hover:bg-[#fff7ea]',
                  )}
                >
                  <span>{isHamyarExhausted ? 'تمدید' : 'افزودن'}</span>
                  <ChevronLeft className="size-3.5" aria-hidden="true" />
                </button>
              ) : undefined
            }
          />

          <MobileResourceRow
            icon={<Cloud className="size-5" strokeWidth={1.8} />}
            iconClassName="text-[#018576]"
            title="فضای گالری"
            subtitle={`${formatNumber(storageUsedMib)} از ${formatNumber(storageLimitMib)} مگابایت • ${formatNumber(storageFreeMib)}MB آزاد`}
            progressPercent={clampPercent(storageUsedMib, storageLimitMib)}
            action={
              canManage ? (
                <button
                  type="button"
                  onClick={() => onOpenModal('storage')}
                  className={rowActionClass}
                >
                  <span>افزایش</span>
                  <ChevronLeft className="size-3.5" aria-hidden="true" />
                </button>
              ) : undefined
            }
          />
        </div>
      </section>

      {/* Section 2: Dong & Premium Expenses */}
      <section className="flex flex-col gap-2.5">
        <div className="px-0.5">
          <h3 className="text-base font-bold text-neutral-90">
            دنگ و هزینه‌های پریمیوم
          </h3>
        </div>

        {isPaymentsLoading && !summary ? (
          <Skeleton className="h-28 w-full rounded-2xl" />
        ) : summary ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-3.5 shadow-2xs">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex flex-col gap-1 rounded-xl bg-[#faf8f4] p-3 text-right">
                <span className="text-[11px] text-neutral-60">
                  مبلغ کل پریمیوم
                </span>
                <span className="text-neutral-90 text-sm font-bold tabular-nums">
                  {formatTokens(summary.totalTokens)}
                </span>
                {summary.totalPricedToman > 0 && (
                  <span className="text-[11px] text-neutral-60 tabular-nums">
                    {formatToman(summary.totalPricedToman)}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1 rounded-xl bg-[#faf8f4] p-3 text-right">
                <span className="text-[11px] text-neutral-60">
                  سهم هر عضو (دنگ)
                </span>
                <span className="text-neutral-90 text-sm font-bold tabular-nums">
                  {formatPerPersonTokens(
                    summary.totalTokens,
                    summary.sharePreview.memberCount,
                  )}
                </span>
                {summary.sharePreview.maxShareToman > 0 && (
                  <span className="text-[11px] text-neutral-60 tabular-nums">
                    {formatShareTomanRange(summary.sharePreview)}
                  </span>
                )}
              </div>
            </div>

            {dongState === 'synced' ? (
              <div className="flex items-center justify-center gap-1.5 rounded-xl border border-[#14b8a6]/25 bg-[#ecfdf5]/80 px-3 py-2 text-[11px] font-semibold text-[#018576]">
                <CheckCircle2 className="size-3.5 shrink-0" />
                <span>ثبت و تقسیم شده در دنگ اکیپ</span>
              </div>
            ) : (
              canManage &&
              (dongState === 'notAdded' || dongState === 'outdated') && (
                <LoadingButton
                  type="button"
                  tone="secondary"
                  size="md"
                  radius="md"
                  isLoading={isSharing}
                  onClick={onShareToDong}
                  startIcon={<RefreshCw className="size-3.5" />}
                  className="h-9 w-full text-xs"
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

      {/* Section 3: Subscription History Trigger */}
      <section className="flex flex-col">
        <div className="overflow-hidden border-y border-neutral-20/80 bg-white">
          <button
            type="button"
            onClick={() => {
              setHistoryTab('current');
              setHistoryOpen(true);
            }}
            className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-3.5 text-right transition-colors hover:bg-neutral-10/60"
          >
            <div className="flex items-center gap-2.5">
              <FileText className="size-5 text-neutral-70" strokeWidth={1.7} />
              <span className="text-[13px] font-semibold text-neutral-80 tabular-nums">
                تاریخچه اشتراک‌های شما
              </span>
            </div>
            <ChevronLeft className="size-4 text-neutral-50" />
          </button>
        </div>
      </section>

      {/* Fullscreen Subscription History Dialog */}
      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="fixed inset-0 top-0 left-0 flex h-dvh max-h-none w-screen max-w-none translate-x-0 translate-y-0 flex-col overflow-hidden rounded-none border-0 bg-white p-0 shadow-none data-ending-style:translate-y-4 data-ending-style:scale-100 data-starting-style:translate-y-4 data-starting-style:scale-100">
          {/* Header */}
          <header className="flex shrink-0 items-center justify-between gap-3 bg-white px-4 pt-3.5 pb-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="بستن تاریخچه اشتراک‌ها"
                onClick={() => setHistoryOpen(false)}
                className="grid size-8 cursor-pointer place-items-center rounded-full text-neutral-80 transition-colors hover:bg-neutral-10"
              >
                <ArrowRight className="size-5" />
              </button>
              <DialogTitle className="text-[15px] font-bold text-neutral-90">
                تاریخچه اشتراک‌ها
              </DialogTitle>
            </div>
            {canManage && (
              <button
                type="button"
                onClick={() => {
                  setHistoryOpen(false);
                  onOpenModal('duration');
                }}
                className="cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold text-[#d0901d] transition-colors hover:bg-[#fffaf0]"
              >
                تمدید اشتراک
              </button>
            )}
          </header>

          {/* Tabs */}
          <div className="grid shrink-0 grid-cols-2 border-b border-neutral-20 bg-white">
            <button
              type="button"
              onClick={() => setHistoryTab('current')}
              className={cn(
                'relative cursor-pointer py-3 text-center text-[13px] font-semibold transition-colors',
                historyTab === 'current'
                  ? 'text-[#92400e]'
                  : 'text-neutral-60 hover:text-neutral-80',
              )}
            >
              اشتراک‌های جاری
              {historyTab === 'current' && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#d0901d]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setHistoryTab('past')}
              className={cn(
                'relative cursor-pointer py-3 text-center text-[13px] font-semibold transition-colors',
                historyTab === 'past'
                  ? 'text-[#92400e]'
                  : 'text-neutral-60 hover:text-neutral-80',
              )}
            >
              اشتراک‌های گذشته
              {historyTab === 'past' && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#d0901d]" />
              )}
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto bg-white">
            {historyTab === 'current' ? (
              plan.status === 'ACTIVE' ? (
                <div className="bg-white px-5 py-6">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h4 className="text-[15px] font-bold text-neutral-90">
                      اشتراک پریمیوم
                    </h4>
                    <span className="inline-flex items-center rounded-full bg-[#2e9e44] px-3 py-0.5 text-[11px] font-semibold text-white">
                      فعال
                    </span>
                    <span className="inline-flex items-center rounded-full border border-neutral-20 bg-white px-3 py-0.5 text-[11px] font-medium text-neutral-70 tabular-nums">
                      {formatNumber(remainingDays)} روز باقی‌مانده
                    </span>
                  </div>

                  <div className="mt-5 flex flex-col gap-3.5 border-b border-neutral-20/80 pb-5 text-[13px]">
                    {plan.premiumStartedAt && (
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-neutral-60">
                          <CalendarDays className="size-4 text-neutral-50" />
                          شروع اعتبار
                        </span>
                        <span className="font-semibold text-neutral-90 tabular-nums">
                          {formatPersianLongDate(plan.premiumStartedAt)}
                        </span>
                      </div>
                    )}
                    {plan.premiumUntil && (
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-neutral-60">
                          <CalendarDays className="size-4 text-neutral-50" />
                          پایان اعتبار
                        </span>
                        <span className="font-semibold text-neutral-90 tabular-nums">
                          {formatPersianLongDate(plan.premiumUntil)}
                        </span>
                      </div>
                    )}
                    {plan.premiumTotalDays ? (
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-neutral-60">
                          <Crown className="size-4 text-neutral-50" />
                          مدت دوره
                        </span>
                        <span className="font-semibold text-neutral-90 tabular-nums">
                          {formatNumber(plan.premiumTotalDays)} روز
                        </span>
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-4 flex flex-col gap-3 text-[13px]">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-neutral-60">
                        <Users className="size-4 text-neutral-50" />
                        اعضای اکیپ
                      </span>
                      <span className="font-semibold text-neutral-90 tabular-nums">
                        {formatNumber(plan.activeMembers)} از{' '}
                        {formatNumber(memberLimit)} نفر
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-neutral-60">
                        <Sparkles className="size-4 text-neutral-50" />
                        همیار هوشمند باقی‌مانده
                      </span>
                      <span className="font-semibold text-neutral-90 tabular-nums">
                        {formatNumber(hamyarRemaining)} از{' '}
                        {formatNumber(hamyarTotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-neutral-60">
                        <Cloud className="size-4 text-neutral-50" />
                        فضای گالری مصرف‌شده
                      </span>
                      <span className="font-semibold text-neutral-90 tabular-nums">
                        {formatNumber(storageUsedMib)} از{' '}
                        {formatNumber(storageLimitMib)} مگابایت
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white px-4 py-10 text-center text-xs text-neutral-60">
                  در حال حاضر اشتراک فعالی ندارید.
                </div>
              )
            ) : isPaymentsLoading && !paymentsData ? (
              <div className="flex flex-col gap-3 p-4">
                <Skeleton className="h-32 w-full rounded-xl" />
                <Skeleton className="h-32 w-full rounded-xl" />
              </div>
            ) : isPaymentsError ? (
              <div className="p-4">
                <PremiumQuoteErrorAlert
                  message={
                    paymentsErrorMessage ??
                    'دریافت تاریخچه پرداخت‌ها انجام نشد.'
                  }
                  onRetry={onRetryPayments}
                  className="rounded-xl p-3"
                />
              </div>
            ) : paymentItems.length > 0 ? (
              <div className="flex flex-col divide-y-8 divide-neutral-10 bg-white pb-6">
                {paymentItems.map((payment) => {
                  const addedItems: Array<{ label: string; value: string }> = [];
                  if (payment.extraDays > 0) {
                    addedItems.push({
                      label: 'مدت اضافه‌شده',
                      value: `${formatNumber(payment.extraDays)} روز`,
                    });
                  }
                  if (payment.addedMembers > 0) {
                    addedItems.push({
                      label: 'ظرفیت عضو اضافه‌شده',
                      value: `${formatNumber(payment.addedMembers)} نفر`,
                    });
                  }
                  if (payment.addedHamyarUses > 0) {
                    addedItems.push({
                      label: 'همیار هوشمند اضافه‌شده',
                      value: `${formatNumber(payment.addedHamyarUses)} درخواست`,
                    });
                  }
                  if (payment.addedStorageBytes > 0) {
                    const addedMib = Math.round(
                      payment.addedStorageBytes / (1024 * 1024),
                    );
                    addedItems.push({
                      label: 'فضای اضافه‌شده',
                      value: `${formatNumber(addedMib)} مگابایت`,
                    });
                  }

                  return (
                    <div
                      key={payment.id}
                      className="bg-white px-4 py-5"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-[15px] font-bold text-neutral-90">
                          {getPaymentKindTitle(payment)}
                        </h4>
                        <span className="inline-flex items-center rounded-full bg-neutral-20/90 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-70">
                          پرداخت‌شده
                        </span>
                      </div>

                      <div className="mt-4 flex flex-col gap-3 text-[13px]">
                        <div className="flex items-center justify-between gap-3">
                          <span className="flex items-center gap-2 text-neutral-60">
                            <CalendarDays className="size-4 text-neutral-50" />
                            تاریخ پرداخت
                          </span>
                          <span className="font-semibold text-neutral-90 tabular-nums">
                            {formatPersianLongDate(payment.purchasedAt)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="flex items-center gap-2 text-neutral-60">
                            <Wallet className="size-4 text-neutral-50" />
                            هزینه پرداختی
                          </span>
                          <div className="flex flex-col items-end gap-0.5 tabular-nums">
                            <span className="font-semibold text-neutral-90">
                              {formatTokens(payment.paidTokens)}
                            </span>
                            {payment.amountToman && payment.amountToman > 0 ? (
                              <span className="text-xs text-neutral-60">
                                {formatToman(payment.amountToman)}
                              </span>
                            ) : null}
                          </div>
                        </div>
                        {payment.payerName && (
                          <div className="flex items-center justify-between gap-3">
                            <span className="flex items-center gap-2 text-neutral-60">
                              <Users className="size-4 text-neutral-50" />
                              پرداخت‌کننده
                            </span>
                            <span className="font-semibold text-neutral-90">
                              {payment.payerName}
                            </span>
                          </div>
                        )}
                      </div>

                      {addedItems.length > 0 && (
                        <div className="mt-4 flex flex-col gap-2.5 border-t border-neutral-20/80 pt-3.5 text-[13px]">
                          {addedItems.map((item) => (
                            <div
                              key={item.label}
                              className="flex items-center justify-between gap-3"
                            >
                              <span className="text-neutral-60">
                                {item.label}
                              </span>
                              <span className="font-semibold text-[#018576] tabular-nums">
                                +{item.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white px-4 py-10 text-center text-xs text-neutral-60">
                هنوز پرداختی ثبت نشده است.
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

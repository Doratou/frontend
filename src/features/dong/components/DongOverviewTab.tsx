import React from 'react';
import {
  Coins,
  Wallet,
  ArrowUpRight,
  FileText,
  FileCheck,
  ArrowLeft,
  Tag,
} from 'lucide-react';
import dongHeroBg from '@/assets/dong/dong-hero-bg.webp';
import statMyPaymentsImg from '@/assets/dong/stat-my-payments.webp';
import statMyShareImg from '@/assets/dong/stat-my-share.webp';
import statPendingReceiptsImg from '@/assets/dong/stat-pending-receipts.webp';
import statTotalExpensesImg from '@/assets/dong/stat-total-expenses.webp';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type {
  DongMember,
  Expense,
  Receipt,
  SettlementSuggestion,
} from '../types';
import { MemberBalancesChart } from './MemberBalancesChart';
import { PiggyBankEasterEggTrigger } from './PiggyBankEasterEgg';

interface DongOverviewTabProps {
  groupName?: string;
  members: DongMember[];
  settlements: SettlementSuggestion[];
  recentExpenses: Expense[];
  pendingReceipts: Receipt[];
  totalGroupExpenses: number;
  myShareTotal: number;
  myPaidTotal: number;
  myNetBalance: number;
  settlementInstruction?: string;
  onOpenRegisterReceipt: (receiverId?: string, amount?: number) => void;
  onOpenExpenseDetails: (expense: Expense) => void;
  onViewReports: () => void;
  onViewAllExpenses: () => void;
  onApproveReceipt: (receipt: Receipt) => void;
  onRejectReceipt: (receipt: Receipt) => void;
}

interface SummaryStatCardProps {
  title: string;
  value: string;
  unit: string;
  icon: React.ReactNode;
  iconBgClass: string;
  illustrationSrc: string;
  illustrationWidth: number;
  illustrationHeight: number;
  badgeCount?: number;
  renderIllustration?: (className: string) => React.ReactNode;
}

const STAT_ILLUSTRATION_CLASS =
  'h-11 w-15 shrink-0 object-contain object-bottom select-none sm:h-15 sm:w-21 @[220px]/stat:h-17 @[220px]/stat:w-24 @[270px]/stat:h-20 @[270px]/stat:w-28';

function SummaryStatCard({
  title,
  value,
  unit,
  icon,
  iconBgClass,
  illustrationSrc,
  illustrationWidth,
  illustrationHeight,
  badgeCount,
  renderIllustration,
}: SummaryStatCardProps) {
  return (
    <div className="@container/stat h-full">
      <div className="relative flex h-full min-h-[118px] flex-col justify-between overflow-hidden rounded-2xl border border-secondary-20/80 bg-white p-2.5 shadow-xs transition-colors hover:border-secondary-50/70 sm:min-h-[126px] sm:p-3.5 @[240px]/stat:p-4">
        {/* Top row: themed pill title on right + icon badge on left */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          <div className="inline-flex min-w-0 items-center gap-1 rounded-full bg-secondary-10 px-2 py-0.5 ring-1 ring-secondary-20/60 sm:gap-1.5 sm:px-2.5">
            {badgeCount != null && badgeCount > 0 && (
              <span className="inline-flex size-3.5 shrink-0 items-center justify-center rounded-full bg-accent-40 text-[9px] font-bold text-primary-80 tabular-nums sm:size-4 sm:text-[10px]">
                {toPersianDigits(badgeCount)}
              </span>
            )}
            <span className="truncate text-[10px] font-bold text-primary-80 sm:text-[11px] @[230px]/stat:text-xs">
              {title}
            </span>
          </div>

          <div
            className={`flex size-6 shrink-0 items-center justify-center rounded-lg border border-secondary-20/70 sm:size-8 sm:rounded-xl @[240px]/stat:size-9 ${iconBgClass}`}
          >
            {icon}
          </div>
        </div>

        {/* Bottom row: numeric value + unit on right, illustration on left */}
        <div className="mt-2 flex items-end justify-between gap-1 sm:mt-2.5 sm:gap-1.5">
          <div className="min-w-0 pb-0.5">
            <span className="block truncate text-sm font-extrabold text-primary-80 tabular-nums sm:text-lg @[220px]/stat:text-xl @[270px]/stat:text-[22px]">
              {value}
            </span>
            <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-neutral-50 sm:text-[11px] @[240px]/stat:text-xs">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-secondary-60"
              />
              {unit}
            </span>
          </div>

          {renderIllustration ? (
            renderIllustration(STAT_ILLUSTRATION_CLASS)
          ) : (
            <img
              src={illustrationSrc}
              alt=""
              aria-hidden="true"
              width={illustrationWidth}
              height={illustrationHeight}
              draggable={false}
              className={`pointer-events-none ${STAT_ILLUSTRATION_CLASS}`}
            />
          )}
        </div>
      </div>
    </div>
  );
}

const HERO_ART_MASK = 'linear-gradient(to right, black 68%, transparent 99%)';

export const DongOverviewTab: React.FC<DongOverviewTabProps> = ({
  groupName = 'اکیپ',
  members,
  settlements,
  recentExpenses,
  pendingReceipts,
  totalGroupExpenses,
  myShareTotal,
  myPaidTotal,
  myNetBalance,
  settlementInstruction,
  onOpenRegisterReceipt,
  onOpenExpenseDetails,
  onViewReports,
  onViewAllExpenses,
  onApproveReceipt,
  onRejectReceipt,
}) => {
  const absNet = Math.abs(myNetBalance);
  const isDebtor = myNetBalance < 0;
  const isCreditor = myNetBalance > 0;
  const myFirstOutgoing = settlements.find((s) => s.fromMember.isCurrentUser);

  return (
    <div className="@container/overview flex flex-col gap-6">
      {/* Top Section: Hero Card (Right in RTL) + 4 Summary Mini-Cards (Left in RTL) */}
      <div className="grid grid-cols-1 items-stretch gap-4 @4xl/overview:grid-cols-12">
        {/* Hero Card Wrapper (container context for proportional sizing across all displays) */}
        <div className="@container/hero order-1 flex flex-col @4xl/overview:order-1 @4xl/overview:col-span-7">
          {/* Hero Card: تراز شما در اکیپ */}
          <div className="relative flex min-h-[212px] flex-1 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[#018576] to-[#00665b] p-5 text-white ring-1 ring-white/25 sm:min-h-[244px] sm:bg-[linear-gradient(155deg,#004c5a_0%,#006d7f_55%,#018394_100%)] sm:p-6 @xl/hero:min-h-[272px] @xl/hero:p-7 @2xl/hero:min-h-[296px] @2xl/hero:p-8 @3xl/hero:min-h-[320px] @4xl/hero:min-h-[344px]">
            {/* Mobile decorative soft circles */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-14 -left-10 size-48 rounded-full bg-white/8 sm:hidden"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-6 -bottom-10 size-36 rounded-full bg-white/8 sm:hidden"
            />

            {/* 3D Wallet & Glow Hero Artwork (Desktop / Tablet: natural tone, sharp & uncropped) */}
            <img
              src={dongHeroBg}
              alt=""
              aria-hidden="true"
              width={1024}
              height={500}
              draggable={false}
              style={{
                maskImage: HERO_ART_MASK,
                WebkitMaskImage: HERO_ART_MASK,
              }}
              className="pointer-events-none absolute inset-y-0 left-0 hidden h-full w-auto max-w-none brightness-[0.94] contrast-[1.03] saturate-[0.95] select-none sm:block"
            />
            {/* Scrim strictly over the right RTL text zone so artwork stays clear and unobstructed */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden bg-gradient-to-l from-[#00414f]/75 via-[#005566]/25 via-38% to-transparent to-54% sm:block"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
            />

            <div className="relative z-10 flex h-full flex-col justify-between gap-4 sm:gap-5 sm:pe-[46%] @xl/hero:pe-[288px] @2xl/hero:pe-[312px] @3xl/hero:pe-[340px] @4xl/hero:pe-[376px]">
              {/* Header info */}
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary-60 shadow-xs sm:bg-white/15 sm:shadow-none sm:ring-1 sm:ring-white/20 sm:backdrop-blur-xs">
                  <Coins className="size-4 text-white" />
                </div>
                <span className="truncate text-caption font-medium text-white/95 @2xl/hero:text-sm">
                  تراز شما در اکیپ «{groupName}»
                </span>
              </div>

              {/* Big Amount & Badge */}
              <div className="flex flex-col items-start gap-2">
                <div className="flex flex-wrap items-baseline gap-1.5">
                  <span className="text-[26px] leading-none font-extrabold tracking-tight text-white tabular-nums drop-shadow-[0_2px_10px_rgba(0,40,40,0.3)] sm:text-[30px] @2xl/hero:text-[34px] @3xl/hero:text-[36px]">
                    {formatNumber(absNet)}
                  </span>
                  <span className="text-xs font-bold text-white/90 sm:text-sm">
                    تومان
                  </span>
                  <span
                    className={`hidden rounded-full px-2 py-0.5 text-[11px] font-bold shadow-xs sm:inline-flex ${
                      isDebtor
                        ? 'bg-danger-10 text-danger-50'
                        : isCreditor
                          ? 'bg-success-10 text-success-60'
                          : 'bg-white/95 text-secondary-80'
                    }`}
                  >
                    {isDebtor ? 'بدهکار' : isCreditor ? 'طلبکار' : 'تسویه'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs sm:hidden ${
                      isDebtor
                        ? 'border border-danger-30 bg-danger-10 text-danger-50'
                        : isCreditor
                          ? 'border border-success-30 bg-success-10 text-success-60'
                          : 'bg-white/95 text-secondary-80'
                    }`}
                  >
                    {isDebtor ? 'بدهکار' : isCreditor ? 'طلبکار' : 'تسویه'}
                  </span>
                  <p className="max-w-md text-xs leading-relaxed font-normal text-white/90 sm:text-caption @2xl/hero:text-sm">
                    {settlementInstruction ??
                      (myFirstOutgoing
                        ? `برای تسویه، ${formatNumber(myFirstOutgoing.amount)} تومان به ${myFirstOutgoing.toMember.name} بپردازید.`
                        : isDebtor
                          ? `مجموعاً ${formatNumber(absNet)} تومان به اعضای اکیپ بدهکار هستید.`
                          : isCreditor
                            ? `مجموعاً ${formatNumber(absNet)} تومان از اعضای اکیپ طلبکار هستید.`
                            : 'حساب شما در این اکیپ تسویه است.')}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 pt-0.5 sm:flex-wrap sm:pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onOpenRegisterReceipt(
                      myFirstOutgoing?.toMember.id,
                      myFirstOutgoing?.amount ?? (isDebtor ? absNet : undefined),
                    )
                  }
                  className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-[#ffd966] to-[#f4b738] px-3 py-2.5 text-xs font-bold whitespace-nowrap text-[#281e62] shadow-[0_4px_14px_rgba(244,183,56,0.32)] transition-all hover:brightness-105 active:scale-97 sm:flex-none sm:rounded-lg sm:py-1.5 sm:text-caption @2xl/hero:px-4 @2xl/hero:py-2"
                >
                  <FileCheck className="size-3.5" />
                  ثبت رسید پرداخت
                </button>
                <button
                  type="button"
                  onClick={onViewReports}
                  className="flex flex-1 cursor-pointer items-center justify-center rounded-xl border border-white/35 bg-white/12 px-3 py-2.5 text-xs font-medium whitespace-nowrap text-white backdrop-blur-md transition-colors hover:bg-white/22 active:scale-97 sm:flex-none sm:rounded-lg sm:py-1.5 sm:text-caption @2xl/hero:px-4 @2xl/hero:py-2"
                >
                  مشاهده گزارش
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Summary Mini-Cards (Left in RTL) */}
        <div className="order-2 grid h-full grid-cols-2 grid-rows-2 gap-3.5 @4xl/overview:order-2 @4xl/overview:col-span-5">
          <SummaryStatCard
            title="کل هزینه‌های اکیپ"
            value={formatNumber(totalGroupExpenses)}
            unit="تومان"
            icon={<Coins className="size-4" />}
            iconBgClass="bg-secondary-10 text-secondary-70"
            illustrationSrc={statTotalExpensesImg}
            illustrationWidth={280}
            illustrationHeight={182}
          />
          <SummaryStatCard
            title="سهم من از هزینه‌ها"
            value={formatNumber(myShareTotal)}
            unit="تومان"
            icon={<Wallet className="size-4" />}
            iconBgClass="bg-primary-10 text-primary-70"
            illustrationSrc={statMyShareImg}
            illustrationWidth={720}
            illustrationHeight={540}
            renderIllustration={(cls) => (
              <PiggyBankEasterEggTrigger className={cls} />
            )}
          />
          <SummaryStatCard
            title="پرداختی من"
            value={formatNumber(myPaidTotal)}
            unit="تومان"
            icon={<ArrowUpRight className="size-4" />}
            iconBgClass="bg-secondary-10 text-secondary-70"
            illustrationSrc={statMyPaymentsImg}
            illustrationWidth={280}
            illustrationHeight={219}
          />
          <SummaryStatCard
            title="رسیدهای در انتظار"
            value={toPersianDigits(pendingReceipts.length)}
            unit="مورد"
            icon={<FileText className="size-4" />}
            iconBgClass="bg-accent-10 text-accent-60"
            illustrationSrc={statPendingReceiptsImg}
            illustrationWidth={280}
            illustrationHeight={195}
            badgeCount={pendingReceipts.length}
          />
        </div>
      </div>

      {/* Middle Section: Member Balance Chart & Suggested Settlement */}
      <div className="grid grid-cols-1 gap-4 @4xl/overview:grid-cols-12">
        {/* Settlement Suggestions (کمترین تعداد پرداخت) */}
        <div className="flex flex-col justify-between rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs @4xl/overview:col-span-6">
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary-10 text-secondary-70">
                  <Wallet className="size-4" />
                </div>
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <h3 className="text-heading-6 font-bold text-primary-80">
                    تسویه‌ی پیشنهادی
                  </h3>
                  <span className="text-[11px] font-medium text-neutral-50">
                    کمترین تعداد پرداخت
                  </span>
                </div>
              </div>

              {settlements.length > 0 && (
                <span className="shrink-0 rounded-full bg-secondary-10 px-2.5 py-0.5 text-[11px] font-bold text-secondary-70">
                  {toPersianDigits(settlements.length)} پرداخت
                </span>
              )}
            </div>

            {settlements.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-secondary-20 bg-secondary-10/30 py-10 text-center text-caption font-medium text-secondary-80">
                تمام حساب‌های این اکیپ تسویه شده است.
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {settlements.map((item) => {
                  const isMyDebt = item.fromMember.isCurrentUser;
                  return (
                    <div
                      key={item.id}
                      className={`flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 transition-all ${
                        isMyDebt
                          ? 'border border-secondary-60/70 bg-secondary-10/60 shadow-2xs'
                          : 'border border-neutral-20/80 bg-neutral-10/50 hover:border-secondary-20 hover:bg-white'
                      }`}
                    >
                      {/* Parties flow (RTL Start -> End: Payer <- Receiver) */}
                      <div className="flex min-w-0 flex-wrap items-center gap-2 text-caption">
                        <div className="flex min-w-0 items-center gap-2">
                          <div
                            className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              isMyDebt
                                ? 'bg-secondary-20 text-secondary-80 ring-1 ring-secondary-60/30'
                                : 'bg-primary-50/15 text-primary-70'
                            }`}
                          >
                            {item.fromMember.name[0]}
                          </div>
                          <span
                            className={`truncate ${
                              isMyDebt
                                ? 'font-bold text-primary-80'
                                : 'font-semibold text-neutral-80'
                            }`}
                          >
                            {item.fromMember.name}
                          </span>
                        </div>

                        <ArrowLeft className="size-4 shrink-0 text-secondary-70" />

                        <div className="flex min-w-0 items-center gap-2">
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-20/70 text-xs font-bold text-primary-80">
                            {item.toMember.name[0]}
                          </div>
                          <span className="truncate font-bold text-primary-80">
                            {item.toMember.name}
                          </span>
                        </div>
                      </div>

                      {/* Action & Amount (RTL End / Left) */}
                      <div className="ms-auto flex shrink-0 items-center gap-2">
                        {isMyDebt && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenRegisterReceipt(
                                item.toMember.id,
                                item.amount,
                              )
                            }
                            className="cursor-pointer rounded-full bg-secondary-70 px-3.5 py-1.5 text-xs font-bold whitespace-nowrap text-white shadow-xs transition-all hover:bg-secondary-80 active:scale-97"
                          >
                            ثبت رسید
                          </button>
                        )}
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-bold whitespace-nowrap tabular-nums ${
                            isMyDebt
                              ? 'border-danger-30 bg-white text-danger-50'
                              : 'border-neutral-20 bg-white text-neutral-70'
                          }`}
                        >
                          {formatNumber(item.amount)} تومان
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Member Balances Chart (Apache ECharts) */}
        <MemberBalancesChart
          members={members}
          onViewReports={onViewReports}
        />
      </div>

      {/* Bottom Section: Pending Receipts + Recent Expenses */}
      <div className="grid grid-cols-1 gap-4 @4xl/overview:grid-cols-12">
        {/* Pending Receipts (رسیدهای نیازمند بررسی) */}
        <div className="rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs @4xl/overview:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                <FileText className="size-4" />
              </div>
              <h3 className="text-heading-6 font-bold text-primary-80">
                رسیدهای نیازمند بررسی
              </h3>
            </div>
            <span className="rounded-full border border-accent-30 bg-accent-10 px-2 py-0.5 text-[11px] font-bold text-accent-80">
              {toPersianDigits(pendingReceipts.length)} مورد
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {pendingReceipts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-secondary-20 bg-secondary-10/25 py-8 text-center text-caption text-neutral-50">
                رسیدی در انتظار تأیید نیست.
              </div>
            ) : (
              pendingReceipts.map((receipt) => (
                <div
                  key={receipt.id}
                  className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-neutral-20/80 bg-neutral-10/40 px-3.5 py-2.5 transition-colors hover:border-secondary-20 hover:bg-white"
                >
                  {/* Sender & Amount (RTL Start / Right) */}
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-20/80 text-xs font-bold text-primary-80">
                      {receipt.sender.name[0]}
                    </div>
                    <div className="min-w-0 text-start">
                      <span className="block truncate text-caption font-bold text-primary-80">
                        {receipt.sender.name}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-neutral-50 tabular-nums">
                        {formatNumber(receipt.amount)} تومان •{' '}
                        {toPersianDigits(receipt.date)}
                      </span>
                    </div>
                  </div>

                  {/* Actions (RTL End / Left) */}
                  <div className="ms-auto flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onApproveReceipt(receipt)}
                      className="cursor-pointer rounded-full bg-success-50 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-success-60 active:scale-97"
                    >
                      تأیید
                    </button>
                    <button
                      type="button"
                      onClick={() => onRejectReceipt(receipt)}
                      className="cursor-pointer rounded-full border border-danger-30 bg-white px-3.5 py-1.5 text-xs font-bold text-danger-50 transition-all hover:bg-danger-10 active:scale-97"
                    >
                      رد
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Expenses (آخرین هزینه‌ها) */}
        <div className="rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs @4xl/overview:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                <Tag className="size-4" />
              </div>
              <h3 className="text-heading-6 font-bold text-primary-80">
                آخرین هزینه‌ها
              </h3>
            </div>
            <button
              type="button"
              onClick={onViewAllExpenses}
              className="cursor-pointer text-caption font-medium text-secondary-70 hover:underline"
            >
              مشاهده همه
            </button>
          </div>

          {recentExpenses.length === 0 ? (
            <div className="py-8 text-center text-caption text-neutral-50">
              هنوز هزینه‌ای ثبت نشده است.
            </div>
          ) : (
            <div className="divide-y divide-neutral-20/70">
              {recentExpenses.slice(0, 4).map((expense) => (
                <div
                  key={expense.id}
                  onClick={() => onOpenExpenseDetails(expense)}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-secondary-10/35"
                >
                  {/* Title & Payer (RTL Start / Right) */}
                  <div className="min-w-0 flex-1 text-start">
                    <span className="block truncate text-caption font-bold text-primary-80">
                      {expense.title}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-neutral-50">
                      پرداخت: {expense.payer.name} •{' '}
                      {toPersianDigits(expense.date)}
                    </span>
                  </div>

                  {/* Total & My Share (RTL End / Left) */}
                  <div className="shrink-0 text-end">
                    <span className="block text-caption font-bold text-primary-80 tabular-nums">
                      {formatNumber(expense.amount)} تومان
                    </span>
                    <span className="mt-0.5 block text-[11px] font-medium text-secondary-70 tabular-nums">
                      سهم من: {formatNumber(expense.myShare)} تومان
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

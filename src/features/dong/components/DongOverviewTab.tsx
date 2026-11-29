import React from 'react';
import {
  Coins,
  Wallet,
  ArrowUpRight,
  FileText,
  FileCheck,
  Users,
  ArrowLeft,
  Tag,
  Check,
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
  showCheckBadge?: boolean;
}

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
  showCheckBadge,
}: SummaryStatCardProps) {
  return (
    <div className="relative flex h-full min-h-[118px] flex-col justify-between overflow-hidden rounded-2xl border border-secondary-20/80 bg-white p-2.5 shadow-xs transition-colors hover:border-secondary-50/70 sm:min-h-[126px] sm:p-3.5">
      {showCheckBadge && (
        <span
          aria-hidden="true"
          className="absolute start-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-secondary-60 text-white shadow-2xs sm:start-2 sm:top-2"
        >
          <Check className="size-2.5 stroke-[3]" />
        </span>
      )}

      {/* Top row: themed pill title on right + icon badge on left */}
      <div className="flex items-center justify-between gap-1.5 sm:gap-2">
        <div className="inline-flex min-w-0 items-center gap-1 rounded-full bg-secondary-10 px-2 py-0.5 ring-1 ring-secondary-20/60 sm:gap-1.5 sm:px-2.5">
          {badgeCount != null && badgeCount > 0 && (
            <span className="inline-flex size-3.5 shrink-0 items-center justify-center rounded-full bg-accent-40 text-[9px] font-bold text-primary-80 tabular-nums sm:size-4 sm:text-[10px]">
              {toPersianDigits(badgeCount)}
            </span>
          )}
          <span className="truncate text-[10px] font-bold text-primary-80 sm:text-[11px]">
            {title}
          </span>
        </div>

        <div
          className={`flex size-6 shrink-0 items-center justify-center rounded-lg border border-secondary-20/70 sm:size-8 sm:rounded-xl ${iconBgClass}`}
        >
          {icon}
        </div>
      </div>

      {/* Bottom row: numeric value + unit on right, illustration on left */}
      <div className="mt-2 flex items-end justify-between gap-1 sm:mt-2.5 sm:gap-1.5">
        <div className="min-w-0 pb-0.5">
          <span className="block truncate text-sm font-extrabold text-primary-80 tabular-nums sm:text-lg">
            {value}
          </span>
          <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-neutral-50 sm:text-[11px]">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-secondary-60"
            />
            {unit}
          </span>
        </div>

        <img
          src={illustrationSrc}
          alt=""
          aria-hidden="true"
          width={illustrationWidth}
          height={illustrationHeight}
          draggable={false}
          className="pointer-events-none h-11 w-15 shrink-0 object-contain object-bottom select-none sm:h-15 sm:w-21"
        />
      </div>
    </div>
  );
}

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
  // Max absolute balance for scaling the horizontal bar chart
  const maxBalance = Math.max(...members.map((m) => Math.abs(m.balance)), 1);
  const absNet = Math.abs(myNetBalance);
  const isDebtor = myNetBalance < 0;
  const isCreditor = myNetBalance > 0;
  const myFirstOutgoing = settlements.find((s) => s.fromMember.isCurrentUser);

  return (
    <div className="flex flex-col gap-6">
      {/* Top Section: Hero Card (Right in RTL) + 4 Summary Mini-Cards (Left in RTL) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Hero Card: تراز شما در اکیپ */}
        <div className="relative order-1 flex min-h-[200px] flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[#007377] via-[#00595e] to-[#004648] p-5 text-white shadow-[0_14px_32px_rgba(0,82,73,0.28)] ring-1 ring-white/25 sm:min-h-[268px] sm:p-7 lg:order-1 lg:col-span-7">
          {/* 3D Wallet & Glow Hero Artwork (Desktop / Tablet only) */}
          <img
            src={dongHeroBg}
            alt=""
            aria-hidden="true"
            width={1024}
            height={500}
            draggable={false}
            className="pointer-events-none absolute inset-0 hidden size-full object-cover object-left select-none sm:block"
          />
          {/* Subtle contrast scrim & glossy top rim */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden bg-gradient-to-l from-[#004b49]/35 via-transparent to-transparent sm:block"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent"
          />

          <div className="relative z-10 flex h-full flex-col justify-between gap-4 sm:gap-5 sm:pe-[44%]">
            {/* Header info */}
            <div className="flex items-center gap-2">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20 backdrop-blur-xs sm:size-8">
                <Coins className="size-3.5 text-white sm:size-4" />
              </div>
              <span className="truncate text-xs font-medium text-white/95 sm:text-caption">
                تراز شما در اکیپ «{groupName}»
              </span>
            </div>

            {/* Big Amount & Badge */}
            <div className="flex flex-col items-start gap-1.5 sm:gap-2">
              <div className="flex flex-wrap items-baseline gap-1.5">
                <span className="text-xl leading-none font-extrabold tracking-tight text-white tabular-nums drop-shadow-[0_2px_10px_rgba(0,40,40,0.35)] sm:text-[30px]">
                  {formatNumber(20000000)}
                </span>
                <span className="text-xs font-bold text-white/90 sm:text-sm">
                  تومان
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold shadow-xs sm:text-[11px] ${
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
              <p className="text-xs leading-relaxed font-normal text-white/90 sm:text-caption">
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

            {/* Actions (full width on mobile so both buttons fit on 1 row) */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5 sm:pt-1">
              <button
                type="button"
                onClick={() =>
                  onOpenRegisterReceipt(
                    myFirstOutgoing?.toMember.id,
                    myFirstOutgoing?.amount ?? (isDebtor ? absNet : undefined),
                  )
                }
                className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-b from-[#ffd966] to-[#f4b738] px-3 py-1.5 text-xs font-bold whitespace-nowrap text-[#281e62] shadow-[0_4px_14px_rgba(244,183,56,0.32)] transition-all hover:brightness-105 active:scale-97 sm:text-caption"
              >
                <FileCheck className="size-3.5" />
                ثبت رسید پرداخت
              </button>
              <button
                type="button"
                onClick={onViewReports}
                className="cursor-pointer rounded-lg border border-white/35 bg-white/12 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-white backdrop-blur-md transition-colors hover:bg-white/22 active:scale-97 sm:text-caption"
              >
                مشاهده گزارش
              </button>
            </div>
          </div>
        </div>

        {/* 4 Summary Mini-Cards (Left in RTL) */}
        <div className="order-2 grid grid-cols-2 gap-3.5 lg:order-2 lg:col-span-5">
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
            illustrationWidth={280}
            illustrationHeight={208}
            showCheckBadge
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
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Settlement Suggestions (کمترین تعداد پرداخت) */}
        <div className="flex flex-col justify-between rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs lg:col-span-6">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                  <Wallet className="size-4" />
                </div>
                <div>
                  <h3 className="text-heading-6 font-bold text-primary-80">
                    تسویه‌ی پیشنهادی
                  </h3>
                  <span className="block text-[11px] text-neutral-50">
                    کمترین تعداد پرداخت
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {settlements.map((item) => {
                const isMyDebt = item.fromMember.isCurrentUser;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between rounded-xl p-3 transition-colors ${
                      isMyDebt
                        ? 'border border-secondary-50/80 bg-secondary-10/40'
                        : 'border border-neutral-20/70 bg-neutral-10/30'
                    }`}
                  >
                    {/* Amount & action */}
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg border border-neutral-20 bg-white px-2.5 py-1 text-caption font-bold text-neutral-80">
                        {formatNumber(item.amount)} تومان
                      </span>
                      {isMyDebt && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenRegisterReceipt(item.toMember.id, item.amount)
                          }
                          className="cursor-pointer rounded-lg bg-secondary-70 px-3 py-1 text-caption font-bold text-white shadow-xs transition-colors hover:bg-secondary-80"
                        >
                          ثبت رسید
                        </button>
                      )}
                    </div>

                    {/* Parties flow (Right to Left: Sender -> Arrow -> Receiver) */}
                    <div className="flex items-center gap-2 text-caption">
                      <div className="flex items-center gap-1.5 font-bold text-neutral-80">
                        <span>{item.toMember.name}</span>
                        <div className="flex size-6 items-center justify-center rounded-full bg-primary-20 text-[11px] font-bold text-primary-80">
                          {item.toMember.name[0]}
                        </div>
                      </div>

                      <ArrowLeft className="size-4 text-secondary-60" />

                      <div className="flex items-center gap-1.5 font-medium text-neutral-70">
                        <div className="flex size-6 items-center justify-center rounded-full bg-primary-20 text-[11px] font-bold text-primary-80">
                          {item.fromMember.name[0]}
                        </div>
                        <span>{item.fromMember.name}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Member Balances Chart */}
        <div className="rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                <Users className="size-4" />
              </div>
              <h3 className="text-heading-6 font-bold text-primary-80">
                تراز اعضا
              </h3>
            </div>
            <button
              type="button"
              onClick={onViewReports}
              className="cursor-pointer text-caption font-medium text-secondary-70 hover:underline"
            >
              مشاهده گزارش
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {members.map((member) => {
              const isPositive = member.balance > 0;
              const absVal = Math.abs(member.balance);
              const barWidthPercent = Math.min(
                Math.round((absVal / maxBalance) * 100),
                100,
              );

              return (
                <div
                  key={member.id}
                  className="grid grid-cols-12 items-center gap-2 text-caption"
                >
                  {/* Negative Amount (Left) */}
                  <div className="col-span-2 text-left text-[11px] font-bold text-danger-50">
                    {!isPositive ? `-${formatNumber(absVal)}` : ''}
                  </div>

                  {/* Horizontal Bar Chart (Center 6 cols) */}
                  <div className="relative col-span-6 flex h-4 items-center">
                    {/* Center zero line */}
                    <div className="absolute top-0 bottom-0 left-1/2 z-10 w-px bg-neutral-30" />

                    {/* Negative Bar (expands to the left from center) */}
                    <div className="flex h-full w-1/2 justify-end">
                      {!isPositive && (
                        <div
                          style={{ width: `${barWidthPercent}%` }}
                          className="h-2.5 rounded-l-md bg-danger-50 transition-all duration-300"
                        />
                      )}
                    </div>

                    {/* Positive Bar (expands to the right from center) */}
                    <div className="flex h-full w-1/2 justify-start">
                      {isPositive && (
                        <div
                          style={{ width: `${barWidthPercent}%` }}
                          className="h-2.5 rounded-r-md bg-secondary-70 transition-all duration-300"
                        />
                      )}
                    </div>
                  </div>

                  {/* Positive Amount (Right of chart) */}
                  <div className="col-span-2 text-right text-[11px] font-bold text-secondary-70">
                    {isPositive ? `+${formatNumber(absVal)}` : ''}
                  </div>

                  {/* Member Name & Avatar */}
                  <div className="col-span-2 flex items-center justify-end gap-1.5 truncate">
                    <span className="truncate text-[11px] font-medium text-neutral-80">
                      {member.name}
                    </span>
                    <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-20 text-[10px] font-bold text-primary-80">
                      {member.name[0]}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Section: Pending Receipts + Recent Expenses */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Pending Receipts (رسیدهای نیازمند بررسی) */}
        <div className="rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs lg:col-span-5">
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
              <div className="py-8 text-center text-caption text-neutral-50">
                رسیدی در انتظار تأیید نیست.
              </div>
            ) : (
              pendingReceipts.map((receipt) => (
                <div
                  key={receipt.id}
                  className="flex items-center justify-between rounded-xl border border-neutral-20/70 bg-white p-3 shadow-2xs"
                >
                  {/* Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onRejectReceipt(receipt)}
                      className="cursor-pointer rounded-lg border border-danger-30 px-2.5 py-1 text-caption font-bold text-danger-50 transition-colors hover:bg-danger-10"
                    >
                      رد
                    </button>
                    <button
                      type="button"
                      onClick={() => onApproveReceipt(receipt)}
                      className="cursor-pointer rounded-lg bg-success-50 px-2.5 py-1 text-caption font-bold text-white shadow-xs transition-colors hover:bg-success-60"
                    >
                      تأیید
                    </button>
                  </div>

                  {/* Sender & Amount */}
                  <div className="flex items-center gap-2">
                    <div className="text-left">
                      <span className="block text-caption font-bold text-primary-80">
                        {receipt.sender.name}
                      </span>
                      <span className="block text-[11px] text-neutral-50">
                        {formatNumber(receipt.amount)} تومان •{' '}
                        {toPersianDigits(receipt.date)}
                      </span>
                    </div>
                    <div className="flex size-8 items-center justify-center rounded-full bg-primary-20 text-caption font-bold text-primary-80">
                      {receipt.sender.name[0]}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Expenses (آخرین هزینه‌ها) */}
        <div className="rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs lg:col-span-7">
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

          <div className="divide-y divide-neutral-20/70">
            {recentExpenses.slice(0, 4).map((expense) => (
              <div
                key={expense.id}
                onClick={() => onOpenExpenseDetails(expense)}
                className="flex cursor-pointer items-center justify-between rounded-xl px-2 py-3 transition-colors hover:bg-neutral-10/40"
              >
                {/* My Share & Total */}
                <div className="text-left">
                  <span className="block text-caption font-bold text-primary-80">
                    {formatNumber(expense.amount)} تومان
                  </span>
                  <span className="block text-[11px] text-secondary-70">
                    سهم من: {formatNumber(expense.myShare)} تومان
                  </span>
                </div>

                {/* Title & Payer */}
                <div className="flex items-center gap-2.5">
                  <div className="text-right">
                    <span className="block text-caption font-bold text-neutral-80">
                      {expense.title}
                    </span>
                    <span className="block text-[11px] text-neutral-50">
                      پرداخت: {expense.payer.name} •{' '}
                      {toPersianDigits(expense.date)}
                    </span>
                  </div>
                  <div className="flex size-9 items-center justify-center rounded-xl bg-secondary-10 text-secondary-70">
                    <Tag className="size-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

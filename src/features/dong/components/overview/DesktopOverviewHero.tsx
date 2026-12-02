import React from 'react';
import { ArrowUpRight, Coins, FileCheck, FileText, Wallet } from 'lucide-react';
import dongHeroBg from '@/assets/dong/dong-hero-bg.webp';
import statMyPaymentsImg from '@/assets/dong/stat-my-payments.webp';
import statMyShareImg from '@/assets/dong/stat-my-share.webp';
import statPendingReceiptsImg from '@/assets/dong/stat-pending-receipts.webp';
import statTotalExpensesImg from '@/assets/dong/stat-total-expenses.webp';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { SettlementSuggestion } from '../../types';
import { PiggyBankEasterEggTrigger } from '../PiggyBankEasterEgg';
import { SummaryStatCard } from './SummaryStatCard';

const HERO_ART_MASK = 'linear-gradient(to right, black 68%, transparent 99%)';

interface DesktopOverviewHeroProps {
  groupName: string;
  absNet: number;
  isDebtor: boolean;
  isCreditor: boolean;
  totalGroupExpenses: number;
  myShareTotal: number;
  myPaidTotal: number;
  resolvedPendingCount: number;
  canCreateExpenses: boolean;
  canRegisterPayments: boolean;
  settlementInstruction?: string;
  myFirstOutgoing?: SettlementSuggestion;
  onRegisterNewExpense?: () => void;
  onOpenRegisterReceipt: (receiverId?: string, amount?: number) => void;
  onViewReports: () => void;
}

export const DesktopOverviewHero: React.FC<DesktopOverviewHeroProps> = ({
  groupName,
  absNet,
  isDebtor,
  isCreditor,
  totalGroupExpenses,
  myShareTotal,
  myPaidTotal,
  resolvedPendingCount,
  canCreateExpenses,
  canRegisterPayments,
  settlementInstruction,
  myFirstOutgoing,
  onRegisterNewExpense,
  onOpenRegisterReceipt,
  onViewReports,
}) => {
  return (
    <div className="hidden grid-cols-1 items-stretch gap-4 sm:grid @4xl/overview:grid-cols-12">
      {/* Hero Card Wrapper */}
      <div className="@container/hero order-1 flex flex-col @4xl/overview:order-1 @4xl/overview:col-span-7">
        <div className="relative flex min-h-53 flex-1 flex-col justify-between overflow-hidden rounded-3xl bg-linear-to-br from-[#018576] to-[#00665b] p-5 text-white ring-1 ring-white/25 sm:min-h-61 sm:bg-[linear-gradient(155deg,#004c5a_0%,#006d7f_55%,#018394_100%)] sm:p-6 @xl/hero:min-h-68 @xl/hero:p-7 @2xl/hero:min-h-74 @2xl/hero:p-8 @3xl/hero:min-h-80 @4xl/hero:min-h-86">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-14 -left-10 size-48 rounded-full bg-white/8 sm:hidden"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 -bottom-10 size-36 rounded-full bg-white/8 sm:hidden"
          />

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
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden bg-linear-to-l from-[#00414f]/75 via-[#005566]/25 via-38% to-transparent to-54% sm:block"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/35 to-transparent"
          />

          <div className="relative z-10 flex h-full flex-col justify-between gap-4 sm:gap-5 sm:pe-[46%] @xl/hero:pe-[288px] @2xl/hero:pe-[312px] @3xl/hero:pe-[340px] @4xl/hero:pe-[376px]">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary-60 shadow-xs sm:bg-white/15 sm:shadow-none sm:ring-1 sm:ring-white/20 sm:backdrop-blur-xs">
                <Coins className="size-4 text-white" />
              </div>
              <span className="truncate text-caption font-medium text-white/95 @2xl/hero:text-sm">
                تراز شما در اکیپ «{groupName}»
              </span>
            </div>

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

            <div className="flex items-center gap-2 pt-0.5 sm:flex-wrap sm:pt-1">
              {!isDebtor && onRegisterNewExpense ? (
                <>
                  <button
                    type="button"
                    disabled={!canCreateExpenses}
                    onClick={onRegisterNewExpense}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-linear-to-b from-[#ffd966] to-[#f4b738] px-3 py-2.5 text-xs font-bold whitespace-nowrap text-[#281e62] shadow-[0_4px_12px_rgba(0,0,0,0.14)] transition-colors hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-97 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:py-1.5 sm:text-caption @2xl/hero:px-4 @2xl/hero:py-2"
                  >
                    ثبت هزینه‌ی جدید
                  </button>
                  <button
                    type="button"
                    disabled={!canRegisterPayments}
                    onClick={() =>
                      onOpenRegisterReceipt(
                        myFirstOutgoing?.toMember.id,
                        myFirstOutgoing?.amount,
                      )
                    }
                    className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-white/40 bg-[#003d49]/75 px-3 py-2.5 text-xs font-medium whitespace-nowrap text-white transition-colors hover:bg-[#003d49]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-97 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:py-1.5 sm:text-caption @2xl/hero:px-4 @2xl/hero:py-2"
                  >
                    <FileCheck className="size-3.5" />
                    ثبت رسید پرداخت
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={!canRegisterPayments}
                  onClick={() =>
                    onOpenRegisterReceipt(
                      myFirstOutgoing?.toMember.id,
                      myFirstOutgoing?.amount ??
                        (isDebtor ? absNet : undefined),
                    )
                  }
                  className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-linear-to-b from-[#ffd966] to-[#f4b738] px-3 py-2.5 text-xs font-bold whitespace-nowrap text-[#281e62] shadow-[0_4px_12px_rgba(0,0,0,0.14)] transition-colors hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-97 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:py-1.5 sm:text-caption @2xl/hero:px-4 @2xl/hero:py-2"
                >
                  <FileCheck className="size-3.5" />
                  ثبت رسید پرداخت
                </button>
              )}
              <button
                type="button"
                onClick={onViewReports}
                className="flex flex-1 cursor-pointer items-center justify-center rounded-md border border-white/40 bg-[#003d49]/75 px-3 py-2.5 text-xs font-medium whitespace-nowrap text-white transition-colors hover:bg-[#003d49]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-97 sm:flex-none sm:py-1.5 sm:text-caption @2xl/hero:px-4 @2xl/hero:py-2"
              >
                مشاهده گزارش
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Summary Mini-Cards */}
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
          value={toPersianDigits(resolvedPendingCount)}
          unit="مورد"
          icon={<FileText className="size-4" />}
          iconBgClass="bg-accent-10 text-accent-60"
          illustrationSrc={statPendingReceiptsImg}
          illustrationWidth={280}
          illustrationHeight={195}
        />
      </div>
    </div>
  );
};

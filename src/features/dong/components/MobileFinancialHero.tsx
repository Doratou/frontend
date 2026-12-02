import React, { useState } from 'react';
import { Eye, EyeOff, FileCheck, Plus } from 'lucide-react';
import { formatNumber, toPersianDigits } from '@/utils/format';

interface MobileFinancialHeroProps {
  groupName: string;
  myNetBalance: number;
  totalGroupExpenses: number;
  myShareTotal: number;
  myPaidTotal: number;
  pendingReceiptsCount: number;
  canCreateExpenses?: boolean;
  canRegisterPayments?: boolean;
  settlementInstruction?: string;
  suggestedPayAmount?: number;
  suggestedReceiverName?: string;
  onRegisterReceipt: () => void;
  onRegisterExpense: () => void;
}

const MASKED_AMOUNT = '••••••';

/**
 * Mobile financial workspace hero following a flat, single-surface hierarchy:
 * uncontested net balance + privacy toggle, contextual guidance, balanced
 * 44px+ primary actions, and a hairline-divided ledger strip (zero nested cards).
 */
export const MobileFinancialHero: React.FC<MobileFinancialHeroProps> = ({
  groupName,
  myNetBalance,
  totalGroupExpenses,
  myShareTotal,
  myPaidTotal,
  pendingReceiptsCount,
  canCreateExpenses = true,
  canRegisterPayments = true,
  settlementInstruction,
  suggestedPayAmount,
  suggestedReceiverName,
  onRegisterReceipt,
  onRegisterExpense,
}) => {
  const [amountsHidden, setAmountsHidden] = useState(false);

  const absNet = Math.abs(myNetBalance);
  const isDebtor = myNetBalance < 0;
  const isCreditor = myNetBalance > 0;

  const contextMessage = amountsHidden
    ? 'مبالغ برای حفظ حریم خصوصی مخفی شده‌اند.'
    : (settlementInstruction ??
      (isDebtor && suggestedReceiverName && suggestedPayAmount
        ? `برای تسویه، ${formatNumber(suggestedPayAmount)} تومان به ${suggestedReceiverName} بپردازید.`
        : isDebtor
          ? `مجموعاً ${formatNumber(absNet)} تومان به اعضای اکیپ بدهکار هستید.`
          : isCreditor
            ? `مجموعاً ${formatNumber(absNet)} تومان از اعضای اکیپ طلبکار هستید.`
            : 'حساب شما در این اکیپ تسویه است.'));

  const displayAmount = (value: number) =>
    amountsHidden ? MASKED_AMOUNT : formatNumber(value);

  return (
    <section
      aria-label="خلاصه وضعیت مالی شما"
      className="rounded-3xl bg-[linear-gradient(155deg,#004c5a_0%,#006d7f_55%,#018394_100%)] p-4 text-white shadow-[0_10px_24px_rgba(0,76,90,0.18)] sm:hidden"
    >
      <div className="flex flex-col gap-3.5">
        {/* Header Bar: Context + Status Pill (Start) | Privacy Toggle (End) */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-xs font-medium text-[#d6fbf5]">
              تراز شما در «{groupName}»
            </span>
            <span
              className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                isDebtor
                  ? 'bg-danger-10 text-danger-50'
                  : isCreditor
                    ? 'bg-success-10 text-success-60'
                    : 'bg-white text-secondary-80'
              }`}
            >
              {isDebtor ? 'بدهکار' : isCreditor ? 'طلبکار' : 'تسویه'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setAmountsHidden((prev) => !prev)}
            aria-label={amountsHidden ? 'نمایش مبالغ' : 'مخفی کردن مبالغ'}
            aria-pressed={amountsHidden}
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#e4fcf8] transition-colors hover:bg-white/18 active:scale-95"
          >
            {amountsHidden ? (
              <Eye className="size-4" />
            ) : (
              <EyeOff className="size-4" />
            )}
          </button>
        </div>

        {/* Hero Balance Focal Block */}
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[28px] leading-none font-extrabold tracking-tight text-white tabular-nums">
              {displayAmount(absNet)}
            </span>
            {!amountsHidden && (
              <span className="text-xs font-semibold text-[#d6fbf5]">
                تومان
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed font-medium text-[#e6fdf9]">
            {contextMessage}
          </p>
        </div>

        {/* Balanced Touch Actions (44px target height) */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!canRegisterPayments}
            onClick={onRegisterReceipt}
            className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-gradient-to-b from-[#ffd966] to-[#f4b738] px-3 py-2 text-xs font-bold text-[#281e62] shadow-[0_4px_12px_rgba(0,0,0,0.14)] transition-all hover:brightness-105 active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileCheck className="size-4 shrink-0" />
            <span>ثبت رسید پرداخت</span>
          </button>

          <button
            type="button"
            disabled={!canCreateExpenses}
            onClick={onRegisterExpense}
            className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border border-white/25 bg-white/12 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/20 active:scale-97 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Plus className="size-4 shrink-0" />
            <span>ثبت هزینه‌ی جدید</span>
          </button>
        </div>

        {/* Flat Hairline Ledger Strip (Zero Nested Cards) */}
        <div className="grid grid-cols-2 border-t border-white/15 pt-3">
          <div className="flex flex-col gap-0.5 border-e border-b border-white/12 pb-2.5 pe-3">
            <span className="text-[11px] font-medium text-[#c8f7f0]">
              کل هزینه‌های اکیپ
            </span>
            <span className="text-xs font-extrabold text-white tabular-nums">
              {displayAmount(totalGroupExpenses)}{' '}
              {!amountsHidden && (
                <span className="text-[10px] font-medium text-[#d6fbf5]">
                  تومان
                </span>
              )}
            </span>
          </div>

          <div className="flex flex-col gap-0.5 border-b border-white/12 pb-2.5 ps-3">
            <span className="text-[11px] font-medium text-[#c8f7f0]">
              سهم من از هزینه‌ها
            </span>
            <span className="text-xs font-extrabold text-white tabular-nums">
              {displayAmount(myShareTotal)}{' '}
              {!amountsHidden && (
                <span className="text-[10px] font-medium text-[#d6fbf5]">
                  تومان
                </span>
              )}
            </span>
          </div>

          <div className="flex flex-col gap-0.5 border-e border-white/12 pt-2.5 pe-3">
            <span className="text-[11px] font-medium text-[#c8f7f0]">
              پرداختی من
            </span>
            <span className="text-xs font-extrabold text-white tabular-nums">
              {displayAmount(myPaidTotal)}{' '}
              {!amountsHidden && (
                <span className="text-[10px] font-medium text-[#d6fbf5]">
                  تومان
                </span>
              )}
            </span>
          </div>

          <div className="flex flex-col gap-0.5 pt-2.5 ps-3">
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#c8f7f0]">
              <span>رسیدهای در انتظار</span>
              {pendingReceiptsCount > 0 && (
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-[#ffd966]"
                />
              )}
            </span>
            <span className="text-xs font-extrabold text-white tabular-nums">
              {toPersianDigits(pendingReceiptsCount)}{' '}
              <span className="text-[10px] font-medium text-[#d6fbf5]">
                مورد
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

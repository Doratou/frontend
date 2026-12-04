import React from 'react';
import { Check, Copy, Info } from 'lucide-react';
import { PersianDatePicker } from '@/components/custom/persian-picker';
import { TextField } from '@/components/custom/text-field';
import { UserAvatar } from '@/components/custom/user-avatar';
import { formatNumber, toEnglishDigits } from '@/utils/format';
import type { DongMember } from '../../types';
import { formatCardNumber } from './ReceiptStepRecipient';

interface ReceiptStepAmountDateProps {
  selectedReceiver?: DongMember;
  copiedCard: boolean;
  hasSuggestedDebt: boolean;
  defaultAmount: number;
  amount: string;
  numericAmount: number;
  amountError?: string;
  paidDate: string | null;
  dateError?: string;
  onChangeRecipient: () => void;
  onCopyCard: (cardNumber: string) => void;
  onAmountChange: (value: string) => void;
  onDateChange: (value: string | null) => void;
}

export const ReceiptStepAmountDate: React.FC<ReceiptStepAmountDateProps> = ({
  selectedReceiver,
  copiedCard,
  hasSuggestedDebt,
  defaultAmount,
  amount,
  numericAmount,
  amountError,
  paidDate,
  dateError,
  onChangeRecipient,
  onCopyCard,
  onAmountChange,
  onDateChange,
}) => {
  return (
    <>
      {selectedReceiver && (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-primary-20/80 bg-neutral-10/60 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-neutral-60">
              نام دریافت‌کننده
            </span>
            <div className="flex min-w-0 items-center gap-2">
              <UserAvatar
                name={selectedReceiver.name}
                avatarUrl={selectedReceiver.avatarUrl}
                fallbackAvatarUrl={selectedReceiver.fallbackAvatarUrl}
                size="sm"
              />
              <span className="truncate text-caption font-bold text-secondary-80">
                {selectedReceiver.name}
              </span>
              <button
                type="button"
                onClick={onChangeRecipient}
                className="min-h-8 shrink-0 cursor-pointer rounded-md border border-secondary-30 bg-white px-2.5 py-1 text-[11px] font-bold text-secondary-80 hover:bg-secondary-10 focus-visible:outline-2 focus-visible:outline-ring"
              >
                تغییر
              </button>
            </div>
          </div>

          {selectedReceiver.cardNumber && (
            <div className="flex items-center justify-between gap-2 border-t border-neutral-20/70 pt-2">
              <span className="text-xs font-medium text-neutral-60">
                شماره کارت مقصد
              </span>
              <div className="flex items-center gap-1.5">
                <span
                  dir="ltr"
                  className="text-xs font-bold tracking-wide text-primary-80 tabular-nums"
                >
                  {formatCardNumber(selectedReceiver.cardNumber)}
                </span>
                <button
                  type="button"
                  onClick={() => onCopyCard(selectedReceiver.cardNumber ?? '')}
                  aria-label="کپی شماره کارت"
                  className="flex size-9 cursor-pointer items-center justify-center rounded-md border border-neutral-20 bg-white text-neutral-60 transition-colors hover:border-secondary-50 hover:text-secondary-70 focus-visible:outline-2 focus-visible:outline-ring sm:size-7"
                >
                  {copiedCard ? (
                    <Check className="size-3.5 text-success-60" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {hasSuggestedDebt && selectedReceiver && (
        <button
          type="button"
          onClick={() => onAmountChange(String(defaultAmount))}
          className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-xl border border-success-30/70 bg-success-10/70 px-3 py-2.5 text-start text-xs font-medium text-success-60 transition-colors hover:bg-success-10 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Info className="size-4 shrink-0 text-success-60" />
          <span>
            جایگذاری مبلغ تسویه‌ی کامل بدهی به{' '}
            <strong className="font-bold">{selectedReceiver.name}</strong> (
            {formatNumber(defaultAmount)} تومان)
          </span>
        </button>
      )}

      <TextField
        label="مبلغ انتقال (تومان)"
        required
        fieldSize="lg"
        inputMode="numeric"
        error={amountError}
        value={amount ? formatNumber(numericAmount) : ''}
        onChange={(e) => {
          const english = toEnglishDigits(e.target.value);
          const raw = english.replace(/[^0-9]/g, '');
          onAmountChange(raw);
        }}
        placeholder="مثلاً ۴۵۰,۰۰۰"
        className="font-bold text-primary-80 tabular-nums"
      />

      <PersianDatePicker
        label="تاریخ پرداخت"
        required
        fieldSize="lg"
        error={dateError}
        value={paidDate}
        onValueChange={onDateChange}
        placeholder="انتخاب تاریخ"
      />
    </>
  );
};

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/custom/loading-button';
import { PersianDatePicker } from '@/components/custom/persian-picker';
import { SegmentedSwitch } from '@/components/custom/segmented-switch';
import { TextField } from '@/components/custom/text-field';
import { TextareaField } from '@/components/custom/textarea-field';
import { formatNumber, toEnglishDigits, toPersianDigits } from '@/utils/format';
import { MAX_EXPENSE_TITLE_LENGTH } from '../../api/dong-api';
import type { DongMember, ExpenseAttachment, SplitMethod } from '../../types';
import { PayerSelectionGrid } from '../PayerSelectionGrid';
import { ExpenseAttachmentsBox } from './ExpenseAttachmentsBox';
import {
  ExpenseSplitControl,
  PercentageHelperBar,
} from './ExpenseSplitControl';
import {
  SPLIT_METHOD_OPTIONS,
  calculateMemberShare,
  type PendingFile,
} from './expense-split-utils';

interface MobileExpenseWizardProps {
  mobileStep: 1 | 2 | 3;
  isEditMode: boolean;
  isSubmitting: boolean;
  title: string;
  description: string;
  totalAmount: string;
  numTotal: number;
  date: string | null;
  titleError?: string;
  amountError?: string;
  members: DongMember[];
  payerId: string;
  selectedMemberIds: string[];
  selectedMemberSet: Set<string>;
  splitMethod: SplitMethod;
  percentages: Record<string, number>;
  percentDrafts: Record<string, string>;
  weights: Record<string, number>;
  customAmounts: Record<string, number>;
  totalPercentage: number;
  remainingPercentage: number;
  totalWeight: number;
  totalAllocatedAmount: number;
  isComplete: boolean;
  existingAttachments?: ExpenseAttachment[];
  files: PendingFile[];
  onStepChange: (step: 1 | 2 | 3) => void;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onTotalAmountChange: (value: string) => void;
  onDateChange: (value: string | null) => void;
  onToggleMember: (id: string) => void;
  onToggleAll: () => void;
  onSplitMethodChange: (method: SplitMethod) => void;
  onFillRemainingPercentage: () => void;
  onDistributeEqualPercentages: () => void;
  onClearPercentages: () => void;
  onChangePercentDraft: (memberId: string, value: string | null) => void;
  onChangePercent: (memberId: string, value: number) => void;
  onChangeWeight: (memberId: string, value: number) => void;
  onChangeCustomAmount: (memberId: string, value: number) => void;
  onAddFiles: (files: FileList | null) => void;
  onRemoveFile: (index: number) => void;
  onRemoveExistingAttachment?: (id: number) => void;
  onNextStep: () => void;
}

export const MobileExpenseWizard: React.FC<MobileExpenseWizardProps> = ({
  mobileStep,
  isEditMode,
  isSubmitting,
  title,
  description,
  totalAmount,
  numTotal,
  date,
  titleError,
  amountError,
  members,
  payerId,
  selectedMemberIds,
  selectedMemberSet,
  splitMethod,
  percentages,
  percentDrafts,
  weights,
  customAmounts,
  totalPercentage,
  remainingPercentage,
  totalWeight,
  totalAllocatedAmount,
  isComplete,
  existingAttachments = [],
  files,
  onStepChange,
  onTitleChange,
  onDescriptionChange,
  onTotalAmountChange,
  onDateChange,
  onToggleMember,
  onToggleAll,
  onSplitMethodChange,
  onFillRemainingPercentage,
  onDistributeEqualPercentages,
  onClearPercentages,
  onChangePercentDraft,
  onChangePercent,
  onChangeWeight,
  onChangeCustomAmount,
  onAddFiles,
  onRemoveFile,
  onRemoveExistingAttachment,
  onNextStep,
}) => {
  return (
    <div className="flex flex-col gap-4 sm:hidden">
      {/* Step Indicator */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-neutral-20/80 bg-neutral-10 p-1.5">
        {(
          [
            { step: 1 as const, label: '۱. اطلاعات' },
            { step: 2 as const, label: '۲. تقسیم' },
            { step: 3 as const, label: '۳. بررسی و ثبت' },
          ] as const
        ).map((item) => {
          const isCurrent = mobileStep === item.step;
          const isDone = mobileStep > item.step;
          return (
            <button
              key={item.step}
              type="button"
              onClick={() => {
                if (isDone) onStepChange(item.step);
              }}
              className={`flex min-h-[38px] items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-bold transition-colors ${
                isCurrent
                  ? 'bg-secondary-70 text-white shadow-2xs'
                  : isDone
                    ? 'cursor-pointer bg-secondary-10 text-secondary-80'
                    : 'text-neutral-50'
              }`}
            >
              {isDone && <Check className="size-3 shrink-0" />}
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {mobileStep === 1 && (
          <motion.div
            key="mobile-step-1"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-4 rounded-2xl border border-secondary-20/70 bg-white p-4"
          >
            <TextField
              label="عنوان هزینه"
              required
              fieldSize="lg"
              maxLength={MAX_EXPENSE_TITLE_LENGTH}
              error={titleError}
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="مثلاً اجاره‌ی ویلا"
            />

            <TextField
              label="مبلغ کل (تومان)"
              required
              fieldSize="lg"
              inputMode="numeric"
              error={amountError}
              value={totalAmount ? formatNumber(numTotal) : ''}
              placeholder="مثلاً ۱۲,۰۰۰,۰۰۰"
              onChange={(e) => {
                const raw = toEnglishDigits(e.target.value).replace(
                  /[^0-9]/g,
                  '',
                );
                onTotalAmountChange(raw);
              }}
              className="font-bold text-primary-80 tabular-nums"
            />

            <PersianDatePicker
              label="تاریخ هزینه"
              required
              fieldSize="lg"
              value={date}
              onValueChange={onDateChange}
              placeholder="انتخاب تاریخ"
            />

            <TextareaField
              label="توضیحات (اختیاری)"
              fieldSize="lg"
              rows={2}
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              placeholder="توضیحات تکمیلی..."
            />

            <PayerSelectionGrid
              members={members}
              selectedPayerId={payerId}
              isEditMode={isEditMode}
            />
          </motion.div>
        )}

        {mobileStep === 2 && (
          <motion.div
            key="mobile-step-2"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-4"
          >
            <div className="rounded-2xl border border-secondary-20/70 bg-white p-4">
              <div className="mb-3 flex items-center justify-between border-b border-neutral-20/70 pb-2.5">
                <div className="flex items-center gap-2">
                  <Users className="size-4 text-secondary-70" />
                  <h3 className="text-sm font-bold text-primary-80">
                    اعضای مشمول ({toPersianDigits(selectedMemberIds.length)})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onToggleAll}
                  className="min-h-9 cursor-pointer px-2 text-xs font-bold text-secondary-70"
                >
                  {selectedMemberIds.length === members.length
                    ? 'لغو همه'
                    : 'انتخاب همه'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {members.map((member) => {
                  const isChecked = selectedMemberSet.has(member.id);
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => onToggleMember(member.id)}
                      className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-start transition-colors ${
                        isChecked
                          ? 'border-secondary-60 bg-secondary-10/55 text-primary-80'
                          : 'border-neutral-20 bg-white text-neutral-60'
                      }`}
                    >
                      <span className="truncate text-xs font-bold">
                        {member.name}
                      </span>
                      <span
                        className={`flex size-4.5 shrink-0 items-center justify-center rounded-md border ${
                          isChecked
                            ? 'border-secondary-70 bg-secondary-70 text-white'
                            : 'border-neutral-30 bg-white'
                        }`}
                      >
                        {isChecked && <Check className="size-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-secondary-20/70 bg-white p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-primary-80">
                  نحوه تقسیم
                </h3>
                <span className="text-xs font-bold text-secondary-70 tabular-nums">
                  {formatNumber(numTotal)} تومان
                </span>
              </div>

              <SegmentedSwitch
                options={SPLIT_METHOD_OPTIONS}
                value={splitMethod}
                onChange={onSplitMethodChange}
                equalGrid
                ariaLabel="روش تقسیم هزینه"
              />

              {splitMethod === 'percentage' && selectedMemberIds.length > 0 && (
                <PercentageHelperBar
                  totalPercentage={totalPercentage}
                  remainingPercentage={remainingPercentage}
                  onFillRemaining={onFillRemainingPercentage}
                  onDistributeEqual={onDistributeEqualPercentages}
                  onClear={onClearPercentages}
                />
              )}

              <div className="flex flex-col gap-2">
                {members
                  .filter((m) => selectedMemberSet.has(m.id))
                  .map((member) => {
                    const calculatedAmount = calculateMemberShare({
                      memberId: member.id,
                      splitMethod,
                      numTotal,
                      selectedCount: selectedMemberIds.length,
                      totalWeight,
                      percentages,
                      weights,
                      customAmounts,
                    });

                    return (
                      <div
                        key={member.id}
                        className={`rounded-xl border border-neutral-20/80 bg-neutral-10/30 p-2.5 ${
                          splitMethod === 'equal'
                            ? 'flex items-center justify-between gap-2'
                            : 'grid grid-cols-[minmax(0,1fr)_auto_5.25rem] items-center gap-2'
                        }`}
                      >
                        <span className="truncate text-xs font-bold text-primary-80">
                          {member.name}
                        </span>

                        <ExpenseSplitControl
                          member={member}
                          splitMethod={splitMethod}
                          percentages={percentages}
                          percentDrafts={percentDrafts}
                          weights={weights}
                          customAmounts={customAmounts}
                          onChangePercentDraft={onChangePercentDraft}
                          onChangePercent={onChangePercent}
                          onChangeWeight={onChangeWeight}
                          onChangeCustomAmount={onChangeCustomAmount}
                        />

                        <span className="text-end text-xs font-bold text-secondary-70 tabular-nums">
                          {formatNumber(calculatedAmount)} ت
                        </span>
                      </div>
                    );
                  })}
              </div>

              <div
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold ${
                  isComplete
                    ? 'border-success-30/70 bg-success-10/60 text-success-60'
                    : 'border-warning-30/70 bg-warning-10/60 text-warning-60'
                }`}
              >
                <span>
                  {splitMethod === 'percentage'
                    ? `مجموع ${toPersianDigits(totalPercentage)}٪`
                    : splitMethod === 'weight'
                      ? `مجموع ضرایب ${toPersianDigits(totalWeight)}`
                      : `مجموع ${formatNumber(totalAllocatedAmount)} تومان`}
                </span>
                <span>{isComplete ? 'تقسیم کامل' : 'در انتظار تکمیل'}</span>
              </div>
            </div>
          </motion.div>
        )}

        {mobileStep === 3 && (
          <motion.div
            key="mobile-step-3"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-4"
          >
            <div className="rounded-2xl border border-secondary-20/80 bg-secondary-10/35 p-4">
              <h3 className="mb-3 text-sm font-bold text-primary-80">
                خلاصه هزینه پیش از ثبت
              </h3>
              <div className="flex flex-col gap-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-neutral-60">عنوان:</span>
                  <span className="font-bold text-primary-80">
                    {title.trim()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-60">مبلغ کل:</span>
                  <span className="font-extrabold text-secondary-70 tabular-nums">
                    {formatNumber(numTotal)} تومان
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-60">پرداخت‌کننده:</span>
                  <span className="font-bold text-primary-80">
                    {members.find((m) => m.id === payerId)?.name ?? '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-60">اعضای مشمول:</span>
                  <span className="font-bold text-primary-80 tabular-nums">
                    {toPersianDigits(selectedMemberIds.length)} نفر
                  </span>
                </div>
              </div>
            </div>

            <ExpenseAttachmentsBox
              variant="mobile"
              existingAttachments={existingAttachments}
              files={files}
              onAddFiles={onAddFiles}
              onRemoveFile={onRemoveFile}
              onRemoveExistingAttachment={onRemoveExistingAttachment}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Persistent Mobile Bottom Single Primary CTA */}
      <div className="sticky bottom-0 z-20 -mx-2.5 border-t border-neutral-20/80 bg-white/95 px-2.5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
        {mobileStep < 3 ? (
          <Button
            type="button"
            tone="secondary"
            size="lg"
            radius="lg"
            onClick={onNextStep}
            className="h-12 w-full bg-secondary-70 font-bold text-white shadow-xs transition-all hover:bg-secondary-80"
          >
            تأیید و ادامه
          </Button>
        ) : (
          <LoadingButton
            type="submit"
            isLoading={isSubmitting}
            tone="secondary"
            size="lg"
            radius="lg"
            className="h-12 w-full bg-secondary-70 font-bold text-white shadow-xs hover:bg-secondary-80"
          >
            {isEditMode ? 'ذخیره تغییرات' : 'ثبت نهایی'}
          </LoadingButton>
        )}
      </div>
    </div>
  );
};

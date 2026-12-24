import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Percent, Tag, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/custom/loading-button';
import { PersianDatePicker } from '@/components/custom/persian-picker';
import { SegmentedSwitch } from '@/components/custom/segmented-switch';
import { TextField } from '@/components/custom/text-field';
import { TextareaField } from '@/components/custom/textarea-field';
import { UserAvatar } from '@/components/custom/user-avatar';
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

interface DesktopExpenseSectionsProps {
  isEditMode: boolean;
  isSubmitting: boolean;
  shouldReduceMotion: boolean;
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
  onRequestBack: () => void;
}

export const DesktopExpenseSections: React.FC<DesktopExpenseSectionsProps> = ({
  isEditMode,
  isSubmitting,
  shouldReduceMotion,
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
  onRequestBack,
}) => {
  'use memo';

  const allSelected =
    members.length > 0 && selectedMemberIds.length === members.length;

  return (
    <>
      {/* Top Grid: Expense Info (Right in RTL) + Invoice Upload (Left in RTL) */}
      <div className="hidden grid-cols-1 gap-5 sm:grid lg:grid-cols-12">
        <div className="order-1 flex flex-col gap-4 rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex items-center gap-2">
            <div className="flex size-6 items-center justify-center rounded-md bg-secondary-10 text-secondary-70">
              <Tag className="size-4" />
            </div>
            <h3 className="text-caption font-bold text-primary-80">
              اطلاعات هزینه
            </h3>
          </div>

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

          <TextareaField
            label="توضیحات (اختیاری)"
            fieldSize="lg"
            rows={3}
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="توضیحات تکمیلی..."
          />

          <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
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
          </div>

          <PayerSelectionGrid
            members={members}
            selectedPayerId={payerId}
            isEditMode={isEditMode}
          />
        </div>

        <ExpenseAttachmentsBox
          variant="desktop"
          existingAttachments={existingAttachments}
          files={files}
          onAddFiles={onAddFiles}
          onRemoveFile={onRemoveFile}
          onRemoveExistingAttachment={onRemoveExistingAttachment}
        />
      </div>

      {/* Bottom Grid: Split Method (Right in RTL) + Included Members (Left in RTL) */}
      <div className="hidden grid-cols-1 gap-5 sm:grid lg:grid-cols-12">
        <div className="order-1 flex flex-col gap-3.5 rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs sm:h-117 lg:col-span-7">
          <div className="flex shrink-0 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-6 items-center justify-center rounded-md bg-secondary-10 text-secondary-70">
                <Percent className="size-4" />
              </div>
              <h3 className="text-caption font-bold text-primary-80">
                روش تقسیم هزینه
              </h3>
            </div>
            <span className="text-caption font-bold text-secondary-80 tabular-nums">
              {formatNumber(numTotal)} تومان
            </span>
          </div>

          <div className="shrink-0">
            <SegmentedSwitch
              options={SPLIT_METHOD_OPTIONS}
              value={splitMethod}
              onChange={onSplitMethodChange}
              equalGrid
              ariaLabel="روش تقسیم هزینه"
            />
          </div>

          <p className="shrink-0 text-[11px] text-neutral-60">
            {splitMethod === 'percentage' &&
              'سهم هر نفر را به درصد وارد کنید؛ مجموع باید ۱۰۰٪ باشد.'}
            {splitMethod === 'equal' &&
              'مبلغ کل به صورت برابر و مساوی بین اعضای مشمول تقسیم می‌شود.'}
            {splitMethod === 'amount' &&
              'مبلغ دقیق سهم هر نفر را مشخص کنید؛ مجموع باید برابر مبلغ کل باشد.'}
            {splitMethod === 'weight' &&
              'ضریب یا سهم هر نفر (مثلاً ۱ دنگ، ۲ دنگ) را مشخص نمایید.'}
          </p>

          {splitMethod === 'percentage' && selectedMemberIds.length > 0 && (
            <div className="shrink-0">
              <PercentageHelperBar
                totalPercentage={totalPercentage}
                remainingPercentage={remainingPercentage}
                onFillRemaining={onFillRemainingPercentage}
                onDistributeEqual={onDistributeEqualPercentages}
                onClear={onClearPercentages}
              />
            </div>
          )}

          <div className="min-h-0 flex-1 [scrollbar-width:thin] [scrollbar-color:rgba(190,192,222,0.55)_transparent] overflow-y-auto pe-0.5">
            {selectedMemberIds.length === 0 ? (
              <div className="flex h-full min-h-35 items-center justify-center rounded-xl border border-dashed border-neutral-20 bg-neutral-10/40 p-4 text-center text-caption text-neutral-60">
                از ستون «اعضای مشمول» حداقل یک نفر را انتخاب کنید.
              </div>
            ) : (
              <div className="flex flex-col">
                <AnimatePresence initial={false}>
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
                        <motion.div
                          key={member.id}
                          initial={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, height: 0, scale: 0.98 }
                          }
                          animate={
                            shouldReduceMotion
                              ? { opacity: 1 }
                              : { opacity: 1, height: 'auto', scale: 1 }
                          }
                          exit={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, height: 0, scale: 0.98 }
                          }
                          transition={{
                            duration: shouldReduceMotion ? 0.12 : 0.24,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="shrink-0 overflow-hidden"
                        >
                          <div className="pb-2">
                            <div
                              className={`rounded-xl border border-neutral-20/80 bg-neutral-10/30 p-2.5 transition-colors duration-150 ${
                                splitMethod === 'equal'
                                  ? 'flex items-center justify-between gap-2'
                                  : 'grid grid-cols-[minmax(0,1fr)_auto_7.25rem] items-center gap-3'
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <UserAvatar
                                  name={member.name}
                                  avatarUrl={member.avatarUrl}
                                  fallbackAvatarUrl={member.fallbackAvatarUrl}
                                  size="xs"
                                />
                                <span className="truncate text-caption font-semibold text-primary-80">
                                  {member.name}
                                </span>
                              </div>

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

                              <span className="text-end text-caption font-bold text-primary-80 tabular-nums">
                                {formatNumber(calculatedAmount)} تومان
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                </AnimatePresence>
              </div>
            )}
          </div>

          <div
            className={`flex shrink-0 items-center justify-between rounded-xl border px-3 py-2 transition-colors duration-200 ${
              isComplete
                ? 'border-success-30/70 bg-success-10/60 text-success-60'
                : 'border-warning-30/70 bg-warning-10/60 text-warning-60'
            }`}
          >
            <div className="flex items-center gap-1.5 text-caption font-bold">
              {isComplete && <Check className="size-4 shrink-0" />}
              <span>
                {splitMethod === 'percentage'
                  ? `مجموع ${toPersianDigits(totalPercentage)}٪`
                  : splitMethod === 'weight'
                    ? `مجموع ضرایب ${toPersianDigits(totalWeight)}`
                    : `مجموع ${formatNumber(totalAllocatedAmount)} تومان`}
              </span>
            </div>

            <span className="text-[11px] font-semibold">
              {isComplete ? 'تقسیم کامل' : 'در انتظار تکمیل'}
            </span>
          </div>
        </div>

        {/* Included Members */}
        <div className="order-2 flex flex-col gap-3 rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs sm:h-117 lg:col-span-5">
          <div className="flex shrink-0 items-center justify-between border-b border-neutral-20/80 pb-3">
            <div className="flex items-center gap-2">
              <div className="flex size-6 items-center justify-center rounded-md bg-secondary-10 text-secondary-70">
                <Users className="size-4" />
              </div>
              <h3 className="text-caption font-bold text-primary-80">
                اعضای مشمول
              </h3>
            </div>

            <button
              type="button"
              onClick={onToggleAll}
              aria-pressed={allSelected}
              className="flex cursor-pointer items-center gap-2 rounded-lg px-1 py-0.5 text-caption font-medium text-neutral-70 transition-colors hover:text-primary-80 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span>انتخاب همه</span>
              <motion.span
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { scale: allSelected ? [1, 1.14, 1] : 1 }
                }
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className={`flex size-5 items-center justify-center rounded-md border transition-colors duration-200 ${
                  allSelected
                    ? 'border-secondary-70 bg-secondary-70 text-white shadow-2xs'
                    : 'border-secondary-40/80 bg-white'
                }`}
              >
                {allSelected && <Check className="size-3.5 stroke-[3]" />}
              </motion.span>
            </button>
          </div>

          <div className="flex min-h-0 flex-1 [scrollbar-width:thin] [scrollbar-color:rgba(190,192,222,0.55)_transparent] flex-col gap-2 overflow-y-auto pe-0.5">
            {members.map((member) => {
              const isChecked = selectedMemberSet.has(member.id);
              return (
                <motion.button
                  key={member.id}
                  type="button"
                  role="checkbox"
                  aria-checked={isChecked}
                  onClick={() => onToggleMember(member.id)}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
                  transition={{
                    type: 'spring',
                    stiffness: 500,
                    damping: 32,
                  }}
                  className={`relative flex w-full shrink-0 cursor-pointer items-center justify-between overflow-hidden rounded-xl border px-3 py-2.5 text-start transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-ring ${
                    isChecked
                      ? 'border-secondary-60/75 bg-secondary-10/45 shadow-[0_2px_10px_rgba(1,133,118,0.08)]'
                      : 'border-neutral-20/90 bg-white hover:border-secondary-30 hover:bg-neutral-10/50'
                  }`}
                >
                  <motion.span
                    aria-hidden="true"
                    initial={false}
                    animate={{
                      scaleX: isChecked ? 1 : 0,
                      opacity: isChecked ? 1 : 0,
                    }}
                    transition={{
                      duration: shouldReduceMotion ? 0.08 : 0.26,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ transformOrigin: 'right center' }}
                    className="pointer-events-none absolute inset-0 bg-linear-to-l from-secondary-10/65 via-secondary-10/25 to-transparent"
                  />

                  <div className="relative z-10 flex min-w-0 items-center gap-2.5">
                    <motion.div
                      initial={false}
                      animate={
                        shouldReduceMotion
                          ? { opacity: isChecked ? 1 : 0.72 }
                          : {
                              scale: isChecked ? 1 : 0.94,
                              opacity: isChecked ? 1 : 0.72,
                            }
                      }
                      transition={{
                        duration: 0.2,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <UserAvatar
                        name={member.name}
                        avatarUrl={member.avatarUrl}
                        fallbackAvatarUrl={member.fallbackAvatarUrl}
                        size="sm"
                      />
                    </motion.div>
                    <span
                      className={`truncate text-caption transition-colors duration-200 ${
                        isChecked
                          ? 'font-bold text-primary-80'
                          : 'font-medium text-neutral-60'
                      }`}
                    >
                      {member.name}
                    </span>
                  </div>

                  <motion.span
                    aria-hidden="true"
                    initial={false}
                    animate={
                      shouldReduceMotion
                        ? undefined
                        : isChecked
                          ? { scale: [0.85, 1.1, 1] }
                          : { scale: 1 }
                    }
                    transition={{
                      duration: 0.26,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`relative z-10 flex size-5.5 shrink-0 items-center justify-center rounded-md border transition-colors duration-200 ${
                      isChecked
                        ? 'border-secondary-70 bg-secondary-70 text-white shadow-[0_2px_6px_rgba(1,133,118,0.28)]'
                        : 'border-secondary-40/80 bg-white'
                    }`}
                  >
                    <svg viewBox="0 0 14 14" fill="none" className="size-3.5">
                      <motion.path
                        d="M2.8 7.3L5.6 10.1L11.2 3.9"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={false}
                        animate={{
                          pathLength: isChecked ? 1 : 0,
                          opacity: isChecked ? 1 : 0,
                        }}
                        transition={{
                          duration: shouldReduceMotion ? 0.08 : 0.22,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    </svg>
                  </motion.span>
                </motion.button>
              );
            })}
          </div>

          <div className="flex shrink-0 justify-end border-t border-neutral-20/70 pt-3">
            <span className="rounded-full bg-secondary-10 px-3 py-1 text-[11px] font-bold text-secondary-80 tabular-nums">
              {toPersianDigits(selectedMemberIds.length)} نفر انتخاب شده
            </span>
          </div>
        </div>
      </div>

      {/* Footer Summary & Submit */}
      <div className="hidden flex-col items-center justify-between gap-4 rounded-2xl border border-secondary-20/70 bg-white p-4 shadow-xs sm:flex sm:flex-row">
        <div className="text-start">
          <span className="block text-caption font-bold text-secondary-70">
            {isComplete ? 'تقسیم کامل شد' : 'در حال تقسیم هزینه...'}
          </span>
          <span className="block text-[11px] text-neutral-60">
            {formatNumber(totalAllocatedAmount)} تومان از{' '}
            {formatNumber(numTotal)} تومان بین{' '}
            {toPersianDigits(selectedMemberIds.length)} نفر تقسیم شده است.
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <LoadingButton
            type="submit"
            isLoading={isSubmitting}
            tone="secondary"
            size="lg"
            radius="lg"
            className="h-11 bg-secondary-70 px-7 font-bold hover:bg-secondary-80"
          >
            {isEditMode ? 'ذخیره تغییرات' : 'ثبت هزینه'}
          </LoadingButton>
          <Button
            type="button"
            variant="outline"
            tone="primary"
            size="lg"
            radius="lg"
            onClick={onRequestBack}
            className="h-11 px-6 font-bold"
          >
            انصراف
          </Button>
        </div>
      </div>
    </>
  );
};

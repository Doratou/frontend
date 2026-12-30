import { canTransition } from '@/lib/view-transition';
import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Calculator, Check, FileCheck, FilePenLine, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/custom/loading-button';
import { SegmentedSwitch } from '@/components/custom/segmented-switch';
import { formatNumber, toPersianDigits } from '@/utils/format';
import { DongStepIndicator } from '../DongStepIndicator';
import { PayerSelectionGrid } from '../PayerSelectionGrid';
import { ExpenseAttachmentsBox } from './ExpenseAttachmentsBox';
import {
  ExpenseSplitControl,
  PercentageHelperBar,
} from './ExpenseSplitControl';
import { SPLIT_METHOD_OPTIONS } from './expense-split-utils';
import type { ExpenseFormModel } from './expense-form-model';
import { ExpenseBasicsFields } from './ExpenseBasicsFields';

interface MobileExpenseWizardProps {
  form: ExpenseFormModel;
  mobileStep: 1 | 2 | 3;
  onStepChange: (step: 1 | 2 | 3) => void;
  onNextStep: () => void;
}

export const MobileExpenseWizard: React.FC<MobileExpenseWizardProps> = ({
  form,
  mobileStep,
  onStepChange,
  onNextStep,
}) => {
  'use memo';

  const {
    basics,
    isEditMode,
    isSubmitting,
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
    splitAmounts,
    totalAllocatedAmount,
    isComplete,
    existingAttachments = [],
    files,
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
  } = form;
  const { numTotal, title } = basics;

  const duration = useReducedMotion() || canTransition() ? 0 : 0.2;
  return (
    <div className="flex flex-col gap-4 sm:hidden">
      {/* Step Indicator */}
      <DongStepIndicator
        currentStep={mobileStep}
        onStepClick={onStepChange}
        className="-mx-4 -mt-4"
        steps={[
          { id: 1, label: 'اطلاعات', icon: FilePenLine },
          { id: 2, label: 'تقسیم', icon: Calculator },
          { id: 3, label: 'بررسی و ثبت', icon: FileCheck },
        ]}
      />

      <AnimatePresence mode="wait" initial={false}>
        {mobileStep === 1 && (
          <motion.div
            key="mobile-step-1"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{
              duration,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-col gap-4"
          >
            <ExpenseBasicsFields basics={basics} layout="mobile" />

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
            transition={{
              duration,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-col gap-4"
          >
            <div className="rounded-2xl border border-neutral-20/80 bg-white p-4">
              <div className="mb-3 flex items-center justify-between border-b border-neutral-20/70 pb-2.5">
                <div className="flex items-center gap-2">
                  <Users className="size-4 text-secondary-70" />
                  <h3 className="text-sm font-bold text-neutral-80">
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
                          ? 'border-secondary-60 bg-secondary-10/55 text-neutral-80'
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

            <div className="flex flex-col gap-3 rounded-2xl border border-neutral-20/80 bg-white p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-neutral-80">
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
                    const calculatedAmount = splitAmounts.get(member.id) ?? 0;

                    return (
                      <div
                        key={member.id}
                        className={`rounded-xl border border-neutral-20/80 bg-neutral-10/30 p-2.5 ${
                          splitMethod === 'equal'
                            ? 'flex items-center justify-between gap-2'
                            : 'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 min-[360px]:grid-cols-[minmax(0,1fr)_auto_5.25rem]'
                        }`}
                      >
                        <span className="truncate text-xs font-bold text-neutral-80">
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

                        <span className="text-end text-xs font-bold wrap-anywhere text-secondary-70 tabular-nums max-[359px]:col-span-2">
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
            transition={{
              duration,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-col gap-4"
          >
            <div className="rounded-2xl border border-secondary-20/80 bg-secondary-10/35 p-4">
              <h3 className="mb-3 text-sm font-bold text-neutral-80">
                خلاصه هزینه پیش از ثبت
              </h3>
              <div className="flex flex-col gap-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-neutral-60">عنوان:</span>
                  <span className="font-bold text-neutral-80">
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
                  <span className="font-bold text-neutral-80">
                    {members.find((m) => m.id === payerId)?.name ?? '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-60">اعضای مشمول:</span>
                  <span className="font-bold text-neutral-80 tabular-nums">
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

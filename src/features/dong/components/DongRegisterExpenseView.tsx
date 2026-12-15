import React, { useMemo, useRef, useState } from 'react';
import { MotionConfig, useReducedMotion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { toast } from '@/components/custom/toast';
import { useMediaQuery } from '@/hooks/use-media-query';
import { deleteAttachment } from '@/lib/api/attachments';
import { getApiErrorMessage } from '@/lib/api/error';
import { dateToApi, serializePicker } from '@/lib/persian-date';
import { toSafeApiTimestamp } from '@/utils/date';
import { toPersianDigits } from '@/utils/format';
import {
  MAX_EXPENSE_ATTACHMENTS,
  MAX_EXPENSE_TITLE_LENGTH,
  uploadDongAttachment,
  type CreateExpensePayload,
  type UpdateExpensePayload,
} from '../api/dong-api';
import { mapSplitMethodToApi } from '../mappers';
import type {
  DongMember,
  Expense,
  ExpenseAttachment,
  SplitMethod,
} from '../types';
import {
  formatReceiptFileSize,
  validateAndNormalizeReceiptFile,
} from '../utils/receipt-file';
import { DesktopExpenseSections } from './register-expense/DesktopExpenseSections';
import { MobileExpenseWizard } from './register-expense/MobileExpenseWizard';
import {
  buildEqualPercentages,
  buildExpenseSharesPayload,
  round2,
  type PendingFile,
} from './register-expense/expense-split-utils';

interface DongRegisterExpenseViewProps {
  groupId: string;
  members: DongMember[];
  initialExpense?: Expense | null;
  onBack: () => void;
  onUploadAttachment?: (file: File) => Promise<{ id: number }>;
  onCreateExpense: (payload: CreateExpensePayload) => Promise<unknown>;
  onUpdateExpense?: (
    expenseId: number,
    payload: UpdateExpensePayload,
  ) => Promise<unknown>;
  onSubmitSuccess: () => void;
}

function resolveInitialExpenseDate(occurredAt?: string | null): string | null {
  if (!occurredAt) return null;
  const parsed = new Date(occurredAt);
  return Number.isFinite(parsed.getTime())
    ? dateToApi(parsed)
    : occurredAt.slice(0, 10);
}

function resolveInitialAttachments(
  initialExpense?: Expense | null,
): ExpenseAttachment[] {
  if (initialExpense?.attachments && initialExpense.attachments.length > 0) {
    return initialExpense.attachments;
  }
  return (initialExpense?.attachmentIds ?? []).map((id) => ({
    id,
    name: `فایل #${id}`,
  }));
}

function haveParticipantsOrSplitsChanged(
  initialExpense: Expense | null | undefined,
  selectedMemberIds: string[],
  splitMethod: SplitMethod,
  percentages: Record<string, number>,
  customAmounts: Record<string, number>,
  weights: Record<string, number>,
): boolean {
  if (!initialExpense) return false;
  const initialMap = new Map(
    initialExpense.participants.map((p) => [p.memberId, p]),
  );
  if (selectedMemberIds.length !== initialMap.size) return true;
  for (const id of selectedMemberIds) {
    const prev = initialMap.get(id);
    if (!prev) return true;
    if (splitMethod === 'percentage') {
      if (round2(percentages[id] ?? 0) !== round2(prev.percentage ?? 0)) {
        return true;
      }
    } else if (splitMethod === 'amount') {
      if ((customAmounts[id] ?? 0) !== prev.share) {
        return true;
      }
    } else if (splitMethod === 'weight') {
      if ((weights[id] ?? 1) !== (prev.weight ?? 1)) {
        return true;
      }
    }
  }
  return false;
}

function haveAttachmentIdsChanged(
  current: ExpenseAttachment[],
  initial: ExpenseAttachment[],
): boolean {
  if (current.length !== initial.length) return true;
  return current.some((item, index) => item.id !== initial[index]?.id);
}

export const DongRegisterExpenseView: React.FC<
  DongRegisterExpenseViewProps
> = ({
  groupId,
  members,
  initialExpense,
  onBack,
  onUploadAttachment,
  onCreateExpense,
  onUpdateExpense,
  onSubmitSuccess,
}) => {
  const isEditMode = Boolean(initialExpense);
  const initialExpenseDate = resolveInitialExpenseDate(
    initialExpense?.occurredAt,
  );
  const [title, setTitle] = useState(initialExpense?.title ?? '');
  const [description, setDescription] = useState(
    initialExpense?.description ?? '',
  );
  const [totalAmount, setTotalAmount] = useState(
    initialExpense ? String(initialExpense.amount) : '',
  );
  const [defaultDate] = useState<string | null>(
    () =>
      initialExpenseDate ??
      serializePicker('date', new Date(), { hour: 0, minute: 0 }),
  );
  const [date, setDate] = useState<string | null>(defaultDate);
  const currentMember = members.find((m) => m.isCurrentUser) ?? members[0];
  const payerId = initialExpense?.payerId ?? currentMember?.id ?? '';
  const initialExistingAttachments = resolveInitialAttachments(initialExpense);
  const [existingAttachments, setExistingAttachments] = useState<
    ExpenseAttachment[]
  >(initialExistingAttachments);
  const [files, setFiles] = useState<PendingFile[]>([]);

  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(() =>
    initialExpense
      ? initialExpense.participants.map((p) => p.memberId)
      : members.map((m) => m.id),
  );
  const selectedMemberSet = useMemo(
    () => new Set(selectedMemberIds),
    [selectedMemberIds],
  );

  const [splitMethod, setSplitMethod] = useState<SplitMethod>(
    initialExpense?.splitMethod ?? 'equal',
  );
  const [percentages, setPercentages] = useState<Record<string, number>>(() => {
    if (!initialExpense || initialExpense.splitMethod !== 'percentage') {
      return {};
    }
    return Object.fromEntries(
      initialExpense.participants.map((p) => [p.memberId, p.percentage ?? 0]),
    );
  });
  const [percentDrafts, setPercentDrafts] = useState<Record<string, string>>(
    {},
  );
  const [customAmounts, setCustomAmounts] = useState<Record<string, number>>(
    () => {
      if (!initialExpense || initialExpense.splitMethod !== 'amount') return {};
      return Object.fromEntries(
        initialExpense.participants.map((p) => [p.memberId, p.share]),
      );
    },
  );
  const [weights, setWeights] = useState<Record<string, number>>(() => {
    if (!initialExpense || initialExpense.splitMethod !== 'weight') return {};
    return Object.fromEntries(
      initialExpense.participants.map((p) => [p.memberId, p.weight ?? 1]),
    );
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [mobileStep, setMobileStep] = useState<1 | 2 | 3>(1);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const isDesktop = useMediaQuery('(min-width: 640px)', true);
  const shouldReduceMotion = Boolean(useReducedMotion());

  const numTotal = Number(totalAmount) || 0;
  const titleError =
    hasAttemptedSubmit && !title.trim()
      ? 'عنوان هزینه را وارد کنید.'
      : hasAttemptedSubmit && title.trim().length > MAX_EXPENSE_TITLE_LENGTH
        ? `عنوان هزینه حداکثر می‌تواند ${toPersianDigits(MAX_EXPENSE_TITLE_LENGTH)} کاراکتر باشد.`
        : undefined;
  const amountError =
    hasAttemptedSubmit && numTotal <= 0
      ? 'مبلغ معتبری برای هزینه وارد کنید.'
      : undefined;

  const isDirty = isEditMode
    ? title !== (initialExpense?.title ?? '') ||
      description !== (initialExpense?.description ?? '') ||
      numTotal !== (initialExpense?.amount ?? 0) ||
      date !== defaultDate ||
      splitMethod !== (initialExpense?.splitMethod ?? 'equal') ||
      haveParticipantsOrSplitsChanged(
        initialExpense,
        selectedMemberIds,
        splitMethod,
        percentages,
        customAmounts,
        weights,
      ) ||
      haveAttachmentIdsChanged(
        existingAttachments,
        initialExistingAttachments,
      ) ||
      files.length > 0
    : Boolean(
        title.trim() || description.trim() || totalAmount || files.length > 0,
      );

  const handleRequestBack = () => {
    if (isSubmitting) return;
    if (isDirty) {
      setConfirmDiscardOpen(true);
      return;
    }
    onBack();
  };

  const handleSplitMethodChange = (nextMethod: SplitMethod) => {
    setSplitMethod(nextMethod);
    if (nextMethod === 'percentage' && selectedMemberIds.length > 0) {
      const currentSum = selectedMemberIds.reduce(
        (sum, id) => sum + (percentages[id] || 0),
        0,
      );
      if (currentSum === 0) {
        setPercentages((prev) => ({
          ...prev,
          ...buildEqualPercentages(selectedMemberIds),
        }));
      }
    }
  };

  const toggleMember = (id: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id],
    );
  };

  const toggleAll = () => {
    if (selectedMemberIds.length === members.length) {
      setSelectedMemberIds([]);
    } else {
      setSelectedMemberIds(members.map((m) => m.id));
    }
  };

  const totalPercentage = round2(
    selectedMemberIds.reduce((sum, id) => sum + (percentages[id] || 0), 0),
  );
  const remainingPercentage = round2(100 - totalPercentage);

  const handleDistributeEqualPercentages = () => {
    setPercentDrafts({});
    setPercentages((prev) => ({
      ...prev,
      ...buildEqualPercentages(selectedMemberIds),
    }));
  };

  const handleFillRemainingPercentage = () => {
    if (remainingPercentage <= 0 || selectedMemberIds.length === 0) return;
    setPercentDrafts({});
    const zeroIds = selectedMemberIds.filter(
      (id) => !(percentages[id] && percentages[id] > 0),
    );
    const targets = zeroIds.length > 0 ? zeroIds : selectedMemberIds;
    const totalBps = Math.round(remainingPercentage * 100);
    const base = Math.floor(totalBps / targets.length);
    const rem = totalBps - base * targets.length;
    setPercentages((prev) => {
      const next = { ...prev };
      targets.forEach((id, idx) => {
        const add = (base + (idx < rem ? 1 : 0)) / 100;
        next[id] = round2((next[id] || 0) + add);
      });
      return next;
    });
  };

  const handleClearPercentages = () => {
    setPercentDrafts({});
    setPercentages((prev) => {
      const next = { ...prev };
      for (const id of selectedMemberIds) {
        next[id] = 0;
      }
      return next;
    });
  };

  const handleChangePercentDraft = (memberId: string, value: string | null) => {
    setPercentDrafts((prev) => {
      if (value === null) {
        return Object.fromEntries(
          Object.entries(prev).filter(([key]) => key !== memberId),
        );
      }
      return { ...prev, [memberId]: value };
    });
  };

  const handleChangePercent = (memberId: string, value: number) => {
    setPercentages((prev) => ({ ...prev, [memberId]: value }));
  };

  const handleChangeWeight = (memberId: string, value: number) => {
    setWeights((prev) => ({ ...prev, [memberId]: value }));
  };

  const handleChangeCustomAmount = (memberId: string, value: number) => {
    setCustomAmounts((prev) => ({ ...prev, [memberId]: value }));
  };

  const totalWeight = selectedMemberIds.reduce(
    (sum, id) => sum + (weights[id] ?? 1),
    0,
  );

  const totalAllocatedAmount =
    splitMethod === 'percentage'
      ? Math.round((numTotal * totalPercentage) / 100)
      : splitMethod === 'equal' || splitMethod === 'weight'
        ? numTotal
        : selectedMemberIds.reduce(
            (sum, id) => sum + (customAmounts[id] || 0),
            0,
          );

  const isComplete =
    numTotal > 0 &&
    selectedMemberIds.length > 0 &&
    (splitMethod === 'percentage'
      ? Math.abs(totalPercentage - 100) < 0.01
      : splitMethod === 'amount'
        ? totalAllocatedAmount === numTotal
        : splitMethod === 'weight'
          ? totalWeight > 0
          : true);

  const validateBasicStep = (): boolean => {
    if (!title.trim()) {
      toast.error('عنوان هزینه را وارد کنید.');
      return false;
    }
    if (title.trim().length > MAX_EXPENSE_TITLE_LENGTH) {
      toast.error(
        `عنوان هزینه حداکثر می‌تواند ${toPersianDigits(MAX_EXPENSE_TITLE_LENGTH)} کاراکتر باشد.`,
      );
      return false;
    }
    if (numTotal <= 0) {
      toast.error('مبلغ معتبری برای هزینه وارد کنید.');
      return false;
    }
    if (!date) {
      toast.error('لطفاً تاریخ هزینه را انتخاب کنید.');
      return false;
    }
    return true;
  };

  const validateSplitStep = (): boolean => {
    if (selectedMemberIds.length === 0) {
      toast.error('حداقل یک نفر باید مشمول هزینه باشد.');
      return false;
    }
    if (!isComplete) {
      toast.error('تقسیم هزینه هنوز کامل یا متوازن نیست.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    if (!isDesktop && mobileStep < 3) {
      handleNextMobileStep();
      return;
    }
    setHasAttemptedSubmit(true);
    if (!validateBasicStep() || !validateSplitStep()) {
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    const newlyUploadedIds: number[] = [];
    try {
      const attachmentIds: number[] = existingAttachments.map((a) => a.id);
      for (const item of files) {
        if (attachmentIds.length >= MAX_EXPENSE_ATTACHMENTS) break;
        const uploaded = onUploadAttachment
          ? await onUploadAttachment(item.file)
          : await uploadDongAttachment({
              file: item.file,
              type: 'EXPENSE_RECEIPT',
              groupId,
            });
        if (!onUploadAttachment) {
          newlyUploadedIds.push(uploaded.id);
        }
        attachmentIds.push(uploaded.id);
      }

      const shares = buildExpenseSharesPayload({
        selectedMemberIds,
        splitMethod,
        percentages,
        weights,
        customAmounts,
      });

      const payload: CreateExpensePayload = {
        title: title.trim(),
        description: description.trim() || null,
        total_amount_toman: numTotal,
        split_type: mapSplitMethodToApi(splitMethod),
        occurred_at: date ? toSafeApiTimestamp(date) : undefined,
        shares,
        attachment_ids:
          attachmentIds.length > 0 ? attachmentIds : isEditMode ? [] : null,
      };

      if (initialExpense && onUpdateExpense) {
        await onUpdateExpense(Number(initialExpense.id), payload);
        toast.success('هزینه با موفقیت ویرایش شد', {
          description: `${title.trim()} با مقادیر جدید ذخیره گردید.`,
        });
      } else {
        await onCreateExpense(payload);
        toast.success('هزینه‌ی جدید با موفقیت ثبت شد', {
          description: `${title.trim()} بین ${toPersianDigits(selectedMemberIds.length)} نفر تقسیم گردید.`,
        });
      }
      onSubmitSuccess();
    } catch (err) {
      if (newlyUploadedIds.length > 0) {
        void Promise.allSettled(
          newlyUploadedIds.map((id) => deleteAttachment(id)),
        );
      }
      toast.error(
        getApiErrorMessage(err, {
          fallback: isEditMode
            ? 'ویرایش هزینه انجام نشد.'
            : 'ثبت هزینه انجام نشد.',
        }),
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleAddFiles = (fileList: FileList | null) => {
    const incoming = Array.from(fileList ?? []);
    if (incoming.length === 0) return;

    const remainingSlots = Math.max(
      0,
      MAX_EXPENSE_ATTACHMENTS - existingAttachments.length - files.length,
    );
    if (remainingSlots === 0) {
      toast.error(
        `حداکثر ${toPersianDigits(MAX_EXPENSE_ATTACHMENTS)} فایل فاکتور قابل پیوست است.`,
      );
      return;
    }

    const accepted: PendingFile[] = [];
    for (const file of incoming) {
      if (accepted.length >= remainingSlots) break;
      const checked = validateAndNormalizeReceiptFile(file);
      if (!checked.ok) {
        toast.error(checked.error);
        continue;
      }
      accepted.push({
        file: checked.file,
        name: checked.file.name,
        size: formatReceiptFileSize(checked.file.size),
      });
    }

    if (incoming.length > remainingSlots) {
      toast.info(
        `تنها ${toPersianDigits(MAX_EXPENSE_ATTACHMENTS)} فایل برای هر هزینه مجاز است.`,
      );
    }

    if (accepted.length > 0) {
      setFiles((prev) => [...prev, ...accepted]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveExistingAttachment = (attachmentId: number) => {
    setExistingAttachments((prev) => prev.filter((a) => a.id !== attachmentId));
  };

  const handleNextMobileStep = () => {
    if (mobileStep === 1) {
      setHasAttemptedSubmit(true);
      if (!validateBasicStep()) return;
      setHasAttemptedSubmit(false);
      setMobileStep(2);
      return;
    }

    if (mobileStep === 2) {
      if (!validateSplitStep()) return;
      setMobileStep(3);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 sm:gap-6"
      >
        {/* Top Bar with Header & Mobile Step Back + Exit Button */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {mobileStep > 1 && (
              <button
                type="button"
                onClick={() => setMobileStep((s) => (s === 3 ? 2 : 1))}
                aria-label="مرحله قبل"
                title="مرحله قبل"
                className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-secondary-20 bg-secondary-10/60 text-primary-80 shadow-2xs transition-colors hover:bg-secondary-10 focus-visible:outline-2 focus-visible:outline-ring sm:hidden"
              >
                <ArrowRight className="size-4.5" />
              </button>
            )}
            <div className="min-w-0">
              <h2 className="truncate text-heading-5 font-bold text-primary-80">
                {isEditMode ? 'ویرایش هزینه' : 'ثبت هزینه‌ی جدید'}
              </h2>
              <span className="mt-0.5 block truncate text-caption text-neutral-60">
                {isEditMode
                  ? 'عنوان، مبلغ، توضیحات یا نحوهٔ تقسیم این هزینه را اصلاح کنید'
                  : 'فاکتور، اعضای مشمول و روش تقسیم هزینه را مشخص کنید'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRequestBack}
            aria-label="بستن و بازگشت"
            title="بستن و بازگشت"
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-neutral-30 bg-white text-primary-80 shadow-xs transition-colors hover:border-danger-30 hover:bg-danger-10 hover:text-danger-50 focus-visible:outline-2 focus-visible:outline-ring sm:size-10"
          >
            <X className="size-5" />
          </button>
        </div>

        {isDesktop ? (
          <DesktopExpenseSections
            isEditMode={isEditMode}
            isSubmitting={isSubmitting}
            shouldReduceMotion={shouldReduceMotion}
            title={title}
            description={description}
            totalAmount={totalAmount}
            numTotal={numTotal}
            date={date}
            titleError={titleError}
            amountError={amountError}
            members={members}
            payerId={payerId}
            selectedMemberIds={selectedMemberIds}
            selectedMemberSet={selectedMemberSet}
            splitMethod={splitMethod}
            percentages={percentages}
            percentDrafts={percentDrafts}
            weights={weights}
            customAmounts={customAmounts}
            totalPercentage={totalPercentage}
            remainingPercentage={remainingPercentage}
            totalWeight={totalWeight}
            totalAllocatedAmount={totalAllocatedAmount}
            isComplete={isComplete}
            existingAttachments={existingAttachments}
            files={files}
            onTitleChange={setTitle}
            onDescriptionChange={setDescription}
            onTotalAmountChange={setTotalAmount}
            onDateChange={setDate}
            onToggleMember={toggleMember}
            onToggleAll={toggleAll}
            onSplitMethodChange={handleSplitMethodChange}
            onFillRemainingPercentage={handleFillRemainingPercentage}
            onDistributeEqualPercentages={handleDistributeEqualPercentages}
            onClearPercentages={handleClearPercentages}
            onChangePercentDraft={handleChangePercentDraft}
            onChangePercent={handleChangePercent}
            onChangeWeight={handleChangeWeight}
            onChangeCustomAmount={handleChangeCustomAmount}
            onAddFiles={handleAddFiles}
            onRemoveFile={handleRemoveFile}
            onRemoveExistingAttachment={handleRemoveExistingAttachment}
            onRequestBack={handleRequestBack}
          />
        ) : (
          <MobileExpenseWizard
            mobileStep={mobileStep}
            isEditMode={isEditMode}
            isSubmitting={isSubmitting}
            title={title}
            description={description}
            totalAmount={totalAmount}
            numTotal={numTotal}
            date={date}
            titleError={titleError}
            amountError={amountError}
            members={members}
            payerId={payerId}
            selectedMemberIds={selectedMemberIds}
            selectedMemberSet={selectedMemberSet}
            splitMethod={splitMethod}
            percentages={percentages}
            percentDrafts={percentDrafts}
            weights={weights}
            customAmounts={customAmounts}
            totalPercentage={totalPercentage}
            remainingPercentage={remainingPercentage}
            totalWeight={totalWeight}
            totalAllocatedAmount={totalAllocatedAmount}
            isComplete={isComplete}
            existingAttachments={existingAttachments}
            files={files}
            onStepChange={setMobileStep}
            onTitleChange={setTitle}
            onDescriptionChange={setDescription}
            onTotalAmountChange={setTotalAmount}
            onDateChange={setDate}
            onToggleMember={toggleMember}
            onToggleAll={toggleAll}
            onSplitMethodChange={handleSplitMethodChange}
            onFillRemainingPercentage={handleFillRemainingPercentage}
            onDistributeEqualPercentages={handleDistributeEqualPercentages}
            onClearPercentages={handleClearPercentages}
            onChangePercentDraft={handleChangePercentDraft}
            onChangePercent={handleChangePercent}
            onChangeWeight={handleChangeWeight}
            onChangeCustomAmount={handleChangeCustomAmount}
            onAddFiles={handleAddFiles}
            onRemoveFile={handleRemoveFile}
            onRemoveExistingAttachment={handleRemoveExistingAttachment}
            onNextStep={handleNextMobileStep}
          />
        )}
      </form>

      <ConfirmDialog
        open={confirmDiscardOpen}
        onOpenChange={setConfirmDiscardOpen}
        title="انصراف از ثبت هزینه؟"
        description="تغییرات واردشده ذخیره نشده‌اند. در صورت خروج، اطلاعات پاک می‌شوند."
        confirmLabel="خروج و پاک‌کردن"
        tone="danger"
        onConfirm={() => {
          setConfirmDiscardOpen(false);
          onBack();
        }}
      />
    </MotionConfig>
  );
};

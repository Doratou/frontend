import React, { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  UploadCloud,
  Trash2,
  Check,
  Tag,
  Users,
  Percent,
  Minus,
  Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/custom/loading-button';
import { PersianDatePicker } from '@/components/custom/persian-picker';
import { TextField } from '@/components/custom/text-field';
import { TextareaField } from '@/components/custom/textarea-field';
import { UserAvatar } from '@/components/custom/user-avatar';
import { toast } from '@/components/custom/toast';
import { uploadAttachment } from '@/lib/api/attachments';
import { getApiErrorMessage } from '@/lib/api/error';
import { serializePicker } from '@/lib/persian-date';
import {
  formatNumber,
  toEnglishDigits,
  toPersianDigits,
} from '@/utils/format';
import {
  MAX_EXPENSE_ATTACHMENTS,
  MAX_RECEIPT_FILE_BYTES,
  type CreateExpensePayload,
  type UpdateExpensePayload,
} from '../api/dong-api';
import { mapSplitMethodToApi } from '../mappers';
import type { DongMember, Expense, SplitMethod } from '../types';
import { DongSegmentedSwitch } from './DongSegmentedSwitch';
import { PayerSelectionGrid } from './PayerSelectionGrid';

const SPLIT_METHOD_OPTIONS: { id: SplitMethod; label: string }[] = [
  { id: 'equal', label: 'مساوی' },
  { id: 'percentage', label: 'درصدی' },
  { id: 'amount', label: 'مبلغ' },
  { id: 'weight', label: 'وزنی' },
];

interface DongRegisterExpenseViewProps {
  groupId: string;
  members: DongMember[];
  initialExpense?: Expense | null;
  onBack: () => void;
  onCreateExpense: (payload: CreateExpensePayload) => Promise<unknown>;
  onUpdateExpense?: (
    expenseId: number,
    payload: UpdateExpensePayload,
  ) => Promise<unknown>;
  onSubmitSuccess: () => void;
}

interface PendingFile {
  file: File;
  name: string;
  size: string;
}

export const DongRegisterExpenseView: React.FC<DongRegisterExpenseViewProps> = ({
  groupId,
  members,
  initialExpense,
  onBack,
  onCreateExpense,
  onUpdateExpense,
  onSubmitSuccess,
}) => {
  const isEditMode = Boolean(initialExpense);
  const [title, setTitle] = useState(initialExpense?.title ?? '');
  const [description, setDescription] = useState(
    initialExpense?.description ?? '',
  );
  const [totalAmount, setTotalAmount] = useState(
    initialExpense ? String(initialExpense.amount) : '',
  );
  const [date, setDate] = useState<string | null>(() => {
    if (initialExpense?.occurredAt) {
      return initialExpense.occurredAt.slice(0, 10);
    }
    return serializePicker('date', new Date(), { hour: 0, minute: 0 });
  });
  const currentMember = members.find((m) => m.isCurrentUser) ?? members[0];
  const [payerId, setPayerId] = useState(
    initialExpense?.payerId ?? currentMember?.id ?? '',
  );
  const [files, setFiles] = useState<PendingFile[]>([]);

  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(() =>
    initialExpense
      ? initialExpense.participants.map((p) => p.memberId)
      : members.map((m) => m.id),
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
  const [mobileStep, setMobileStep] = useState<1 | 2 | 3>(1);

  const numTotal = Number(totalAmount) || 0;

  const round2 = (n: number) => Math.round(n * 100) / 100;

  const buildEqualPercentages = (ids: string[]): Record<string, number> => {
    if (ids.length === 0) return {};
    const base = Math.floor(10000 / ids.length);
    const remainder = 10000 - base * ids.length;
    const next: Record<string, number> = {};
    ids.forEach((id, index) => {
      next[id] = (base + (index < remainder ? 1 : 0)) / 100;
    });
    return next;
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

  const renderSplitControl = (memberId: string) => {
    const memberPercent = percentages[memberId] || 0;
    const memberWeight = weights[memberId] ?? 1;

    if (splitMethod === 'percentage') {
      return (
        <div className="relative flex h-8 w-[78px] shrink-0 items-center">
          <input
            type="text"
            inputMode="decimal"
            value={percentDrafts[memberId] ?? String(memberPercent)}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              const raw = toEnglishDigits(e.target.value).replace(
                /[^0-9.]/g,
                '',
              );
              const firstDot = raw.indexOf('.');
              const normalized =
                firstDot >= 0
                  ? `${raw.slice(0, firstDot + 1)}${raw
                      .slice(firstDot + 1)
                      .replace(/\./g, '')
                      .slice(0, 2)}`
                  : raw;
              setPercentDrafts((prev) => ({ ...prev, [memberId]: normalized }));
              const num =
                normalized === '' || normalized === '.'
                  ? 0
                  : Math.min(100, Number(normalized) || 0);
              setPercentages((prev) => ({
                ...prev,
                [memberId]: round2(num),
              }));
            }}
            onBlur={() => {
              setPercentDrafts((prev) =>
                Object.fromEntries(
                  Object.entries(prev).filter(([key]) => key !== memberId),
                ),
              );
            }}
            className="h-full w-full rounded-lg border border-neutral-30 bg-white py-1 pr-2 pl-6 text-center text-xs font-bold text-primary-80 outline-none focus:border-secondary-60 tabular-nums"
          />
          <span className="pointer-events-none absolute left-2 text-[11px] font-bold text-neutral-40">
            ٪
          </span>
        </div>
      );
    }

    if (splitMethod === 'weight') {
      return (
        <div className="inline-grid h-8 w-[96px] shrink-0 grid-cols-[28px_1fr_28px] items-center overflow-hidden rounded-lg border border-neutral-30 bg-white">
          <button
            type="button"
            disabled={memberWeight <= 1}
            onClick={() =>
              setWeights((prev) => ({
                ...prev,
                [memberId]: Math.max(1, memberWeight - 1),
              }))
            }
            aria-label="کاهش وزن"
            className="flex h-full cursor-pointer items-center justify-center border-e border-neutral-20/80 text-neutral-70 transition-colors hover:bg-neutral-10 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Minus className="size-3.5" />
          </button>
          <input
            type="text"
            inputMode="numeric"
            value={String(memberWeight)}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              const val = Math.max(
                1,
                Number(toEnglishDigits(e.target.value).replace(/[^0-9]/g, '')) ||
                  1,
              );
              setWeights((prev) => ({ ...prev, [memberId]: val }));
            }}
            aria-label="وزن سهم"
            className="h-full w-full min-w-0 bg-transparent text-center text-xs font-bold text-primary-80 outline-none tabular-nums"
          />
          <button
            type="button"
            onClick={() =>
              setWeights((prev) => ({
                ...prev,
                [memberId]: memberWeight + 1,
              }))
            }
            aria-label="افزایش وزن"
            className="flex h-full cursor-pointer items-center justify-center border-s border-neutral-20/80 text-secondary-70 transition-colors hover:bg-secondary-10/60"
          >
            <Plus className="size-3.5" />
          </button>
        </div>
      );
    }

    if (splitMethod === 'amount') {
      return (
        <input
          type="text"
          inputMode="numeric"
          value={formatNumber(customAmounts[memberId] || 0)}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const raw =
              Number(
                toEnglishDigits(e.target.value).replace(/[^0-9]/g, ''),
              ) || 0;
            setCustomAmounts((prev) => ({ ...prev, [memberId]: raw }));
          }}
          className="h-8 w-[92px] shrink-0 rounded-lg border border-neutral-30 bg-white px-2 py-1 text-center text-xs font-bold text-primary-80 outline-none focus:border-secondary-60 tabular-nums sm:w-[108px]"
        />
      );
    }

    return null;
  };

  const percentageHelperBar =
    splitMethod === 'percentage' && selectedMemberIds.length > 0 ? (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-secondary-20/70 bg-secondary-10/35 px-2.5 py-2 text-[11px]">
        <span
          className={`font-bold tabular-nums ${
            Math.abs(remainingPercentage) < 0.01
              ? 'text-success-60'
              : remainingPercentage < 0
                ? 'text-danger-50'
                : 'text-neutral-60'
          }`}
        >
          {Math.abs(remainingPercentage) < 0.01
            ? 'جمع درصدها دقیقاً ۱۰۰٪ است'
            : remainingPercentage > 0
              ? `${toPersianDigits(remainingPercentage)}٪ باقیمانده`
              : `${toPersianDigits(Math.abs(remainingPercentage))}٪ بیشتر از ۱۰۰٪`}
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {remainingPercentage > 0.01 && (
            <button
              type="button"
              onClick={handleFillRemainingPercentage}
              className="cursor-pointer rounded-md bg-secondary-70 px-2 py-1 font-bold text-white transition-colors hover:bg-secondary-80"
            >
              تکمیل باقیمانده
            </button>
          )}
          <button
            type="button"
            onClick={handleDistributeEqualPercentages}
            className="cursor-pointer rounded-md border border-secondary-30 bg-white px-2 py-1 font-bold text-secondary-80 transition-colors hover:bg-secondary-10"
          >
            توزیع مساوی
          </button>
          {totalPercentage > 0 && (
            <button
              type="button"
              onClick={handleClearPercentages}
              className="cursor-pointer rounded-md border border-neutral-20 bg-white px-2 py-1 font-medium text-neutral-60 transition-colors hover:bg-neutral-10"
            >
              صفر کردن
            </button>
          )}
        </div>
      </div>
    ) : null;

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('عنوان هزینه را وارد کنید.');
      return;
    }
    if (numTotal <= 0) {
      toast.error('مبلغ معتبری برای هزینه وارد کنید.');
      return;
    }
    if (selectedMemberIds.length === 0) {
      toast.error('حداقل یک نفر باید مشمول هزینه باشد.');
      return;
    }
    if (!isComplete) {
      toast.error('تقسیم هزینه هنوز کامل یا متوازن نیست.');
      return;
    }

    setIsSubmitting(true);
    try {
      const existingAttachmentIds = initialExpense?.attachmentIds ?? [];
      const attachmentIds: number[] = [...existingAttachmentIds];
      for (const item of files) {
        if (attachmentIds.length >= MAX_EXPENSE_ATTACHMENTS) break;
        const uploaded = await uploadAttachment({
          file: item.file,
          type: 'EXPENSE_RECEIPT',
          groupId,
        });
        attachmentIds.push(uploaded.id);
      }

      const shares = selectedMemberIds.map((id) => {
        const memberId = Number(id);
        if (splitMethod === 'equal') {
          return { member_id: memberId };
        }
        if (splitMethod === 'percentage') {
          return { member_id: memberId, value: percentages[id] || 0 };
        }
        if (splitMethod === 'weight') {
          return { member_id: memberId, value: weights[id] ?? 1 };
        }
        return { member_id: memberId, value: customAmounts[id] || 0 };
      });

      const payload: CreateExpensePayload = {
        title: title.trim(),
        description: description.trim() || null,
        total_amount_toman: numTotal,
        split_type: mapSplitMethodToApi(splitMethod),
        occurred_at: date ? `${date}T12:00:00Z` : undefined,
        shares,
        attachment_ids:
          attachmentIds.length > 0
            ? attachmentIds
            : isEditMode
              ? undefined
              : null,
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
      toast.error(
        getApiErrorMessage(err, {
          fallback: isEditMode
            ? 'ویرایش هزینه انجام نشد.'
            : 'ثبت هزینه انجام نشد.',
        }),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddFiles = (fileList: FileList | null) => {
    const incoming = Array.from(fileList ?? []);
    if (incoming.length === 0) return;

    const remainingSlots = Math.max(0, MAX_EXPENSE_ATTACHMENTS - files.length);
    if (remainingSlots === 0) {
      toast.error(
        `حداکثر ${toPersianDigits(MAX_EXPENSE_ATTACHMENTS)} فایل فاکتور قابل پیوست است.`,
      );
      return;
    }

    const accepted: PendingFile[] = [];
    for (const file of incoming) {
      if (file.size > MAX_RECEIPT_FILE_BYTES) {
        toast.error(`حجم فایل ${file.name} بیشتر از ۵ مگابایت است.`);
        continue;
      }
      if (accepted.length >= remainingSlots) break;
      accepted.push({
        file,
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} مگابایت`,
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

  const handleNextMobileStep = () => {
    if (mobileStep === 1) {
      if (!title.trim()) {
        toast.error('لطفاً عنوان هزینه را وارد کنید.');
        return;
      }
      if (numTotal <= 0) {
        toast.error('لطفاً مبلغ کل معتبری وارد کنید.');
        return;
      }
      setMobileStep(2);
      return;
    }

    if (mobileStep === 2) {
      if (selectedMemberIds.length === 0) {
        toast.error('لطفاً حداقل یک عضو را برای تقسیم هزینه انتخاب کنید.');
        return;
      }
      if (!isComplete) {
        toast.error('مقادیر تقسیم هزینه هنوز کامل نشده است.');
        return;
      }
      setMobileStep(3);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5 sm:gap-6">
        {/* Top Bar with Header & Mobile Step Back + Exit Button */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {mobileStep > 1 && (
              <button
                type="button"
                onClick={() => setMobileStep((s) => (s === 3 ? 2 : 1))}
                aria-label="مرحله قبل"
                title="مرحله قبل"
                className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-secondary-20 bg-secondary-10/60 text-primary-80 shadow-2xs transition-colors hover:bg-secondary-10 sm:hidden"
              >
                <ArrowRight className="size-4.5" />
              </button>
            )}
            <div className="min-w-0">
              <h2 className="truncate text-heading-5 font-bold text-primary-80">
                {isEditMode ? 'ویرایش هزینه' : 'ثبت هزینه‌ی جدید'}
              </h2>
              <span className="mt-0.5 block truncate text-caption text-neutral-50">
                {isEditMode
                  ? 'عنوان، مبلغ، توضیحات یا نحوهٔ تقسیم این هزینه را اصلاح کنید'
                  : 'فاکتور، اعضای مشمول و روش تقسیم هزینه را مشخص کنید'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onBack}
            aria-label="بازگشت"
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-neutral-30 bg-white text-primary-80 shadow-xs transition-colors hover:border-danger-30 hover:bg-danger-10 hover:text-danger-50"
          >
            <ArrowLeft className="size-5" />
          </button>
        </div>

        {/* ==================== MOBILE 3-STEP WIZARD (< sm) ==================== */}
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
                    if (isDone) setMobileStep(item.step);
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
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثلاً اجاره‌ی ویلا"
                />

                <TextField
                  label="مبلغ کل (تومان)"
                  required
                  fieldSize="lg"
                  inputMode="numeric"
                  value={totalAmount ? formatNumber(numTotal) : ''}
                  placeholder="مثلاً ۱۲,۰۰۰,۰۰۰"
                  onChange={(e) => {
                    const raw = toEnglishDigits(e.target.value).replace(
                      /[^0-9]/g,
                      '',
                    );
                    setTotalAmount(raw);
                  }}
                  className="font-bold text-primary-80 tabular-nums"
                />

                <PersianDatePicker
                  label="تاریخ هزینه"
                  required
                  fieldSize="lg"
                  value={date}
                  onValueChange={setDate}
                  placeholder="انتخاب تاریخ"
                />

                <TextareaField
                  label="توضیحات (اختیاری)"
                  fieldSize="lg"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="توضیحات تکمیلی..."
                />

                <PayerSelectionGrid
                  members={members}
                  selectedPayerId={payerId}
                  onSelectPayer={setPayerId}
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
                {/* Included Members */}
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
                      onClick={toggleAll}
                      className="min-h-[36px] cursor-pointer px-2 text-xs font-bold text-secondary-70"
                    >
                      {selectedMemberIds.length === members.length
                        ? 'لغو همه'
                        : 'انتخاب همه'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {members.map((member) => {
                      const isChecked = selectedMemberIds.includes(member.id);
                      return (
                        <button
                          key={member.id}
                          type="button"
                          onClick={() => toggleMember(member.id)}
                          className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-start transition-colors ${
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

                {/* Split Method + Distribution */}
                <div className="flex flex-col gap-3 rounded-2xl border border-secondary-20/70 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-primary-80">
                      نحوه تقسیم
                    </h3>
                    <span className="text-xs font-bold text-secondary-70 tabular-nums">
                      {formatNumber(numTotal)} تومان
                    </span>
                  </div>

                  <DongSegmentedSwitch
                    options={SPLIT_METHOD_OPTIONS}
                    value={splitMethod}
                    onChange={handleSplitMethodChange}
                    equalGrid
                    ariaLabel="روش تقسیم هزینه"
                  />

                  {percentageHelperBar}

                  <div className="flex flex-col gap-2">
                    {members
                      .filter((m) => selectedMemberIds.includes(m.id))
                      .map((member) => {
                        const memberPercent = percentages[member.id] || 0;
                        const memberWeight = weights[member.id] ?? 1;
                        const calculatedAmount =
                          splitMethod === 'percentage'
                            ? Math.round((numTotal * memberPercent) / 100)
                            : splitMethod === 'equal'
                              ? Math.round(
                                  numTotal / (selectedMemberIds.length || 1),
                                )
                              : splitMethod === 'weight'
                                ? totalWeight > 0
                                  ? Math.round(
                                      (numTotal * memberWeight) / totalWeight,
                                    )
                                  : 0
                                : customAmounts[member.id] || 0;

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

                            {renderSplitControl(member.id)}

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
                    <span>
                      {isComplete ? 'تقسیم کامل' : 'در انتظار تکمیل'}
                    </span>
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
                {/* Final Review Summary */}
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

                {/* Attachments Dropzone */}
                <div className="flex flex-col gap-3 rounded-2xl border border-secondary-20/70 bg-white p-4">
                  <h3 className="text-sm font-bold text-primary-80">
                    فاکتور یا فیش (اختیاری، تا ۵ فایل)
                  </h3>
                  <label className="flex min-h-[112px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-secondary-40/60 bg-secondary-10/20 p-4 text-center">
                    <UploadCloud className="mb-1.5 size-6 text-secondary-70" />
                    <span className="text-xs font-bold text-primary-80">
                      انتخاب فایل فاکتور
                    </span>
                    <span className="mt-0.5 text-[11px] text-neutral-50">
                      حداکثر ۵ مگابایت • JPG, PNG یا PDF
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        handleAddFiles(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>

                  {files.length > 0 && (
                    <div className="flex flex-col gap-2">
                      {files.map((file, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-2 rounded-xl border border-neutral-20 bg-neutral-10/40 p-2.5"
                        >
                          <span
                            dir="ltr"
                            className="max-w-[200px] truncate text-xs font-medium text-primary-80"
                          >
                            {file.name}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setFiles(files.filter((_, i) => i !== idx))
                            }
                            aria-label="حذف فایل"
                            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-danger-30 text-danger-50"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Persistent Mobile Bottom Single Primary CTA (Thumb-Zone Pattern) */}
          <div className="sticky bottom-0 z-20 -mx-2.5 border-t border-neutral-20/80 bg-white/95 px-2.5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
            {mobileStep < 3 ? (
              <Button
                type="button"
                tone="secondary"
                size="lg"
                radius="lg"
                onClick={handleNextMobileStep}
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

        {/* ==================== DESKTOP FORM LAYOUT (>= sm) ==================== */}
        {/* Top Grid: Expense Info (Right in RTL) + Invoice Upload (Left in RTL) */}
        <div className="hidden grid-cols-1 gap-5 sm:grid lg:grid-cols-12">
          {/* Right Column in RTL: Expense Info */}
          <div className="order-1 flex flex-col gap-4 rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs lg:col-span-7">
            <div className="flex items-center gap-2">
              <div className="flex size-6 items-center justify-center rounded-md bg-secondary-10 text-secondary-70">
                <Tag className="size-4" />
              </div>
              <h3 className="text-caption font-bold text-primary-80">
                اطلاعات هزینه
              </h3>
            </div>

            {/* Title */}
            <TextField
              label="عنوان هزینه"
              required
              fieldSize="lg"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً اجاره‌ی ویلا"
            />

            {/* Description */}
            <TextareaField
              label="توضیحات (اختیاری)"
              fieldSize="lg"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="توضیحات تکمیلی..."
            />

            {/* Amount (Right in RTL) & Date (Left in RTL) */}
            <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
              <TextField
                label="مبلغ کل (تومان)"
                required
                fieldSize="lg"
                inputMode="numeric"
                value={totalAmount ? formatNumber(numTotal) : ''}
                placeholder="مثلاً ۱۲,۰۰۰,۰۰۰"
                onChange={(e) => {
                  const raw = toEnglishDigits(e.target.value).replace(
                    /[^0-9]/g,
                    '',
                  );
                  setTotalAmount(raw);
                }}
                className="font-bold text-primary-80 tabular-nums"
              />

              <PersianDatePicker
                label="تاریخ هزینه"
                required
                fieldSize="lg"
                value={date}
                onValueChange={setDate}
                placeholder="انتخاب تاریخ"
              />
            </div>

            {/* Payer Selection Cards with Money Outflow Animation */}
            <PayerSelectionGrid
              members={members}
              selectedPayerId={payerId}
              onSelectPayer={setPayerId}
            />
          </div>

          {/* Left Column in RTL: Invoice Upload */}
          <div className="order-2 flex flex-col justify-between rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs lg:col-span-5">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <div className="flex size-6 items-center justify-center rounded-md bg-secondary-10 text-secondary-70">
                  <Check className="size-4" />
                </div>
                <h3 className="text-caption font-bold text-primary-80">
                  فاکتور یا فیش (اختیاری، تا ۵ فایل)
                </h3>
              </div>

              {/* Dropzone */}
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-secondary-40/60 bg-secondary-10/20 p-5 text-center transition-colors hover:bg-secondary-10/40">
                <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-secondary-10 text-secondary-70">
                  <UploadCloud className="size-5" />
                </div>
                <span className="mb-1 text-caption font-medium text-neutral-70">
                  فاکتور را اینجا رها کنید
                </span>
                <span className="mb-3 text-[11px] text-neutral-40">
                  حداکثر ۵ مگابایت • JPG, PNG یا PDF
                </span>
                <span className="rounded-xl border border-secondary-40 bg-white px-4 py-1.5 text-caption font-bold text-secondary-70 shadow-xs">
                  انتخاب فایل
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    handleAddFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>

              {/* Attached files list (Icon + Name on Right in RTL, Delete on Left) */}
              <div className="mt-1 flex flex-col gap-2">
                {files.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 rounded-xl border border-neutral-20 bg-neutral-10/40 p-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-10 text-primary-70">
                        <Tag className="size-3.5" />
                      </div>
                      <div className="min-w-0 text-start">
                        <span
                          dir="ltr"
                          className="block max-w-[175px] truncate text-caption font-medium text-neutral-80"
                        >
                          {file.name}
                        </span>
                        <span className="block text-[10px] text-neutral-40 tabular-nums">
                          {toPersianDigits(file.size)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setFiles(files.filter((_, i) => i !== idx))}
                      aria-label="حذف فایل"
                      className="flex size-7.5 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-danger-30 text-danger-50 transition-colors hover:bg-danger-10"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Grid: Split Method (Right in RTL) + Included Members (Left in RTL) */}
        <div className="hidden grid-cols-1 gap-5 sm:grid lg:grid-cols-12">
          {/* Right Column in RTL: Split Methods */}
          <div className="order-1 flex flex-col gap-4 rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs lg:col-span-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex size-6 items-center justify-center rounded-md bg-secondary-10 text-secondary-70">
                  <Percent className="size-4" />
                </div>
                <h3 className="text-caption font-bold text-primary-80">
                  روش تقسیم هزینه
                </h3>
              </div>
              <span className="text-caption font-bold text-secondary-70 tabular-nums">
                {formatNumber(numTotal)} تومان
              </span>
            </div>

            {/* 4 Methods Tabs */}
            <DongSegmentedSwitch
              options={SPLIT_METHOD_OPTIONS}
              value={splitMethod}
              onChange={handleSplitMethodChange}
              equalGrid
              ariaLabel="روش تقسیم هزینه"
            />

            <p className="text-[11px] text-neutral-50">
              {splitMethod === 'percentage' &&
                'سهم هر نفر را به درصد وارد کنید؛ مجموع باید ۱۰۰٪ باشد.'}
              {splitMethod === 'equal' &&
                'مبلغ کل به صورت برابر و مساوی بین اعضای مشمول تقسیم می‌شود.'}
              {splitMethod === 'amount' &&
                'مبلغ دقیق سهم هر نفر را مشخص کنید؛ مجموع باید برابر مبلغ کل باشد.'}
              {splitMethod === 'weight' &&
                'ضریب یا سهم هر نفر (مثلاً ۱ دنگ، ۲ دنگ) را مشخص نمایید.'}
            </p>

            {percentageHelperBar}

            {/* Members Split Inputs (RTL: Avatar + Name on Right, Fixed-Track Control in Center, Fixed-Track Amount on Left) */}
            <div className="flex max-h-72 flex-col overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <AnimatePresence initial={false}>
                {members
                  .filter((m) => selectedMemberIds.includes(m.id))
                  .map((member) => {
                    const memberPercent = percentages[member.id] || 0;
                    const memberWeight = weights[member.id] ?? 1;
                    const calculatedAmount =
                      splitMethod === 'percentage'
                        ? Math.round((numTotal * memberPercent) / 100)
                        : splitMethod === 'equal'
                          ? Math.round(
                              numTotal / (selectedMemberIds.length || 1),
                            )
                          : splitMethod === 'weight'
                            ? totalWeight > 0
                              ? Math.round(
                                  (numTotal * memberWeight) / totalWeight,
                                )
                              : 0
                            : customAmounts[member.id] || 0;

                    return (
                      <motion.div
                        key={member.id}
                        layout
                        initial={{ opacity: 0, height: 0, scale: 0.96, y: -6 }}
                        animate={{
                          opacity: 1,
                          height: 'auto',
                          scale: 1,
                          y: 0,
                          filter: 'blur(0px)',
                        }}
                        exit={{
                          opacity: 0,
                          height: 0,
                          scale: 0.94,
                          y: -4,
                          filter: 'blur(4px)',
                        }}
                        transition={{
                          opacity: { duration: 0.22 },
                          height: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
                          scale: { duration: 0.22 },
                          filter: { duration: 0.2 },
                        }}
                        className="shrink-0 overflow-hidden"
                      >
                        <div className="pb-2">
                          <div
                            className={`rounded-xl border border-neutral-20/80 bg-neutral-10/30 p-2.5 ${
                              splitMethod === 'equal'
                                ? 'flex items-center justify-between gap-2'
                                : 'grid grid-cols-[minmax(0,1fr)_auto_7.25rem] items-center gap-3'
                            }`}
                          >
                            {/* Member Avatar + Name (RTL Start / Right) */}
                            <div className="flex min-w-0 items-center gap-2">
                              <UserAvatar
                                name={member.name}
                                avatarUrl={member.avatarUrl}
                                size="xs"
                              />
                              <span className="truncate text-caption font-semibold text-primary-80">
                                {member.name}
                              </span>
                            </div>

                            {/* Fixed Middle Control */}
                            {renderSplitControl(member.id)}

                            {/* Calculated Amount (RTL End / Left, fixed-width track) */}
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

            {/* Validation Status */}
            <div
              className={`flex items-center justify-between rounded-xl border px-3 py-2 ${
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

          {/* Left Column in RTL: Included Members with Custom Animated Selection */}
          <div className="order-2 flex flex-col justify-between rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-neutral-20/80 pb-3">
                <div className="flex items-center gap-2">
                  <div className="flex size-6 items-center justify-center rounded-md bg-secondary-10 text-secondary-70">
                    <Users className="size-4" />
                  </div>
                  <h3 className="text-caption font-bold text-primary-80">
                    اعضای مشمول
                  </h3>
                </div>

                {/* Custom Select-All Toggle */}
                <button
                  type="button"
                  onClick={toggleAll}
                  aria-pressed={
                    members.length > 0 &&
                    selectedMemberIds.length === members.length
                  }
                  className="flex cursor-pointer items-center gap-2 text-caption font-medium text-neutral-70 transition-colors hover:text-primary-80"
                >
                  <span>انتخاب همه</span>
                  <motion.span
                    animate={{
                      scale:
                        members.length > 0 &&
                        selectedMemberIds.length === members.length
                          ? [1, 1.15, 1]
                          : 1,
                    }}
                    transition={{ duration: 0.22 }}
                    className={`flex size-5 items-center justify-center rounded-md border transition-colors ${
                      members.length > 0 &&
                      selectedMemberIds.length === members.length
                        ? 'border-secondary-70 bg-secondary-70 text-white shadow-2xs'
                        : 'border-secondary-40/80 bg-white'
                    }`}
                  >
                    {members.length > 0 &&
                      selectedMemberIds.length === members.length && (
                        <Check className="size-3.5 stroke-[3]" />
                      )}
                  </motion.span>
                </button>
              </div>

              {/* Custom Animated Member Selection Cards */}
              <div className="mt-3 flex max-h-72 flex-col gap-2 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {members.map((member) => {
                  const isChecked = selectedMemberIds.includes(member.id);
                  return (
                    <motion.button
                      key={member.id}
                      type="button"
                      role="checkbox"
                      aria-checked={isChecked}
                      onClick={() => toggleMember(member.id)}
                      whileTap={{ scale: 0.98 }}
                      animate={{
                        scale: isChecked ? [1, 1.015, 1] : 1,
                      }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className={`relative flex w-full shrink-0 cursor-pointer items-center justify-between overflow-hidden rounded-xl border px-3 py-2.5 text-start transition-colors duration-200 ${
                        isChecked
                          ? 'border-secondary-60/70 bg-secondary-10/45 shadow-[0_2px_10px_rgba(1,133,118,0.08)]'
                          : 'border-neutral-20/90 bg-white hover:border-secondary-30 hover:bg-neutral-10/50'
                      }`}
                    >
                      {/* Subtle animated tint sweep on selection */}
                      <motion.span
                        aria-hidden="true"
                        initial={false}
                        animate={{
                          scaleX: isChecked ? 1 : 0,
                          opacity: isChecked ? 1 : 0,
                        }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformOrigin: 'right center' }}
                        className="pointer-events-none absolute inset-0 bg-gradient-to-l from-secondary-10/60 via-secondary-10/25 to-transparent"
                      />

                      {/* Avatar + Name (RTL Start / Right) */}
                      <div className="relative z-10 flex min-w-0 items-center gap-2.5">
                        <motion.div
                          animate={{
                            scale: isChecked ? 1 : 0.94,
                            opacity: isChecked ? 1 : 0.72,
                          }}
                          transition={{ duration: 0.18 }}
                        >
                          <UserAvatar
                            name={member.name}
                            avatarUrl={member.avatarUrl}
                            size="sm"
                          />
                        </motion.div>
                        <span
                          className={`truncate text-caption transition-colors ${
                            isChecked
                              ? 'font-bold text-primary-80'
                              : 'font-medium text-neutral-60'
                          }`}
                        >
                          {member.name}
                        </span>
                      </div>

                      {/* Animated Custom Checkbox with Path Draw (RTL End / Left) */}
                      <motion.span
                        aria-hidden="true"
                        animate={
                          isChecked
                            ? { scale: [0.8, 1.16, 1] }
                            : { scale: 1 }
                        }
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className={`relative z-10 flex size-5.5 shrink-0 items-center justify-center rounded-md border transition-colors duration-200 ${
                          isChecked
                            ? 'border-secondary-70 bg-secondary-70 text-white shadow-[0_2px_6px_rgba(1,133,118,0.28)]'
                            : 'border-secondary-40/80 bg-white'
                        }`}
                      >
                        <svg
                          viewBox="0 0 14 14"
                          fill="none"
                          className="size-3.5"
                        >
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
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                          />
                        </svg>
                      </motion.span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex justify-end border-t border-neutral-20/70 pt-3">
              <span className="rounded-full bg-secondary-10 px-3 py-1 text-[11px] font-bold text-secondary-70 tabular-nums">
                {toPersianDigits(selectedMemberIds.length)} نفر انتخاب شده
              </span>
            </div>
          </div>
        </div>

        {/* Footer Summary & Submit */}
        <div className="hidden flex-col items-center justify-between gap-4 rounded-2xl border border-secondary-20/70 bg-white p-4 shadow-xs sm:flex sm:flex-row">
          <div className="text-right">
            <span className="block text-caption font-bold text-secondary-70">
              {isComplete ? 'تقسیم کامل شد' : 'در حال تقسیم هزینه...'}
            </span>
            <span className="block text-[11px] text-neutral-50">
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
              onClick={onBack}
              className="h-11 px-6 font-bold"
            >
              انصراف
            </Button>
          </div>
        </div>
      </form>
    </MotionConfig>
  );
};

import React, { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowLeft,
  UploadCloud,
  Trash2,
  Check,
  Tag,
  Users,
  Percent,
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
import type { CreateExpensePayload } from '../api/dong-api';
import { mapSplitMethodToApi } from '../mappers';
import type { DongMember, SplitMethod } from '../types';
import { DongSegmentedSwitch } from './DongSegmentedSwitch';
import { PayerSelectionGrid } from './PayerSelectionGrid';

const SPLIT_METHOD_OPTIONS: { id: SplitMethod; label: string }[] = [
  { id: 'equal', label: 'تقسیم مساوی' },
  { id: 'percentage', label: 'درصدی' },
  { id: 'amount', label: 'مبلغ (تومان)' },
  { id: 'weight', label: 'وزنی' },
];

interface DongRegisterExpenseViewProps {
  groupId: string;
  members: DongMember[];
  onBack: () => void;
  onCreateExpense: (payload: CreateExpensePayload) => Promise<unknown>;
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
  onBack,
  onCreateExpense,
  onSubmitSuccess,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [date, setDate] = useState<string | null>(() =>
    serializePicker('date', new Date(), { hour: 0, minute: 0 }),
  );
  const currentMember = members.find((m) => m.isCurrentUser) ?? members[0];
  const [payerId, setPayerId] = useState(currentMember?.id ?? '');
  const [files, setFiles] = useState<PendingFile[]>([]);

  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(() =>
    members.map((m) => m.id),
  );

  const [splitMethod, setSplitMethod] = useState<SplitMethod>('equal');
  const [percentages, setPercentages] = useState<Record<string, number>>({});
  const [customAmounts, setCustomAmounts] = useState<Record<string, number>>({});
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const numTotal = Number(totalAmount) || 0;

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

  const totalPercentage = selectedMemberIds.reduce(
    (sum, id) => sum + (percentages[id] || 0),
    0,
  );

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
      const attachmentIds: number[] = [];
      for (const item of files) {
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

      await onCreateExpense({
        title: title.trim(),
        description: description.trim() || null,
        total_amount_toman: numTotal,
        split_type: mapSplitMethodToApi(splitMethod),
        occurred_at: date ? `${date}T12:00:00Z` : undefined,
        shares,
        attachment_ids: attachmentIds.length > 0 ? attachmentIds : null,
      });

      toast.success('هزینه‌ی جدید با موفقیت ثبت شد', {
        description: `${title.trim()} بین ${toPersianDigits(selectedMemberIds.length)} نفر تقسیم گردید.`,
      });
      onSubmitSuccess();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'ثبت هزینه انجام نشد.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Top Bar with Header (RTL Start / Right) & Back Button (RTL End / Left) */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-heading-5 font-bold text-primary-80">
              ثبت هزینه‌ی جدید
            </h2>
            <span className="mt-0.5 block text-caption text-neutral-50">
              فاکتور، اعضای مشمول و روش تقسیم هزینه را مشخص کنید
            </span>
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

        {/* Top Grid: Expense Info (Right in RTL) + Invoice Upload (Left in RTL) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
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
                  حداکثر ۱۰ مگابایت • JPG, PNG یا PDF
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
                    const newFiles: PendingFile[] = Array.from(
                      e.target.files ?? [],
                    )
                      .slice(0, Math.max(0, 5 - files.length))
                      .map((f) => ({
                        file: f,
                        name: f.name,
                        size: `${(f.size / (1024 * 1024)).toFixed(1)} مگابایت`,
                      }));
                    setFiles((prev) => [...prev, ...newFiles]);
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
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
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
              onChange={setSplitMethod}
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

            {/* Members Split Inputs (RTL: Avatar + Name on Right, Input in Center, Amount on Left) */}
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
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-20/80 bg-neutral-10/30 p-2.5">
                        {/* Member Avatar + Name (RTL Start / Right) */}
                        <div className="flex min-w-[130px] items-center gap-2">
                          <UserAvatar
                            name={member.name}
                            avatarUrl={member.avatarUrl}
                            size="xs"
                          />
                          <span className="truncate text-caption font-semibold text-primary-80">
                            {member.name}
                          </span>
                        </div>

                        {/* Middle Input (for non-equal split modes) */}
                        {splitMethod === 'percentage' && (
                          <div className="relative flex items-center">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="0.01"
                              value={memberPercent}
                              onChange={(e) => {
                                const val = Number(e.target.value) || 0;
                                setPercentages((prev) => ({
                                  ...prev,
                                  [member.id]: val,
                                }));
                              }}
                              className="w-20 rounded-lg border border-neutral-30 bg-white py-1 pr-2 pl-6 text-center text-caption font-bold text-primary-80 outline-none focus:border-secondary-60 tabular-nums"
                            />
                            <span className="absolute left-2 text-[11px] text-neutral-40">
                              ٪
                            </span>
                          </div>
                        )}

                        {splitMethod === 'weight' && (
                          <input
                            type="number"
                            min="1"
                            value={memberWeight}
                            onChange={(e) => {
                              const val = Math.max(
                                1,
                                Number(e.target.value) || 1,
                              );
                              setWeights((prev) => ({
                                ...prev,
                                [member.id]: val,
                              }));
                            }}
                            className="w-20 rounded-lg border border-neutral-30 bg-white px-2 py-1 text-center text-caption font-bold text-primary-80 outline-none focus:border-secondary-60 tabular-nums"
                          />
                        )}

                        {splitMethod === 'amount' && (
                          <input
                            type="text"
                            inputMode="numeric"
                            value={formatNumber(customAmounts[member.id] || 0)}
                            onChange={(e) => {
                              const raw =
                                Number(
                                  toEnglishDigits(e.target.value).replace(
                                    /[^0-9]/g,
                                    '',
                                  ),
                                ) || 0;
                              setCustomAmounts((prev) => ({
                                ...prev,
                                [member.id]: raw,
                              }));
                            }}
                            className="w-28 rounded-lg border border-neutral-30 bg-white px-2 py-1 text-center text-caption font-bold text-primary-80 outline-none focus:border-secondary-60 tabular-nums"
                          />
                        )}

                        {/* Calculated Amount (RTL End / Left) */}
                        <span className="text-caption font-bold text-primary-80 tabular-nums">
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
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-secondary-20/70 bg-white p-4 shadow-xs sm:flex-row">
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
              ثبت هزینه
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

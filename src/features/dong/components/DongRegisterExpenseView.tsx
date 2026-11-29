import React, { useState } from 'react';
import {
  ArrowRight,
  UploadCloud,
  Trash2,
  Calendar,
  Check,
  Tag,
  Users,
  Percent,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/custom/loading-button';
import { toast } from '@/components/custom/toast';
import { uploadAttachment } from '@/lib/api/attachments';
import { getApiErrorMessage } from '@/lib/api/error';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { CreateExpensePayload } from '../api/dong-api';
import { mapSplitMethodToApi } from '../mappers';
import type { DongMember, SplitMethod } from '../types';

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
  const [date] = useState('امروز');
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
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Top Bar with Back Button & Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex size-10 items-center justify-center rounded-xl border border-neutral-30 bg-white text-neutral-70 shadow-xs hover:bg-neutral-10 transition-colors cursor-pointer"
        >
          <ArrowRight className="size-5" />
        </button>
        <div>
          <h2 className="text-heading-5 font-bold text-primary-80">
            ثبت هزینه‌ی جدید
          </h2>
          <span className="text-caption text-neutral-50 block">
            فاکتور، اعضای مشمول و روش تقسیم هزینه را مشخص کنید
          </span>
        </div>
      </div>

      {/* Top Grid: Expense Info (Right) + Invoice Upload (Left) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Column: Invoice Upload */}
        <div className="order-2 rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs lg:order-1 lg:col-span-5 flex flex-col justify-between">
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
              <div className="flex size-10 items-center justify-center rounded-full bg-secondary-10 text-secondary-70 mb-2">
                <UploadCloud className="size-5" />
              </div>
              <span className="text-caption font-medium text-neutral-70 mb-1">
                فاکتور را اینجا رها کنید
              </span>
              <span className="text-[11px] text-neutral-40 mb-3">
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

            {/* Attached files list */}
            <div className="flex flex-col gap-2 mt-1">
              {files.map((file, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl border border-neutral-20 bg-neutral-10/30 p-2.5"
                >
                  <button
                    type="button"
                    onClick={() => setFiles(files.filter((_, i) => i !== idx))}
                    className="flex size-7 items-center justify-center rounded-lg border border-danger-30 text-danger-50 hover:bg-danger-10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                  </button>

                  <div className="flex items-center gap-2">
                    <div className="text-left">
                      <span className="text-caption font-medium text-neutral-80 block max-w-[170px] truncate">
                        {file.name}
                      </span>
                      <span className="text-[10px] text-neutral-40 block">
                        {toPersianDigits(file.size)}
                      </span>
                    </div>
                    <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                      <Tag className="size-3.5" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Expense Info */}
        <div className="order-1 rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs lg:order-2 lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <div className="flex size-6 items-center justify-center rounded-md bg-secondary-10 text-secondary-70">
              <Tag className="size-4" />
            </div>
            <h3 className="text-caption font-bold text-primary-80">
              اطلاعات هزینه
            </h3>
          </div>

          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label className="text-caption font-bold text-primary-80">
              عنوان هزینه *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً اجاره‌ی ویلا"
              className="w-full rounded-xl border border-neutral-30 bg-white px-3.5 py-2.5 text-button-sm text-neutral-80 outline-none focus:border-secondary-60"
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-caption font-medium text-neutral-70">
              توضیحات
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="توضیحات تکمیلی..."
              className="w-full rounded-xl border border-neutral-30 bg-white px-3.5 py-2 text-caption text-neutral-80 outline-none focus:border-secondary-60"
            />
          </div>

          {/* Date & Amount */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-caption font-bold text-primary-80">
                تاریخ هزینه *
              </label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  readOnly
                  value={toPersianDigits(date)}
                  className="w-full rounded-xl border border-neutral-30 bg-white px-3.5 py-2.5 pl-10 text-caption text-neutral-80"
                />
                <Calendar className="absolute left-3 size-4 text-secondary-60 pointer-events-none" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-caption font-bold text-primary-80">
                مبلغ کل (تومان) *
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={totalAmount ? formatNumber(numTotal) : ''}
                placeholder="مثلاً ۱۲,۰۰۰,۰۰۰"
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9]/g, '');
                  setTotalAmount(raw);
                }}
                className="w-full rounded-xl border border-neutral-30 bg-white px-3.5 py-2.5 text-button-sm text-neutral-80 outline-none focus:border-secondary-60"
              />
            </div>
          </div>

          {/* Payer Selection Chips */}
          <div className="flex flex-col gap-1.5 pt-1">
            <label className="text-caption font-medium text-neutral-70">
              پرداخت‌کننده (ثبت‌کننده)
            </label>
            <div className="flex flex-wrap gap-2">
              {members.map((m) => {
                const isSelected = payerId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPayerId(m.id)}
                    className={`rounded-xl px-3.5 py-1.5 text-caption font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-secondary-70 text-white shadow-xs font-bold'
                        : 'border border-neutral-30 bg-white text-neutral-70 hover:bg-neutral-10'
                    }`}
                  >
                    {m.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Included Members (Left) + Split Method (Right) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Column: Included Members */}
        <div className="order-2 rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs lg:order-1 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-neutral-20">
              <div className="flex items-center gap-2">
                <div className="flex size-6 items-center justify-center rounded-md bg-secondary-10 text-secondary-70">
                  <Users className="size-4" />
                </div>
                <h3 className="text-caption font-bold text-primary-80">
                  اعضای مشمول
                </h3>
              </div>

              <label className="flex items-center gap-1.5 text-caption text-neutral-70 cursor-pointer">
                <span>انتخاب همه</span>
                <input
                  type="checkbox"
                  checked={
                    members.length > 0 &&
                    selectedMemberIds.length === members.length
                  }
                  onChange={toggleAll}
                  className="rounded border-neutral-40 text-secondary-70 focus:ring-secondary-60"
                />
              </label>
            </div>

            {/* Members checkboxes list */}
            <div className="flex flex-col gap-2 mt-3 max-h-72 overflow-y-auto">
              {members.map((member) => {
                const isChecked = selectedMemberIds.includes(member.id);
                return (
                  <label
                    key={member.id}
                    className={`flex items-center justify-between rounded-xl p-3 border transition-colors cursor-pointer ${
                      isChecked
                        ? 'border-secondary-50/60 bg-secondary-10/20'
                        : 'border-neutral-20 bg-white opacity-60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleMember(member.id)}
                      className="size-4 rounded border-neutral-40 text-secondary-70 focus:ring-secondary-60"
                    />

                    <div className="flex items-center gap-2">
                      <span className="text-caption font-bold text-neutral-80">
                        {member.name}
                      </span>
                      <div className="flex size-7 items-center justify-center rounded-full bg-primary-20 text-[11px] font-bold text-primary-80">
                        {member.name[0]}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="mt-4 text-caption font-medium text-neutral-50 pt-2 border-t border-neutral-20">
            {toPersianDigits(selectedMemberIds.length)} نفر انتخاب شده
          </div>
        </div>

        {/* Right Column: Split Methods */}
        <div className="order-1 rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs lg:order-2 lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-6 items-center justify-center rounded-md bg-secondary-10 text-secondary-70">
                <Percent className="size-4" />
              </div>
              <h3 className="text-caption font-bold text-primary-80">
                روش تقسیم هزینه
              </h3>
            </div>
            <span className="text-caption font-bold text-secondary-70">
              {formatNumber(numTotal)} تومان
            </span>
          </div>

          {/* 4 Methods Tabs */}
          <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-neutral-10 p-1 border border-neutral-20 text-center">
            <button
              type="button"
              onClick={() => setSplitMethod('equal')}
              className={`rounded-lg py-1.5 text-caption font-bold transition-all cursor-pointer ${
                splitMethod === 'equal'
                  ? 'bg-secondary-70 text-white shadow-xs'
                  : 'text-neutral-60 hover:text-neutral-80'
              }`}
            >
              تقسیم مساوی
            </button>
            <button
              type="button"
              onClick={() => setSplitMethod('percentage')}
              className={`rounded-lg py-1.5 text-caption font-bold transition-all cursor-pointer ${
                splitMethod === 'percentage'
                  ? 'bg-secondary-70 text-white shadow-xs'
                  : 'text-neutral-60 hover:text-neutral-80'
              }`}
            >
              درصدی
            </button>
            <button
              type="button"
              onClick={() => setSplitMethod('amount')}
              className={`rounded-lg py-1.5 text-caption font-bold transition-all cursor-pointer ${
                splitMethod === 'amount'
                  ? 'bg-secondary-70 text-white shadow-xs'
                  : 'text-neutral-60 hover:text-neutral-80'
              }`}
            >
              مبلغ (تومان)
            </button>
            <button
              type="button"
              onClick={() => setSplitMethod('weight')}
              className={`rounded-lg py-1.5 text-caption font-bold transition-all cursor-pointer ${
                splitMethod === 'weight'
                  ? 'bg-secondary-70 text-white shadow-xs'
                  : 'text-neutral-60 hover:text-neutral-80'
              }`}
            >
              وزنی
            </button>
          </div>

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

          {/* Members Split Inputs */}
          <div className="flex flex-col gap-2.5 max-h-72 overflow-y-auto pr-1">
            {members
              .filter((m) => selectedMemberIds.includes(m.id))
              .map((member) => {
                const memberPercent = percentages[member.id] || 0;
                const memberWeight = weights[member.id] ?? 1;
                const calculatedAmount =
                  splitMethod === 'percentage'
                    ? Math.round((numTotal * memberPercent) / 100)
                    : splitMethod === 'equal'
                      ? Math.round(numTotal / (selectedMemberIds.length || 1))
                      : splitMethod === 'weight'
                        ? totalWeight > 0
                          ? Math.round((numTotal * memberWeight) / totalWeight)
                          : 0
                        : customAmounts[member.id] || 0;

                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between rounded-xl border border-neutral-20 p-2.5 bg-neutral-10/20"
                  >
                    <span className="text-caption font-bold text-neutral-80">
                      {formatNumber(calculatedAmount)} تومان
                    </span>

                    <div className="flex items-center gap-2">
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
                            className="w-20 rounded-lg border border-neutral-30 bg-white py-1 pl-6 pr-2 text-center text-caption font-bold text-neutral-80 outline-none focus:border-secondary-60"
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
                            const val = Math.max(1, Number(e.target.value) || 1);
                            setWeights((prev) => ({
                              ...prev,
                              [member.id]: val,
                            }));
                          }}
                          className="w-20 rounded-lg border border-neutral-30 bg-white py-1 px-2 text-center text-caption font-bold text-neutral-80 outline-none focus:border-secondary-60"
                        />
                      )}

                      {splitMethod === 'amount' && (
                        <input
                          type="text"
                          value={formatNumber(customAmounts[member.id] || 0)}
                          onChange={(e) => {
                            const raw =
                              Number(e.target.value.replace(/[^0-9]/g, '')) || 0;
                            setCustomAmounts((prev) => ({
                              ...prev,
                              [member.id]: raw,
                            }));
                          }}
                          className="w-28 rounded-lg border border-neutral-30 bg-white py-1 px-2 text-center text-caption font-bold text-neutral-80 outline-none focus:border-secondary-60"
                        />
                      )}

                      <div className="flex items-center gap-2 min-w-[130px] justify-end">
                        <span className="text-caption font-medium text-neutral-80">
                          {member.name}
                        </span>
                        <div className="flex size-6 items-center justify-center rounded-full bg-primary-20 text-[10px] font-bold text-primary-80">
                          {member.name[0]}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Validation Status */}
          <div className="flex items-center justify-between pt-2 border-t border-neutral-20">
            <span className="text-[11px] text-neutral-50 font-medium">
              {isComplete ? 'تقسیم کامل' : 'در انتظار تکمیل'}
            </span>

            <div
              className={`flex items-center gap-1 rounded-full px-3 py-0.5 text-caption font-bold ${
                isComplete
                  ? 'bg-success-10 text-success-50 border border-success-30'
                  : 'bg-warning-10 text-warning-50 border border-warning-30'
              }`}
            >
              {isComplete && <Check className="size-3.5" />}
              <span>
                {splitMethod === 'percentage'
                  ? `مجموع ${toPersianDigits(totalPercentage)}٪`
                  : splitMethod === 'weight'
                    ? `مجموع ضرایب ${toPersianDigits(totalWeight)}`
                    : `مجموع ${formatNumber(totalAllocatedAmount)} تومان`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Summary & Submit */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-secondary-20/70 bg-white p-4 shadow-xs">
        <div className="text-right">
          <span className="text-caption font-bold text-secondary-70 block">
            {isComplete ? 'تقسیم کامل شد' : 'در حال تقسیم هزینه...'}
          </span>
          <span className="text-[11px] text-neutral-50 block">
            {formatNumber(totalAllocatedAmount)} تومان از{' '}
            {formatNumber(numTotal)} تومان بین{' '}
            {toPersianDigits(selectedMemberIds.length)} نفر تقسیم شده است.
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Button type="button" variant="outline" onClick={onBack}>
            انصراف
          </Button>
          <LoadingButton
            type="submit"
            isLoading={isSubmitting}
            className="bg-secondary-70 hover:bg-secondary-80 text-white px-6 font-bold"
          >
            ثبت هزینه
          </LoadingButton>
        </div>
      </div>
    </form>
  );
};

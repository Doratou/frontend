import React, { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Info,
  Plus,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { PersianDatePicker } from '@/components/custom/persian-picker';
import { TextField } from '@/components/custom/text-field';
import { TextareaField } from '@/components/custom/textarea-field';
import { UserAvatar } from '@/components/custom/user-avatar';
import { LoadingButton } from '@/components/custom/loading-button';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { DongModalHeader } from './DongModalHeader';
import { uploadAttachment } from '@/lib/api/attachments';
import { getApiErrorMessage } from '@/lib/api/error';
import { serializePicker } from '@/lib/persian-date';
import {
  formatNumber,
  toEnglishDigits,
  toPersianDigits,
} from '@/utils/format';
import type { CreateSettlementPayload } from '../api/dong-api';
import type { DongMember } from '../types';

interface RegisterReceiptModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  members: DongMember[];
  defaultReceiverId?: string;
  defaultAmount?: number;
  onCreateSettlement: (payload: CreateSettlementPayload) => Promise<unknown>;
  onSuccess?: () => void;
}

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const RECEIVERS_PER_PAGE = 6;

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    const mb = Math.round((bytes / (1024 * 1024)) * 10) / 10;
    return `${formatNumber(mb)} مگابایت`;
  }
  const kb = Math.max(1, Math.round(bytes / 1024));
  return `${formatNumber(kb)} کیلوبایت`;
}

function formatCardNumber(rawCardNumber: string): string {
  const digits = toEnglishDigits(rawCardNumber).replace(/\D/g, '');
  if (!digits) return rawCardNumber;
  const grouped = digits.match(/.{1,4}/g)?.join(' ') ?? digits;
  return toPersianDigits(grouped);
}

export const RegisterReceiptModal: React.FC<RegisterReceiptModalProps> = ({
  open,
  onOpenChange,
  groupId,
  members,
  defaultReceiverId,
  defaultAmount = 0,
  onCreateSettlement,
  onSuccess,
}) => {
  const receivers = members.filter((m) => !m.isCurrentUser);
  const initialReceiverId = defaultReceiverId ?? receivers[0]?.id ?? '';
  const [receiverId, setReceiverId] = useState(initialReceiverId);
  const totalPages = Math.max(
    1,
    Math.ceil(receivers.length / RECEIVERS_PER_PAGE),
  );
  const [pageState, setPageState] = useState<{ page: number; dir: number }>(
    () => {
      const idx = receivers.findIndex((m) => m.id === initialReceiverId);
      return {
        page: idx >= 0 ? Math.floor(idx / RECEIVERS_PER_PAGE) : 0,
        dir: 1,
      };
    },
  );
  const currentPage = Math.min(pageState.page, totalPages - 1);
  const pagedReceivers = receivers.slice(
    currentPage * RECEIVERS_PER_PAGE,
    (currentPage + 1) * RECEIVERS_PER_PAGE,
  );

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(0, Math.min(nextPage, totalPages - 1));
    if (clamped === currentPage) return;
    setPageState({ page: clamped, dir: clamped > currentPage ? 1 : -1 });
  };
  const [amount, setAmount] = useState(
    defaultAmount > 0 ? String(defaultAmount) : '',
  );
  const [paidDate, setPaidDate] = useState<string | null>(() =>
    serializePicker('date', new Date(), { hour: 0, minute: 0 }),
  );
  const [note, setNote] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const selectedReceiver = receivers.find((m) => m.id === receiverId);
  const hasSuggestedDebt =
    defaultAmount > 0 &&
    Boolean(defaultReceiverId) &&
    receiverId === defaultReceiverId;

  const handleFileSelect = (file: File | null) => {
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      toast.error('حجم فایل نباید بیشتر از ۱۰ مگابایت باشد.');
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!receiverId) {
      toast.error('لطفاً گیرنده‌ی رسید را انتخاب کنید.');
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      toast.error('لطفاً مبلغ معتبری وارد کنید.');
      return;
    }
    if (!paidDate) {
      toast.error('لطفاً تاریخ پرداخت را انتخاب کنید.');
      return;
    }

    setIsLoading(true);
    try {
      const attachmentIds: number[] = [];
      if (selectedFile) {
        const uploaded = await uploadAttachment({
          file: selectedFile,
          type: 'SETTLEMENT_RECEIPT',
          groupId,
        });
        attachmentIds.push(uploaded.id);
      }

      await onCreateSettlement({
        to_member_id: Number(receiverId),
        amount_toman: numericAmount,
        note: note.trim() || null,
        paid_at: `${paidDate}T12:00:00Z`,
        attachment_ids: attachmentIds.length > 0 ? attachmentIds : null,
      });

      toast.success('رسید پرداخت با موفقیت ثبت شد', {
        description: 'رسید جهت بررسی و تأیید برای گیرنده ارسال گردید.',
      });
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'ثبت رسید پرداخت انجام نشد.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] max-w-xl flex-col overflow-hidden">
        <DongModalHeader
          icon={<FileText className="size-5 text-white" />}
          title="ثبت رسید پرداخت"
          description="رسید پرداخت خود را برای بررسی ارسال کنید"
          onClose={() => onOpenChange(false)}
        />

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5 [scrollbar-color:rgba(190,192,222,0.7)_transparent] [scrollbar-width:thin]"
        >
          {/* Receiver Selection */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <label className="text-caption font-bold text-primary-80">
                  گیرنده‌ی رسید
                </label>
                {receivers.length > RECEIVERS_PER_PAGE && (
                  <span className="rounded-full bg-secondary-10 px-2 py-0.5 text-[10px] font-bold text-secondary-70 tabular-nums">
                    {toPersianDigits(receivers.length)} نفر
                  </span>
                )}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`صفحه ${toPersianDigits(idx + 1)}`}
                        onClick={() => goToPage(idx)}
                        className={`h-1.5 cursor-pointer rounded-full transition-all ${
                          idx === currentPage
                            ? 'w-4 bg-secondary-70'
                            : 'w-1.5 bg-neutral-30 hover:bg-secondary-40'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-neutral-50 tabular-nums">
                    {toPersianDigits(currentPage + 1)} از{' '}
                    {toPersianDigits(totalPages)}
                  </span>
                </div>
              )}
            </div>

            <MotionConfig reducedMotion="user">
              <div className="flex items-stretch gap-2">
                {/* Right Edge: Previous 6 members (visible when > 6 members) */}
                {totalPages > 1 && (
                  <button
                    type="button"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 0}
                    aria-label="۶ نفر قبلی"
                    title="۶ نفر قبلی"
                    className="flex w-7.5 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-primary-20/80 bg-neutral-10/80 text-primary-80 transition-all hover:border-secondary-60 hover:bg-secondary-10/60 hover:text-secondary-80 disabled:pointer-events-none disabled:opacity-30 sm:w-8"
                  >
                    <ChevronRight className="size-4.5" />
                  </button>
                )}

                {/* Paginated 2x3 Grid Viewport */}
                <div className="min-w-0 flex-1 overflow-hidden">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={currentPage}
                      initial={{
                        opacity: 0,
                        x: pageState.dir > 0 ? -36 : 36,
                      }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{
                        opacity: 0,
                        x: pageState.dir > 0 ? 36 : -36,
                      }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                    >
                      {pagedReceivers.map((member) => {
                        const isSelected = receiverId === member.id;
                        const isOwedHere =
                          defaultAmount > 0 && defaultReceiverId === member.id;

                        return (
                          <button
                            key={member.id}
                            type="button"
                            onClick={() => setReceiverId(member.id)}
                            className={`flex cursor-pointer flex-col gap-2.5 rounded-2xl border p-3 text-start transition-all ${
                              isSelected
                                ? 'border-secondary-60 bg-secondary-10/60 shadow-2xs'
                                : 'border-primary-20/80 bg-white hover:border-secondary-40 hover:bg-neutral-10/40'
                            }`}
                          >
                            {/* Top Row: Avatar + Name + Debt (RTL Start) & Checkbox (RTL End) */}
                            <div className="flex w-full items-center justify-between gap-2.5">
                              <div className="flex min-w-0 items-center gap-2.5">
                                <UserAvatar
                                  name={member.name}
                                  avatarUrl={member.avatarUrl}
                                  size="lg"
                                />
                                <div className="min-w-0">
                                  <span className="block truncate text-caption font-bold text-primary-80">
                                    {member.name}
                                  </span>
                                  <span
                                    className={`mt-0.5 block truncate text-[11px] font-medium tabular-nums ${
                                      isOwedHere
                                        ? 'text-danger-50'
                                        : 'text-neutral-50'
                                    }`}
                                  >
                                    {isOwedHere
                                      ? `بدهی شما: ${formatNumber(defaultAmount)} تومان`
                                      : 'بدهی شما: ندارید'}
                                  </span>
                                </div>
                              </div>

                              <span
                                aria-hidden="true"
                                className={`flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                  isSelected
                                    ? 'border-secondary-70 bg-secondary-70 text-white'
                                    : 'border-secondary-40/80 bg-white'
                                }`}
                              >
                                {isSelected && (
                                  <Check className="size-3.5 stroke-[3]" />
                                )}
                              </span>
                            </div>

                            {/* Card Number Bar */}
                            <div
                              className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 ${
                                isSelected ? 'bg-white/80' : 'bg-primary-10/60'
                              }`}
                            >
                              <span className="shrink-0 text-[11px] font-medium text-neutral-50">
                                شماره کارت
                              </span>
                              <span
                                dir={member.cardNumber ? 'ltr' : 'rtl'}
                                className={`truncate text-[11px] sm:text-xs ${
                                  member.cardNumber
                                    ? 'font-bold text-primary-80 tabular-nums'
                                    : 'font-medium text-neutral-40'
                                }`}
                              >
                                {member.cardNumber
                                  ? formatCardNumber(member.cardNumber)
                                  : 'ثبت نشده'}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Left Edge: Next 6 members */}
                {totalPages > 1 && (
                  <button
                    type="button"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage >= totalPages - 1}
                    aria-label="۶ نفر بعدی"
                    title="۶ نفر بعدی"
                    className="flex w-7.5 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-secondary-30/80 bg-secondary-10/70 text-secondary-80 shadow-2xs transition-all hover:border-secondary-60 hover:bg-secondary-10 disabled:pointer-events-none disabled:opacity-30 sm:w-8"
                  >
                    <ChevronLeft className="size-4.5" />
                  </button>
                )}
              </div>
            </MotionConfig>
          </div>

          {/* Amount & Date Row */}
          <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
            {/* Amount */}
            <TextField
              label="مبلغ (تومان)"
              required
              fieldSize="lg"
              inputMode="numeric"
              value={amount ? formatNumber(Number(amount)) : ''}
              onChange={(e) => {
                const english = toEnglishDigits(e.target.value);
                const raw = english.replace(/[^0-9]/g, '');
                setAmount(raw);
              }}
              placeholder="مثلاً ۴۵۰,۰۰۰"
              className="font-bold text-primary-80 tabular-nums"
            />

            {/* Payment Date */}
            <PersianDatePicker
              label="تاریخ پرداخت"
              required
              fieldSize="lg"
              value={paidDate}
              onValueChange={setPaidDate}
              placeholder="انتخاب تاریخ"
            />
          </div>

          {/* Assistant Debt Suggestion Info Banner */}
          {hasSuggestedDebt && selectedReceiver && (
            <button
              type="button"
              onClick={() => setAmount(String(defaultAmount))}
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-success-30/70 bg-success-10/70 px-3.5 py-2.5 text-start text-xs font-medium text-success-60 transition-colors hover:bg-success-10"
            >
              <Info className="size-4 shrink-0 text-success-60" />
              <span>
                مبلغ پیشنهادی همیار برای تسویه‌ی کامل بدهی شما به{' '}
                <strong className="font-bold">{selectedReceiver.name}</strong> (
                {formatNumber(defaultAmount)} تومان)
              </span>
            </button>
          )}

          {/* File Upload / Dropzone */}
          <div className="flex flex-col gap-2">
            <label className="text-caption font-bold text-primary-80">
              تصویر رسید یا فیش
            </label>
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFileSelect(e.dataTransfer.files?.[0] ?? null);
              }}
              className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                isDragging
                  ? 'border-secondary-70 bg-secondary-10/80'
                  : 'border-secondary-40/60 bg-secondary-10/35 hover:bg-secondary-10/60'
              }`}
            >
              <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-secondary-20/70 text-secondary-70">
                {selectedFile ? (
                  <Check className="size-5 stroke-[2.5]" />
                ) : (
                  <UploadCloud className="size-5" />
                )}
              </div>
              <span className="text-caption font-bold text-primary-80">
                تصویر رسید را اینجا رها کنید
              </span>
              <span className="text-[11px] text-neutral-50">
                حداکثر ۱۰ مگابایت، PNG، JPG یا PDF
              </span>
              <span className="mt-1.5 inline-flex items-center rounded-xl border border-secondary-60/70 bg-white px-4 py-1.5 text-xs font-bold text-secondary-70 shadow-2xs transition-colors hover:bg-secondary-10">
                انتخاب فایل
              </span>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => {
                  handleFileSelect(e.target.files?.[0] ?? null);
                  e.target.value = '';
                }}
              />
            </label>

            {/* Selected File Preview Row */}
            {selectedFile && (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-primary-20/80 bg-white px-3.5 py-2.5 shadow-2xs">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-success-10 text-success-60">
                    <Check className="size-4 stroke-[2.5]" />
                  </div>
                  <div className="min-w-0 text-start">
                    <span
                      dir="ltr"
                      className="block truncate text-caption font-bold text-primary-80"
                    >
                      {selectedFile.name}
                    </span>
                    <span className="block text-[11px] text-neutral-50 tabular-nums">
                      {toPersianDigits(formatFileSize(selectedFile.size))}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  aria-label="حذف فایل پیوست"
                  className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-danger-30 bg-danger-10/40 text-danger-50 transition-colors hover:bg-danger-10"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            )}
          </div>

          {/* Note */}
          <TextareaField
            label="توضیحات (اختیاری)"
            fieldSize="lg"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="مثلاً پرداخت کارت‌به‌کارت سهم خرید مواد غذایی"
          />

          {/* Footer Actions */}
          <div className="mt-1 flex items-center gap-2.5">
            <LoadingButton
              type="submit"
              isLoading={isLoading}
              tone="secondary"
              size="lg"
              radius="lg"
              startIcon={<Plus className="size-4" />}
              className="h-11 flex-1 bg-secondary-70 font-bold hover:bg-secondary-80"
            >
              ثبت رسید
            </LoadingButton>
            <Button
              type="button"
              variant="outline"
              tone="primary"
              size="lg"
              radius="lg"
              onClick={() => onOpenChange(false)}
              className="h-11 px-6 font-bold"
            >
              انصراف
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

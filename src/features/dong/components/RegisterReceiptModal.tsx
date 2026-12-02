import React, { useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  Copy,
  FileText,
  Info,
  Search,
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
import { formatPersianLongDate, serializePicker } from '@/lib/persian-date';
import {
  formatNumber,
  toEnglishDigits,
  toPersianDigits,
} from '@/utils/format';
import {
  MAX_RECEIPT_FILE_BYTES,
  MAX_SETTLEMENT_NOTE_LENGTH,
  type CreateSettlementPayload,
} from '../api/dong-api';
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

type ModalStep = 1 | 2 | 3;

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
  const grouped = digits.match(/.{1,4}/g)?.join('-') ?? digits;
  return toPersianDigits(grouped);
}

const STEP_META: Record<ModalStep, { title: string; description: string }> = {
  1: {
    title: 'انتخاب گیرنده‌ی رسید',
    description: 'گیرنده را انتخاب کنید تا وارد مرحله بعد شوید',
  },
  2: {
    title: 'مبلغ و زمان پرداخت',
    description: 'مبلغ انتقال و تاریخ پرداخت را مشخص کنید',
  },
  3: {
    title: 'تصویر رسید و ثبت نهایی',
    description: 'رسید پرداخت و توضیحات تکمیلی را ثبت کنید',
  },
};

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
  const receivers = useMemo(
    () => members.filter((m) => !m.isCurrentUser && !m.isFormerMember),
    [members],
  );

  const [step, setStep] = useState<ModalStep>(1);
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const [receiverId, setReceiverId] = useState<string>(defaultReceiverId ?? '');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCard, setCopiedCard] = useState(false);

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
  const numericAmount = Number(amount);
  const isStep2Valid = numericAmount > 0 && Boolean(paidDate);
  const hasSuggestedDebt =
    defaultAmount > 0 &&
    Boolean(defaultReceiverId) &&
    receiverId === defaultReceiverId;

  const filteredReceivers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? receivers.filter((m) => {
          const nameMatch = m.name.toLowerCase().includes(q);
          const cardDigits = m.cardNumber
            ? toEnglishDigits(m.cardNumber).replace(/\D/g, '')
            : '';
          const queryDigits = toEnglishDigits(q).replace(/\D/g, '');
          const cardMatch = Boolean(
            queryDigits && cardDigits.includes(queryDigits),
          );
          return nameMatch || cardMatch;
        })
      : receivers;

    if (!defaultReceiverId) return list;
    return [...list].sort((a, b) =>
      a.id === defaultReceiverId ? -1 : b.id === defaultReceiverId ? 1 : 0,
    );
  }, [receivers, searchQuery, defaultReceiverId]);

  const goToStep = (nextStep: ModalStep) => {
    if (nextStep === step) return;
    setStepDirection(nextStep > step ? 1 : -1);
    setStep(nextStep);
  };

  const handleSelectReceiver = (id: string) => {
    setReceiverId(id);
    if (defaultAmount > 0 && defaultReceiverId === id) {
      setAmount(String(defaultAmount));
    } else if (receiverId !== id && amount === String(defaultAmount)) {
      setAmount('');
    }
    setStepDirection(1);
    setStep(2);
  };

  const handleContinueToStep3 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!numericAmount || numericAmount <= 0) {
      toast.error('لطفاً مبلغ معتبری وارد کنید.');
      return;
    }
    if (!paidDate) {
      toast.error('لطفاً تاریخ پرداخت را انتخاب کنید.');
      return;
    }
    goToStep(3);
  };

  const handleCopyCard = async (cardNumber: string) => {
    const cleanDigits = toEnglishDigits(cardNumber).replace(/\D/g, '');
    try {
      await navigator.clipboard.writeText(cleanDigits || cardNumber);
      setCopiedCard(true);
      toast.success('شماره کارت کپی شد');
      window.setTimeout(() => setCopiedCard(false), 1800);
    } catch {
      toast.error('کپی شماره کارت انجام نشد');
    }
  };

  const handleFileSelect = (file: File | null) => {
    if (!file) return;
    if (file.size > MAX_RECEIPT_FILE_BYTES) {
      toast.error('حجم فایل نباید بیشتر از ۵ مگابایت باشد.');
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiverId) {
      toast.error('لطفاً گیرنده‌ی رسید را انتخاب کنید.');
      goToStep(1);
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      toast.error('لطفاً مبلغ معتبری وارد کنید.');
      goToStep(2);
      return;
    }
    if (!paidDate) {
      toast.error('لطفاً تاریخ پرداخت را انتخاب کنید.');
      goToStep(2);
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

      const created = await onCreateSettlement({
        to_member_id: Number(receiverId),
        amount_toman: numericAmount,
        note: note.trim() || null,
        paid_at: `${paidDate}T12:00:00Z`,
        attachment_ids: attachmentIds.length > 0 ? attachmentIds : null,
      });

      toast.success('رسید پرداخت با موفقیت ثبت شد', {
        description: 'رسید جهت بررسی و تأیید برای گیرنده ارسال گردید.',
      });
      const warnings =
        created &&
        typeof created === 'object' &&
        'warnings' in created &&
        Array.isArray(created.warnings)
          ? (created.warnings as { code: string; message: string }[])
          : [];
      for (const warning of warnings) {
        if (warning.code === 'PAYMENT_EXCEEDS_CURRENT_DEBT') {
          toast.info('مبلغ رسید بیشتر از بدهی فعلی شماست', {
            description:
              'این رسید با وضعیت در انتظار ثبت شد و پس از تأیید گیرنده اعمال می‌شود.',
          });
        }
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, { fallback: 'ثبت رسید پرداخت انجام نشد.' }),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const steps: { id: ModalStep; label: string; shortNum: string }[] = [
    { id: 1, label: 'مقصد انتقال', shortNum: '۱' },
    { id: 2, label: 'مبلغ و تاریخ', shortNum: '۲' },
    { id: 3, label: 'رسید و ثبت', shortNum: '۳' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="fixed inset-0 flex h-dvh max-h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col overflow-hidden rounded-none sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-auto sm:max-h-[92dvh] sm:w-[calc(100%-2rem)] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl">
        <DongModalHeader
          icon={<FileText className="size-5 text-white" />}
          title={STEP_META[step].title}
          description={STEP_META[step].description}
          onBack={step > 1 ? () => goToStep(step === 3 ? 2 : 1) : undefined}
          onClose={() => onOpenChange(false)}
        />

        {/* Compact 3-Step Indicator */}
        <div className="flex shrink-0 items-center justify-between gap-1.5 border-b border-neutral-20/70 bg-neutral-10/45 px-4 py-2.5 sm:px-5">
          {steps.map((item, idx) => {
            const isCompleted = step > item.id;
            const isActive = step === item.id;

            return (
              <React.Fragment key={item.id}>
                <button
                  type="button"
                  disabled={!isCompleted}
                  onClick={() => isCompleted && goToStep(item.id)}
                  className={`flex min-w-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold whitespace-nowrap transition-colors sm:px-2.5 sm:text-xs ${
                    isActive
                      ? 'bg-secondary-70 text-white'
                      : isCompleted
                        ? 'cursor-pointer bg-secondary-10 text-secondary-80 hover:bg-secondary-20/70'
                        : 'bg-neutral-10 text-neutral-50'
                  }`}
                >
                  <span className="shrink-0 tabular-nums">
                    {isCompleted ? (
                      <Check className="size-3 stroke-[2.5]" />
                    ) : (
                      item.shortNum
                    )}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>

                {idx < steps.length - 1 && (
                  <ChevronLeft className="size-3.5 shrink-0 text-neutral-40" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:rgba(190,192,222,0.7)_transparent] [scrollbar-width:thin]">
          <MotionConfig reducedMotion="user">
            <AnimatePresence mode="wait" initial={false}>
              {/* STEP 1: Choose Recipient */}
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: stepDirection > 0 ? -24 : 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: stepDirection > 0 ? 24 : -24 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col gap-3 p-4 sm:p-5"
                >
                  {receivers.length > 4 && (
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-neutral-40" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="جستجوی نام عضو یا شماره کارت..."
                        className="h-10 w-full rounded-xl border border-primary-20/80 bg-neutral-10/45 pr-9 pl-3 text-xs font-medium text-primary-80 outline-none placeholder:text-neutral-40 focus:border-secondary-60 focus:bg-white"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between px-0.5">
                    <span className="text-xs font-bold text-neutral-60">
                      اعضای اکیپ برای انتقال
                    </span>
                    <span className="text-[11px] font-semibold text-neutral-50 tabular-nums">
                      {toPersianDigits(filteredReceivers.length)} نفر
                    </span>
                  </div>

                  {filteredReceivers.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-neutral-30 py-8 text-center text-xs text-neutral-50">
                      عضوی با این مشخصات پیدا نشد.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {filteredReceivers.map((member) => {
                        const isOwedHere =
                          defaultAmount > 0 && defaultReceiverId === member.id;
                        const isPreviouslySelected = receiverId === member.id;

                        return (
                          <button
                            key={member.id}
                            type="button"
                            onClick={() => handleSelectReceiver(member.id)}
                            className={`group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-start transition-all active:scale-[0.99] ${
                              isOwedHere
                                ? 'border-secondary-40/80 bg-secondary-10/40 hover:border-secondary-60 hover:bg-secondary-10/65'
                                : isPreviouslySelected
                                  ? 'border-secondary-50/70 bg-secondary-10/25 hover:border-secondary-60'
                                  : 'border-primary-20/75 bg-white hover:border-secondary-40 hover:bg-neutral-10/50'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <UserAvatar
                                name={member.name}
                                avatarUrl={member.avatarUrl}
                                size="md"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate text-caption font-bold text-primary-80">
                                    {member.name}
                                  </span>
                                  {isOwedHere && (
                                    <span className="shrink-0 rounded-full bg-danger-10 px-2 py-0.5 text-[10px] font-bold text-danger-50 tabular-nums">
                                      بدهی: {formatNumber(defaultAmount)} ت
                                    </span>
                                  )}
                                </div>
                                {member.cardNumber && (
                                  <span
                                    dir="ltr"
                                    className="mt-0.5 inline-block truncate text-xs font-medium tracking-wide text-neutral-60 tabular-nums"
                                  >
                                    {formatCardNumber(member.cardNumber)}
                                  </span>
                                )}
                              </div>
                            </div>

                            <ChevronLeft className="size-4.5 shrink-0 text-neutral-40 transition-transform group-hover:-translate-x-0.5 group-hover:text-secondary-70" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}

              {/* STEP 2: Amount & Payment Date ONLY */}
              {step === 2 && (
                <motion.form
                  id="register-receipt-step-2"
                  key="step-2"
                  onSubmit={handleContinueToStep3}
                  initial={{ opacity: 0, x: stepDirection > 0 ? -24 : 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: stepDirection > 0 ? 24 : -24 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col gap-4 p-4 sm:p-5"
                >
                  {/* Destination Card */}
                  {selectedReceiver && (
                    <div className="flex flex-col gap-2.5 rounded-2xl border border-primary-20/80 bg-neutral-10/60 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-neutral-50">
                          نام دریافت‌کننده
                        </span>
                        <div className="flex min-w-0 items-center gap-2">
                          <UserAvatar
                            name={selectedReceiver.name}
                            avatarUrl={selectedReceiver.avatarUrl}
                            size="sm"
                          />
                          <span className="truncate text-caption font-bold text-secondary-80">
                            {selectedReceiver.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => goToStep(1)}
                            className="shrink-0 cursor-pointer rounded-md border border-secondary-30 bg-white px-2 py-0.5 text-[10px] font-bold text-secondary-70 hover:bg-secondary-10"
                          >
                            تغییر
                          </button>
                        </div>
                      </div>

                      {selectedReceiver.cardNumber && (
                        <div className="flex items-center justify-between gap-2 border-t border-neutral-20/70 pt-2">
                          <span className="text-xs font-medium text-neutral-50">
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
                              onClick={() =>
                                void handleCopyCard(
                                  selectedReceiver.cardNumber ?? '',
                                )
                              }
                              aria-label="کپی شماره کارت"
                              className="flex size-6.5 cursor-pointer items-center justify-center rounded-md border border-neutral-20 bg-white text-neutral-60 transition-colors hover:border-secondary-50 hover:text-secondary-70"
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

                  {/* Assistant Debt Suggestion Info Banner */}
                  {hasSuggestedDebt && selectedReceiver && (
                    <button
                      type="button"
                      onClick={() => setAmount(String(defaultAmount))}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-success-30/70 bg-success-10/70 px-3 py-2.5 text-start text-xs font-medium text-success-60 transition-colors hover:bg-success-10"
                    >
                      <Info className="size-4 shrink-0 text-success-60" />
                      <span>
                        جایگذاری مبلغ تسویه‌ی کامل بدهی به{' '}
                        <strong className="font-bold">
                          {selectedReceiver.name}
                        </strong>{' '}
                        ({formatNumber(defaultAmount)} تومان)
                      </span>
                    </button>
                  )}

                  {/* Amount & Date */}
                  <TextField
                    label="مبلغ انتقال (تومان)"
                    required
                    fieldSize="lg"
                    inputMode="numeric"
                    value={amount ? formatNumber(numericAmount) : ''}
                    onChange={(e) => {
                      const english = toEnglishDigits(e.target.value);
                      const raw = english.replace(/[^0-9]/g, '');
                      setAmount(raw);
                    }}
                    placeholder="مثلاً ۴۵۰,۰۰۰"
                    className="font-bold text-primary-80 tabular-nums"
                  />

                  <PersianDatePicker
                    label="تاریخ پرداخت"
                    required
                    fieldSize="lg"
                    value={paidDate}
                    onValueChange={setPaidDate}
                    placeholder="انتخاب تاریخ"
                  />
                </motion.form>
              )}

              {/* STEP 3: Receipt Upload, Note & Final Submission */}
              {step === 3 && (
                <motion.form
                  id="register-receipt-step-3"
                  key="step-3"
                  onSubmit={handleSubmit}
                  initial={{ opacity: 0, x: stepDirection > 0 ? -24 : 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: stepDirection > 0 ? 24 : -24 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col gap-3.5 p-4 sm:p-5"
                >
                  {/* Full Transfer Review Summary Card (Banking Confirmation Style) */}
                  {selectedReceiver && (
                    <div className="flex flex-col gap-2 rounded-2xl border border-primary-20/80 bg-neutral-10/60 p-3.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-neutral-50">
                          نام دریافت‌کننده
                        </span>
                        <span className="font-bold text-secondary-80">
                          {selectedReceiver.name}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-neutral-50">
                          مبلغ پرداختی
                        </span>
                        <span className="font-extrabold text-primary-80 tabular-nums">
                          {formatNumber(numericAmount)} تومان
                        </span>
                      </div>

                      {selectedReceiver.cardNumber && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-neutral-50">
                            شماره کارت مقصد
                          </span>
                          <span
                            dir="ltr"
                            className="font-bold tracking-wide text-primary-80 tabular-nums"
                          >
                            {formatCardNumber(selectedReceiver.cardNumber)}
                          </span>
                        </div>
                      )}

                      {paidDate && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-neutral-50">
                            تاریخ پرداخت
                          </span>
                          <span className="font-bold text-primary-80 tabular-nums">
                            {formatPersianLongDate(`${paidDate}T12:00:00Z`)}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* File Upload / Dropzone */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-caption font-bold text-primary-80">
                      تصویر رسید یا فیش (اختیاری)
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
                      className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed p-4 text-center transition-colors ${
                        isDragging
                          ? 'border-secondary-70 bg-secondary-10/80'
                          : 'border-secondary-40/60 bg-secondary-10/35 hover:bg-secondary-10/60'
                      }`}
                    >
                      <div className="flex size-9 items-center justify-center rounded-xl bg-secondary-20/70 text-secondary-70">
                        {selectedFile ? (
                          <Check className="size-4.5 stroke-[2.5]" />
                        ) : (
                          <UploadCloud className="size-4.5" />
                        )}
                      </div>
                      <span className="text-caption font-bold text-primary-80">
                        تصویر رسید را انتخاب یا رها کنید
                      </span>
                      <span className="text-[11px] text-neutral-50">
                        حداکثر ۵ مگابایت، PNG، JPG یا PDF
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

                    {selectedFile && (
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-primary-20/80 bg-white px-3 py-2 shadow-2xs">
                        <div className="flex min-w-0 items-center gap-2">
                          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-success-10 text-success-60">
                            <Check className="size-3.5 stroke-[2.5]" />
                          </div>
                          <div className="min-w-0 text-start">
                            <span
                              dir="ltr"
                              className="block truncate text-xs font-bold text-primary-80"
                            >
                              {selectedFile.name}
                            </span>
                            <span className="block text-[10.5px] text-neutral-50 tabular-nums">
                              {toPersianDigits(
                                formatFileSize(selectedFile.size),
                              )}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedFile(null)}
                          aria-label="حذف فایل پیوست"
                          className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-danger-30 bg-danger-10/40 text-danger-50 transition-colors hover:bg-danger-10"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Note */}
                  <TextareaField
                    label="توضیحات (اختیاری)"
                    fieldSize="lg"
                    rows={2}
                    maxLength={MAX_SETTLEMENT_NOTE_LENGTH}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="مثلاً پرداخت کارت‌به‌کارت سهم خرید مواد غذایی"
                  />
                </motion.form>
              )}
            </AnimatePresence>
          </MotionConfig>
        </div>

        {/* Sticky Single Primary CTA Footer (Steps 2 & 3 — Mobile Banking Thumb-Zone Pattern) */}
        {step > 1 && (
          <div className="shrink-0 border-t border-neutral-20/70 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 sm:py-3.5">
            {step === 2 ? (
              <Button
                type="submit"
                form="register-receipt-step-2"
                disabled={!isStep2Valid}
                tone="secondary"
                size="lg"
                radius="lg"
                className="h-12 w-full bg-secondary-70 font-bold text-white shadow-xs transition-all hover:bg-secondary-80 disabled:cursor-not-allowed disabled:bg-secondary-70/35 disabled:text-white/90"
              >
                تأیید و ادامه
              </Button>
            ) : (
              <LoadingButton
                type="submit"
                form="register-receipt-step-3"
                isLoading={isLoading}
                tone="secondary"
                size="lg"
                radius="lg"
                className="h-12 w-full bg-secondary-70 font-bold text-white shadow-xs hover:bg-secondary-80"
              >
                ثبت نهایی
              </LoadingButton>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

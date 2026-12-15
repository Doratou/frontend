import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Check, ChevronLeft, FileText } from 'lucide-react';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { LoadingButton } from '@/components/custom/loading-button';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { deleteAttachment } from '@/lib/api/attachments';
import { getApiErrorMessage } from '@/lib/api/error';
import { serializePicker } from '@/lib/persian-date';
import { copyToClipboard } from '@/utils/clipboard';
import { toSafeApiTimestamp } from '@/utils/date';
import { toEnglishDigits } from '@/utils/format';
import {
  uploadDongAttachment,
  type CreateSettlementPayload,
} from '../api/dong-api';
import type { DongMember } from '../types';
import { validateAndNormalizeReceiptFile } from '../utils/receipt-file';
import { DongModalHeader } from './DongModalHeader';
import { ReceiptStepAmountDate } from './register-receipt/ReceiptStepAmountDate';
import { ReceiptStepRecipient } from './register-receipt/ReceiptStepRecipient';
import { ReceiptStepUploadNote } from './register-receipt/ReceiptStepUploadNote';

interface RegisterReceiptModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  members: DongMember[];
  defaultReceiverId?: string;
  defaultAmount?: number;
  onUploadAttachment?: (file: File) => Promise<{ id: number }>;
  onCreateSettlement: (payload: CreateSettlementPayload) => Promise<{
    warnings?: readonly { code: string; message: string }[];
  } | void>;
  onSuccess?: () => void;
}

type ModalStep = 1 | 2 | 3;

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
  onUploadAttachment,
  onCreateSettlement,
  onSuccess,
}) => {
  const receivers = useMemo(
    () => members.filter((m) => !m.isCurrentUser && !m.isFormerMember),
    [members],
  );

  const hasValidDefaultReceiver = Boolean(
    defaultReceiverId && receivers.some((m) => m.id === defaultReceiverId),
  );
  const [step, setStep] = useState<ModalStep>(hasValidDefaultReceiver ? 2 : 1);
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const [receiverId, setReceiverId] = useState<string>(
    hasValidDefaultReceiver ? (defaultReceiverId ?? '') : '',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCard, setCopiedCard] = useState(false);

  const initialAmount = defaultAmount > 0 ? String(defaultAmount) : '';
  const [amount, setAmount] = useState(initialAmount);
  const [paidDate, setPaidDate] = useState<string | null>(() =>
    serializePicker('date', new Date(), { hour: 0, minute: 0 }),
  );
  const [note, setNote] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const submittingRef = useRef(false);
  const [step2Submitted, setStep2Submitted] = useState(false);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const previewUrl = useMemo(() => {
    if (!selectedFile || !selectedFile.type.startsWith('image/')) return null;
    return URL.createObjectURL(selectedFile);
  }, [selectedFile]);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const selectedReceiver = receivers.find((m) => m.id === receiverId);
  const numericAmount = Number(amount);
  const isStep2Valid = numericAmount > 0 && Boolean(paidDate);
  const amountError =
    step2Submitted && (!numericAmount || numericAmount <= 0)
      ? 'لطفاً مبلغ معتبری وارد کنید.'
      : undefined;
  const dateError =
    step2Submitted && !paidDate
      ? 'لطفاً تاریخ پرداخت را انتخاب کنید.'
      : undefined;
  const isDirty =
    Boolean(selectedFile) ||
    Boolean(note.trim()) ||
    (amount !== initialAmount && Boolean(amount)) ||
    (!hasValidDefaultReceiver && Boolean(receiverId));

  const requestClose = () => {
    if (isLoading) return;
    if (isDirty) {
      setConfirmDiscardOpen(true);
      return;
    }
    onOpenChange(false);
  };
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
    setStep2Submitted(true);
    if (!numericAmount || numericAmount <= 0) {
      toast.error('لطفاً مبلغ معتبری وارد کنید.');
      return;
    }
    if (!paidDate) {
      toast.error('لطفاً تاریخ پرداخت را انتخاب کنید.');
      return;
    }
    setStep2Submitted(false);
    goToStep(3);
  };

  const handleCopyCard = async (cardNumber: string) => {
    const cleanDigits = toEnglishDigits(cardNumber).replace(/\D/g, '');
    const copied = await copyToClipboard(cleanDigits || cardNumber);
    if (copied) {
      setCopiedCard(true);
      toast.success('شماره کارت کپی شد');
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(
        () => setCopiedCard(false),
        1800,
      );
    } else {
      toast.error('کپی شماره کارت انجام نشد');
    }
  };

  const handleFileSelect = (file: File | null) => {
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const result = validateAndNormalizeReceiptFile(file);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    setSelectedFile(result.file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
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

    submittingRef.current = true;
    setIsLoading(true);
    let uploadedAttachmentId: number | null = null;
    try {
      const attachmentIds: number[] = [];
      if (selectedFile) {
        const uploaded = onUploadAttachment
          ? await onUploadAttachment(selectedFile)
          : await uploadDongAttachment({
              file: selectedFile,
              type: 'SETTLEMENT_RECEIPT',
              groupId,
            });
        if (!onUploadAttachment) {
          uploadedAttachmentId = uploaded.id;
        }
        attachmentIds.push(uploaded.id);
      }

      const created = await onCreateSettlement({
        to_member_id: Number(receiverId),
        amount_toman: numericAmount,
        note: note.trim() || null,
        paid_at: toSafeApiTimestamp(paidDate),
        attachment_ids: attachmentIds.length > 0 ? attachmentIds : null,
      });

      toast.success('رسید پرداخت با موفقیت ثبت شد', {
        description: 'رسید جهت بررسی و تأیید برای گیرنده ارسال گردید.',
      });
      const warnings = created?.warnings ?? [];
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
      if (uploadedAttachmentId !== null) {
        void deleteAttachment(uploadedAttachmentId).catch(() => undefined);
      }
      toast.error(
        getApiErrorMessage(err, { fallback: 'ثبت رسید پرداخت انجام نشد.' }),
      );
    } finally {
      submittingRef.current = false;
      setIsLoading(false);
    }
  };

  const steps: { id: ModalStep; label: string; shortNum: string }[] = [
    { id: 1, label: 'مقصد انتقال', shortNum: '۱' },
    { id: 2, label: 'مبلغ و تاریخ', shortNum: '۲' },
    { id: 3, label: 'رسید و ثبت', shortNum: '۳' },
  ];

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            requestClose();
          } else {
            onOpenChange(true);
          }
        }}
      >
        <DialogContent className="fixed inset-0 flex h-dvh max-h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col overflow-hidden rounded-none sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-auto sm:max-h-[92dvh] sm:w-[calc(100%-2rem)] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl">
          <DongModalHeader
            icon={<FileText className="size-5 text-white" />}
            title={STEP_META[step].title}
            description={STEP_META[step].description}
            onBack={step > 1 ? () => goToStep(step === 3 ? 2 : 1) : undefined}
            onClose={requestClose}
          />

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
                    className={`flex min-h-9 min-w-0 items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring sm:min-h-0 sm:text-xs ${
                      isActive
                        ? 'bg-secondary-70 text-white'
                        : isCompleted
                          ? 'cursor-pointer bg-secondary-10 text-secondary-80 hover:bg-secondary-20/70'
                          : 'bg-neutral-10 text-neutral-60'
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
                    <ChevronLeft className="size-3.5 shrink-0 text-neutral-50" />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className="min-h-0 flex-1 [scrollbar-width:thin] [scrollbar-color:rgba(190,192,222,0.7)_transparent] overflow-y-auto">
            <MotionConfig reducedMotion="user">
              <AnimatePresence mode="wait" initial={false}>
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: stepDirection > 0 ? -24 : 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: stepDirection > 0 ? 24 : -24 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col gap-3 p-4 sm:p-5"
                  >
                    <ReceiptStepRecipient
                      totalReceiversCount={receivers.length}
                      filteredReceivers={filteredReceivers}
                      receiverId={receiverId}
                      defaultReceiverId={defaultReceiverId}
                      defaultAmount={defaultAmount}
                      searchQuery={searchQuery}
                      onSearchChange={setSearchQuery}
                      onSelectReceiver={handleSelectReceiver}
                    />
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.form
                    id="register-receipt-step-2"
                    key="step-2"
                    noValidate
                    onSubmit={handleContinueToStep3}
                    initial={{ opacity: 0, x: stepDirection > 0 ? -24 : 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: stepDirection > 0 ? 24 : -24 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col gap-4 p-4 sm:p-5"
                  >
                    <ReceiptStepAmountDate
                      selectedReceiver={selectedReceiver}
                      copiedCard={copiedCard}
                      hasSuggestedDebt={hasSuggestedDebt}
                      defaultAmount={defaultAmount}
                      amount={amount}
                      numericAmount={numericAmount}
                      amountError={amountError}
                      paidDate={paidDate}
                      dateError={dateError}
                      onChangeRecipient={() => goToStep(1)}
                      onCopyCard={(card) => void handleCopyCard(card)}
                      onAmountChange={setAmount}
                      onDateChange={setPaidDate}
                    />
                  </motion.form>
                )}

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
                    <ReceiptStepUploadNote
                      selectedReceiver={selectedReceiver}
                      numericAmount={numericAmount}
                      paidDate={paidDate}
                      selectedFile={selectedFile}
                      previewUrl={previewUrl}
                      isDragging={isDragging}
                      note={note}
                      onDraggingChange={setIsDragging}
                      onFileSelect={handleFileSelect}
                      onNoteChange={setNote}
                    />
                  </motion.form>
                )}
              </AnimatePresence>
            </MotionConfig>
          </div>

          {step > 1 && (
            <div className="shrink-0 border-t border-neutral-20/70 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 sm:py-3.5">
              {step === 2 ? (
                <Button
                  type="submit"
                  form="register-receipt-step-2"
                  tone="secondary"
                  size="lg"
                  radius="lg"
                  className={`h-12 w-full bg-secondary-70 font-bold text-white shadow-xs transition-colors hover:bg-secondary-80 ${
                    !isStep2Valid ? 'opacity-65' : ''
                  }`}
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

      <ConfirmDialog
        open={confirmDiscardOpen}
        onOpenChange={setConfirmDiscardOpen}
        title="لغو ثبت رسید؟"
        description="اطلاعات واردشده برای این رسید ذخیره نشده است. با بستن، مقادیر پاک می‌شوند."
        confirmLabel="بستن و پاک‌کردن"
        tone="danger"
        onConfirm={() => {
          setConfirmDiscardOpen(false);
          onOpenChange(false);
        }}
      />
    </>
  );
};

import React, { useState } from 'react';
import { Check, Clock, ExternalLink, FileText, Trash2, X } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { formatNumber, toPersianDigits } from '@/utils/format';
import { sanitizeExternalUrl } from '@/utils/url';
import type { Receipt } from '../types';
import { DongModalHeader } from './DongModalHeader';

interface ReceiptDetailsModalProps {
  receipt: Receipt | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove?: (receipt: Receipt) => void;
  onReject?: (receipt: Receipt) => void;
  onDelete?: (receipt: Receipt) => Promise<boolean | void> | boolean | void;
  isDeleting?: boolean;
}

export const ReceiptDetailsModal: React.FC<ReceiptDetailsModalProps> = ({
  receipt,
  open,
  onOpenChange,
  onApprove,
  onReject,
  onDelete,
  isDeleting = false,
}) => {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setConfirmingDelete(false);
    onOpenChange(nextOpen);
  };

  if (!receipt) return null;

  const canApprove =
    receipt.canConfirm ??
    (receipt.status === 'pending' && receipt.receiver.isCurrentUser);
  const canReject =
    receipt.canReject ??
    (receipt.status === 'pending' && receipt.receiver.isCurrentUser);
  const canDelete = Boolean(
    onDelete &&
    (receipt.canDelete ??
      (receipt.status === 'pending' && receipt.sender.isCurrentUser)),
  );
  const isCanceled = receipt.status === 'canceled';

  const safeImageUrl = sanitizeExternalUrl(receipt.imageUrl);
  const isPdfAttachment = Boolean(
    safeImageUrl &&
    (receipt.attachmentMimeType?.toLowerCase() === 'application/pdf' ||
      receipt.attachmentFileName?.toLowerCase().endsWith('.pdf') ||
      (!receipt.attachmentMimeType &&
        safeImageUrl.split('?')[0]?.toLowerCase().endsWith('.pdf'))),
  );
  const showUploadedImage =
    Boolean(safeImageUrl) &&
    !isPdfAttachment &&
    failedImageUrl !== safeImageUrl;
  const showUnpreviewableAttachment =
    Boolean(safeImageUrl) &&
    (isPdfAttachment || failedImageUrl === safeImageUrl);

  const statusMeta =
    receipt.status === 'approved'
      ? {
          label: 'تأیید شده',
          proofTag: 'موفق',
          pillClass: 'border-success-30 bg-success-10 text-success-60',
          proofIconBg: 'bg-success-20 text-success-60',
          proofIcon: <Check className="size-4 stroke-[2.5]" />,
        }
      : receipt.status === 'rejected' || receipt.status === 'canceled'
        ? {
            label: isCanceled ? 'لغو شده' : 'رد شده',
            proofTag: isCanceled ? 'لغو شده' : 'رد شده',
            pillClass: 'border-danger-30 bg-danger-10 text-danger-50',
            proofIconBg: 'bg-danger-20 text-danger-50',
            proofIcon: <X className="size-4 stroke-[2.5]" />,
          }
        : {
            label: receipt.receiver.isCurrentUser
              ? 'در انتظار بررسی شما'
              : 'در انتظار بررسی',
            proofTag: 'موفق',
            pillClass: 'border-warning-30 bg-warning-10 text-warning-60',
            proofIconBg: 'bg-success-20 text-success-60',
            proofIcon: <Check className="size-4 stroke-[2.5]" />,
          };

  const titleText = receipt.receiver.isCurrentUser
    ? 'جزئیات رسید دریافتی'
    : 'جزئیات رسید ارسالی';
  const descriptionText = receipt.receiver.isCurrentUser
    ? `رسید ارسال‌شده توسط ${receipt.sender.name}`
    : `رسید ارسال‌شده برای ${receipt.receiver.name}`;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[92dvh] max-w-2xl flex-col overflow-hidden">
        <DongModalHeader
          icon={<FileText className="size-5 text-white" />}
          title={titleText}
          description={descriptionText}
          onClose={() => handleOpenChange(false)}
        />

        <div className="flex min-h-0 flex-1 [scrollbar-width:thin] [scrollbar-color:rgba(190,192,222,0.7)_transparent] flex-col gap-4 overflow-y-auto p-5">
          {/* Two-Column Body: Details (Right in RTL) + Transfer Proof Slip (Left in RTL) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            {/* Right Column: Amount, Parties, Date, Note, Status */}
            <div className="flex flex-col gap-3 sm:col-span-7">
              {/* Highlight Amount Card */}
              <div className="flex flex-col items-center justify-center rounded-2xl border border-secondary-40/60 bg-secondary-10/60 px-4 py-4 text-center">
                <span className="text-caption font-medium text-neutral-60">
                  مبلغ رسید
                </span>
                <span className="mt-1 text-2xl font-extrabold text-primary-80 tabular-nums">
                  {formatNumber(receipt.amount)} تومان
                </span>
              </div>

              {/* Receiver & Sender */}
              <div className="grid grid-cols-2 gap-3 text-caption">
                <div className="rounded-2xl border border-primary-20/80 bg-white p-3.5 text-start">
                  <span className="mb-1 block text-[11px] text-neutral-60">
                    گیرنده
                  </span>
                  <span className="block truncate font-bold text-primary-80">
                    {receipt.receiver.name}
                  </span>
                </div>
                <div className="rounded-2xl border border-primary-20/80 bg-white p-3.5 text-start">
                  <span className="mb-1 block text-[11px] text-neutral-60">
                    فرستنده
                  </span>
                  <span className="block truncate font-bold text-primary-80">
                    {receipt.sender.name}
                  </span>
                </div>
              </div>

              {/* Date & Time */}
              <div className="rounded-2xl border border-primary-20/80 bg-white p-3.5 text-start text-caption">
                <span className="mb-1 block text-[11px] text-neutral-60">
                  تاریخ و ساعت
                </span>
                <span className="font-bold text-primary-80 tabular-nums">
                  {toPersianDigits(receipt.date)}
                  {receipt.time ? ` • ${toPersianDigits(receipt.time)}` : ''}
                </span>
              </div>

              {/* Sender Note */}
              <div className="rounded-2xl border border-primary-20/80 bg-white p-3.5 text-start text-caption">
                <span className="mb-1 block text-[11px] text-neutral-60">
                  توضیحات فرستنده
                </span>
                <p className="leading-relaxed font-medium text-neutral-80">
                  {receipt.note?.trim() || 'توضیحی ثبت نشده است.'}
                </p>
              </div>

              {/* Status Row */}
              <div className="flex items-center justify-between px-1 pt-0.5 text-caption">
                <span className="font-medium text-neutral-60">وضعیت</span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${statusMeta.pillClass}`}
                >
                  {receipt.status === 'pending' && (
                    <Clock className="size-3.5" />
                  )}
                  {statusMeta.label}
                </span>
              </div>

              {receipt.warnings && receipt.warnings.length > 0 && (
                <div className="rounded-2xl border border-warning-30 bg-warning-10/60 p-3 text-start text-xs leading-relaxed text-warning-60">
                  {receipt.warnings.map((w) => (
                    <p key={w.code}>
                      {w.code === 'SETTLEMENT_BALANCE_CHANGED'
                        ? 'تراز یا اعضای گروه پس از ثبت این رسید تغییر کرده‌اند. پیش از تأیید مبلغ را بررسی کنید.'
                        : w.code === 'PAYMENT_EXCEEDS_CURRENT_DEBT'
                          ? 'مبلغ این رسید از بدهی فعلی بیشتر است.'
                          : w.message}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Left Column: Proof Slip Preview */}
            <div className="flex flex-col sm:col-span-5">
              {showUploadedImage && safeImageUrl ? (
                <div className="relative flex h-full min-h-60 flex-col justify-between overflow-hidden rounded-2xl border border-primary-20/80 bg-neutral-10/40 p-3">
                  <img
                    src={safeImageUrl}
                    alt="تصویر فیش واریز"
                    loading="lazy"
                    onError={() => setFailedImageUrl(safeImageUrl)}
                    className="h-full max-h-70 w-full flex-1 rounded-xl object-contain"
                  />
                  <a
                    href={safeImageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-secondary-30 bg-white py-1.5 text-xs font-bold text-secondary-70 transition-colors hover:bg-secondary-10"
                  >
                    <ExternalLink className="size-3.5" />
                    مشاهده تصویر کامل
                  </a>
                </div>
              ) : showUnpreviewableAttachment && safeImageUrl ? (
                <div className="flex h-full min-h-60 flex-col items-center justify-between gap-3 rounded-2xl border border-primary-20/80 bg-neutral-10/40 p-4 text-center">
                  <div className="flex flex-1 flex-col items-center justify-center gap-2.5">
                    <div className="flex size-14 items-center justify-center rounded-2xl border border-secondary-30 bg-white text-secondary-70 shadow-2xs">
                      <FileText className="size-7" />
                    </div>
                    <div className="space-y-1">
                      <span className="block text-xs font-bold text-primary-80">
                        {isPdfAttachment
                          ? 'فایل PDF رسید پرداخت'
                          : 'فایل رسید پیوست‌شده'}
                      </span>
                      {receipt.attachmentFileName && (
                        <span
                          dir="ltr"
                          className="mx-auto block max-w-44 truncate text-[11px] font-medium text-neutral-60"
                        >
                          {receipt.attachmentFileName}
                        </span>
                      )}
                      {!isPdfAttachment && (
                        <span className="block text-[11px] text-neutral-60">
                          پیش‌نمایش این فرمت در مرورگر پشتیبانی نمی‌شود.
                        </span>
                      )}
                    </div>
                  </div>
                  <a
                    href={safeImageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-secondary-30 bg-white py-2 text-xs font-bold text-secondary-70 transition-colors hover:bg-secondary-10"
                  >
                    <ExternalLink className="size-3.5" />
                    {isPdfAttachment
                      ? 'مشاهده / دانلود فایل PDF'
                      : 'باز کردن / دانلود فایل'}
                  </a>
                </div>
              ) : (
                <div className="flex h-full min-h-60 flex-col justify-between rounded-2xl border border-primary-20/80 bg-white p-4 shadow-2xs">
                  {/* Top Header */}
                  <div className="flex flex-col items-center gap-2 text-center">
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex size-9 items-center justify-center rounded-xl ${statusMeta.proofIconBg}`}
                      >
                        {statusMeta.proofIcon}
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          receipt.status === 'rejected' ||
                          receipt.status === 'canceled'
                            ? 'border-danger-30 bg-danger-10 text-danger-50'
                            : 'border-success-30 bg-success-10 text-success-60'
                        }`}
                      >
                        {statusMeta.proofTag}
                      </span>
                    </div>

                    <span className="mt-1 text-caption font-semibold text-neutral-60">
                      رسید انتقال وجه
                    </span>
                    <span className="text-lg font-extrabold text-primary-80 tabular-nums">
                      {formatNumber(receipt.amount)} تومان
                    </span>
                  </div>

                  {/* Receipt Details Lines */}
                  <div className="my-3 flex flex-col divide-y divide-neutral-20/70 text-[11px]">
                    <div className="flex items-center justify-between py-2">
                      <span className="text-neutral-60">مبدأ</span>
                      <span className="font-bold text-primary-80">
                        {receipt.sender.name}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-neutral-60">مقصد</span>
                      <span className="font-bold text-primary-80">
                        {receipt.receiver.name}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-neutral-60">تاریخ</span>
                      <span className="font-semibold text-neutral-70 tabular-nums">
                        {toPersianDigits(receipt.date)}
                      </span>
                    </div>
                    {receipt.trackingCode && (
                      <div className="flex items-center justify-between py-2">
                        <span className="text-neutral-60">کد پیگیری</span>
                        <span
                          dir="ltr"
                          className="font-bold text-secondary-70 tabular-nums"
                        >
                          {/^\d+$/.test(receipt.trackingCode)
                            ? `#${toPersianDigits(receipt.trackingCode)}`
                            : toPersianDigits(receipt.trackingCode)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl bg-neutral-10/70 py-2 text-center text-[11px] font-medium text-neutral-60">
                    فیش انتقال کارت‌به‌کارت
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="mt-1 flex items-center gap-2.5">
            {canApprove || canReject ? (
              <>
                {canApprove && (
                  <Button
                    type="button"
                    className="text-button h-11 flex-1 cursor-pointer rounded-xl bg-success-60 font-bold text-white shadow-sm hover:bg-success-50"
                    onClick={() => {
                      onApprove?.(receipt);
                      handleOpenChange(false);
                    }}
                  >
                    <Check className="me-1.5 size-4" />
                    تأیید رسید
                  </Button>
                )}
                {canReject && (
                  <Button
                    type="button"
                    variant="outline"
                    className="text-button h-11 flex-1 cursor-pointer rounded-xl border-danger-30 bg-danger-10/50 font-bold text-danger-50 hover:bg-danger-10"
                    onClick={() => {
                      onReject?.(receipt);
                      handleOpenChange(false);
                    }}
                  >
                    <X className="me-1.5 size-4" />
                    رد رسید
                  </Button>
                )}
              </>
            ) : canDelete ? (
              confirmingDelete ? (
                <div className="flex w-full items-center gap-2 rounded-xl border border-danger-30 bg-danger-10/50 p-2">
                  <span className="flex-1 text-xs font-bold text-danger-50">
                    این رسید لغو و حذف شود؟
                  </span>
                  <Button
                    type="button"
                    disabled={isDeleting}
                    className="h-9 cursor-pointer rounded-lg bg-danger-50 px-4 text-xs font-bold text-white hover:bg-danger-60"
                    onClick={() => {
                      void Promise.resolve(onDelete?.(receipt)).then((ok) => {
                        if (ok !== false) {
                          handleOpenChange(false);
                        }
                      });
                    }}
                  >
                    {isDeleting ? 'در حال حذف...' : 'تأیید حذف'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isDeleting}
                    className="h-9 cursor-pointer rounded-lg px-3 text-xs"
                    onClick={() => setConfirmingDelete(false)}
                  >
                    انصراف
                  </Button>
                </div>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 cursor-pointer rounded-xl border-danger-30 bg-danger-10/40 px-4 text-xs font-bold text-danger-50 hover:bg-danger-10"
                    onClick={() => setConfirmingDelete(true)}
                  >
                    <Trash2 className="me-1.5 size-4" />
                    لغو و حذف رسید
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="ms-auto h-10 cursor-pointer rounded-xl px-6"
                    onClick={() => handleOpenChange(false)}
                  >
                    بستن
                  </Button>
                </>
              )
            ) : (
              <Button
                type="button"
                variant="outline"
                className="ms-auto h-10 cursor-pointer rounded-xl px-6"
                onClick={() => handleOpenChange(false)}
              >
                بستن
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

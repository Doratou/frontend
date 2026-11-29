import React from 'react';
import { FileText, Check, X } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { DialogTitleBar } from '@/components/custom/dialog-title-bar';
import { Button } from '@/components/ui/button';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { Receipt } from '../types';

interface ReceiptDetailsModalProps {
  receipt: Receipt | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove?: (receipt: Receipt) => void;
  onReject?: (receipt: Receipt) => void;
}

export const ReceiptDetailsModal: React.FC<ReceiptDetailsModalProps> = ({
  receipt,
  open,
  onOpenChange,
  onApprove,
  onReject,
}) => {
  if (!receipt) return null;

  const isPendingReceived =
    receipt.status === 'pending' && receipt.receiver.isCurrentUser;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitleBar
          icon={<FileText className="size-5 text-white" />}
          title="جزئیات رسید پرداخت"
          description={`رسید شماره ${receipt.trackingCode ?? receipt.id}`}
          onClose={() => onOpenChange(false)}
          tone="secondary"
        />

        <div className="flex flex-col gap-4 p-5">
          {/* Header Status Card */}
          <div className="flex items-center justify-between rounded-2xl bg-neutral-10 p-3.5 border border-neutral-20">
            <div>
              <span className="text-caption text-neutral-60 block">مبلغ رسید</span>
              <span className="text-heading-5 font-bold text-primary-80">
                {formatNumber(receipt.amount)} تومان
              </span>
            </div>
            <div className="text-left">
              <span className="text-caption text-neutral-60 block">وضعیت</span>
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-caption font-bold ${
                  receipt.status === 'approved'
                    ? 'bg-success-10 text-success-50'
                    : receipt.status === 'rejected'
                      ? 'bg-danger-10 text-danger-50'
                      : 'bg-warning-10 text-warning-50'
                }`}
              >
                {receipt.status === 'approved'
                  ? 'تأیید شده'
                  : receipt.status === 'rejected'
                    ? 'رد شده'
                    : 'در انتظار بررسی'}
              </span>
            </div>
          </div>

          {/* Parties */}
          <div className="grid grid-cols-2 gap-3 text-caption">
            <div className="rounded-xl border border-neutral-20 p-3">
              <span className="text-neutral-50 block mb-1">فرستنده (واریزکننده)</span>
              <span className="font-bold text-neutral-80">{receipt.sender.name}</span>
            </div>
            <div className="rounded-xl border border-neutral-20 p-3">
              <span className="text-neutral-50 block mb-1">گیرنده وجه</span>
              <span className="font-bold text-neutral-80">{receipt.receiver.name}</span>
            </div>
          </div>

          {/* Date & Tracking */}
          <div className="flex items-center justify-between text-caption text-neutral-70 px-1">
            <span>تاریخ ثبت: {toPersianDigits(receipt.date)} {receipt.time ? `- ${toPersianDigits(receipt.time)}` : ''}</span>
            {receipt.trackingCode && (
              <span>کد پیگیری: {toPersianDigits(receipt.trackingCode)}</span>
            )}
          </div>

          {receipt.note && (
            <div className="rounded-xl bg-secondary-10/40 border border-secondary-20/50 p-3 text-caption text-secondary-80">
              <span className="font-bold block mb-0.5">یادداشت:</span>
              <span>{receipt.note}</span>
            </div>
          )}

          {/* Proof Image Box (Mock) */}
          <div className="flex flex-col gap-1.5">
            <span className="text-caption font-bold text-neutral-70">
              تصویر فیش واریز
            </span>
            <div className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-2xl border border-neutral-30 bg-neutral-10">
              <div className="flex flex-col items-center gap-1.5 text-neutral-50">
                <FileText className="size-10 text-neutral-40" />
                <span className="text-caption font-medium">تصویر رسید پیوست شده است</span>
                <span className="text-[11px] text-neutral-40">فیش انتقال کارت‌به‌کارت</span>
              </div>
            </div>
          </div>

          {/* Action buttons if current user is receiver and pending */}
          <div className="mt-2 flex items-center justify-end gap-2.5">
            {isPendingReceived ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  className="border-danger-30 text-danger-50 hover:bg-danger-10"
                  onClick={() => {
                    onReject?.(receipt);
                    onOpenChange(false);
                  }}
                >
                  <X className="size-4 ml-1" />
                  رد رسید
                </Button>
                <Button
                  type="button"
                  className="bg-success-50 hover:bg-success-60 text-white"
                  onClick={() => {
                    onApprove?.(receipt);
                    onOpenChange(false);
                  }}
                >
                  <Check className="size-4 ml-1" />
                  تأیید رسید
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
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

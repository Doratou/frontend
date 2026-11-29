import React, { useState } from 'react';
import { UploadCloud, CheckCircle2, UserCheck } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { DialogTitleBar } from '@/components/custom/dialog-title-bar';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/custom/loading-button';
import { toast } from '@/components/custom/toast';
import { formatNumber, toPersianDigits } from '@/utils/format';
import { uploadAttachment } from '@/lib/api/attachments';
import { getApiErrorMessage } from '@/lib/api/error';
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
  const creditors = members.filter((m) => !m.isCurrentUser);
  const [receiverId, setReceiverId] = useState(
    defaultReceiverId ?? creditors[0]?.id ?? '',
  );
  const [amount, setAmount] = useState(defaultAmount ? String(defaultAmount) : '');
  const [date] = useState('امروز');
  const [trackingCode, setTrackingCode] = useState('');
  const [note, setNote] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!receiverId) {
      toast.error('لطفاً دریافت‌کننده وجه را انتخاب کنید.');
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      toast.error('لطفاً مبلغ معتبری وارد کنید.');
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

      const fullNote = [
        note.trim(),
        trackingCode.trim() ? `کد پیگیری: ${trackingCode.trim()}` : '',
      ]
        .filter(Boolean)
        .join(' | ');

      await onCreateSettlement({
        to_member_id: Number(receiverId),
        amount_toman: numericAmount,
        note: fullNote || null,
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
      <DialogContent className="max-w-md">
        <DialogTitleBar
          icon={<UserCheck className="size-5 text-white" />}
          title="ثبت رسید پرداخت"
          description="رسید واریز وجه را جهت تأیید گیرنده ثبت کنید"
          onClose={() => onOpenChange(false)}
          tone="secondary"
        />

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-5">
          {/* Receiver Selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-caption font-bold text-primary-80">
              دریافت‌کننده وجه
            </label>
            <div className="grid grid-cols-2 gap-2">
              {creditors.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setReceiverId(m.id)}
                  className={`flex items-center gap-2 rounded-xl border p-2.5 text-right transition-colors cursor-pointer ${
                    receiverId === m.id
                      ? 'border-secondary-60 bg-secondary-10 text-secondary-80 font-bold'
                      : 'border-neutral-20 bg-white text-neutral-70 hover:bg-neutral-10'
                  }`}
                >
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-20 text-caption font-bold text-primary-80">
                    {m.name[0]}
                  </div>
                  <span className="truncate text-caption">{m.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Amount */}
          <div className="flex flex-col gap-1.5">
            <label className="text-caption font-bold text-primary-80">
              مبلغ پرداختی (تومان)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={amount ? formatNumber(Number(amount)) : ''}
              onChange={(e) => {
                const raw = e.target.value.replace(/[^0-9]/g, '');
                setAmount(raw);
              }}
              placeholder="مثلاً ۴۵۰,۰۰۰"
              className="w-full rounded-xl border border-neutral-30 bg-white px-3.5 py-2.5 text-button-sm text-neutral-80 outline-none transition-colors focus:border-secondary-60 focus:ring-1 focus:ring-secondary-60"
            />
          </div>

          {/* Date & Tracking */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-caption font-medium text-neutral-70">
                تاریخ پرداخت
              </label>
              <input
                type="text"
                readOnly
                value={toPersianDigits(date)}
                className="w-full rounded-xl border border-neutral-20 bg-neutral-10 px-3 py-2 text-caption text-neutral-70"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-caption font-medium text-neutral-70">
                کد رهگیری (اختیاری)
              </label>
              <input
                type="text"
                value={trackingCode}
                onChange={(e) => setTrackingCode(e.target.value)}
                placeholder="مثلاً ۹۸۷۶۵۴"
                className="w-full rounded-xl border border-neutral-30 bg-white px-3 py-2 text-caption text-neutral-80 outline-none focus:border-secondary-60"
              />
            </div>
          </div>

          {/* File Upload / Dropzone */}
          <div className="flex flex-col gap-1.5">
            <label className="text-caption font-medium text-neutral-70">
              تصویر فیش واریز
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-secondary-40/60 bg-secondary-10/30 p-4 transition-colors hover:bg-secondary-10/60">
              <UploadCloud className="size-7 text-secondary-60 mb-1" />
              <span className="text-caption font-medium text-primary-80">
                {selectedFile?.name ?? 'برای انتخاب تصویر فیش اینجا کلیک کنید'}
              </span>
              <span className="text-[10px] text-neutral-50">
                PNG, JPG یا PDF حداکثر ۵ مگابایت
              </span>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  setSelectedFile(file);
                }}
              />
            </label>
          </div>

          {/* Note */}
          <div className="flex flex-col gap-1.5">
            <label className="text-caption font-medium text-neutral-70">
              توضیحات (اختیاری)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثلاً تسویه سهم بنزین و ویلا"
              className="w-full rounded-xl border border-neutral-30 bg-white px-3 py-2 text-caption text-neutral-80 outline-none focus:border-secondary-60"
            />
          </div>

          {/* Actions */}
          <div className="mt-2 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              انصراف
            </Button>
            <LoadingButton
              type="submit"
              isLoading={isLoading}
              className="bg-secondary-70 hover:bg-secondary-80 text-white"
            >
              <CheckCircle2 className="size-4 ml-1.5" />
              ثبت و ارسال رسید
            </LoadingButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

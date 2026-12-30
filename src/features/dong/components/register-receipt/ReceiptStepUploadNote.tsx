import React from 'react';
import { Camera, Check, Trash2, UploadCloud } from 'lucide-react';
import { TextareaField } from '@/components/custom/textarea-field';
import { formatPersianLongDate } from '@/lib/persian-date';
import { formatNumber, toPersianDigits } from '@/utils/format';
import { MAX_SETTLEMENT_NOTE_LENGTH } from '../../api/dong-api';
import type { DongMember } from '../../types';
import {
  RECEIPT_FILE_ACCEPT,
  formatReceiptFileSize,
} from '../../utils/receipt-file';
import { formatCardNumber } from './receipt-format';

interface ReceiptStepUploadNoteProps {
  selectedReceiver?: DongMember;
  numericAmount: number;
  paidDate: string | null;
  selectedFile: File | null;
  previewUrl: string | null;
  isDragging: boolean;
  note: string;
  onDraggingChange: (dragging: boolean) => void;
  onFileSelect: (file: File | null) => void;
  onNoteChange: (note: string) => void;
}

export const ReceiptStepUploadNote: React.FC<ReceiptStepUploadNoteProps> = ({
  selectedReceiver,
  numericAmount,
  paidDate,
  selectedFile,
  previewUrl,
  isDragging,
  note,
  onDraggingChange,
  onFileSelect,
  onNoteChange,
}) => {
  return (
    <>
      {selectedReceiver && (
        <div className="flex flex-col gap-2 rounded-2xl border border-primary-20/80 bg-neutral-10/60 p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-neutral-60">
              نام دریافت‌کننده
            </span>
            <span className="font-bold text-secondary-80">
              {selectedReceiver.name}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-neutral-60">مبلغ پرداختی</span>
            <span className="font-extrabold text-primary-80 tabular-nums">
              {formatNumber(numericAmount)} تومان
            </span>
          </div>

          {selectedReceiver.cardNumber && (
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-neutral-60">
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
              <span className="font-medium text-neutral-60">تاریخ پرداخت</span>
              <span className="font-bold text-primary-80 tabular-nums">
                {formatPersianLongDate(`${paidDate}T12:00:00Z`)}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <span className="text-caption font-bold text-primary-80">
          تصویر رسید یا فیش (اختیاری)
        </span>
        <label
          onDragOver={(e) => {
            e.preventDefault();
            onDraggingChange(true);
          }}
          onDragLeave={() => onDraggingChange(false)}
          onDrop={(e) => {
            e.preventDefault();
            onDraggingChange(false);
            onFileSelect(e.dataTransfer.files?.[0] ?? null);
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
          <span className="text-[11px] text-neutral-60">
            حداکثر ۵ مگابایت • فایل تصویر (JPG، PNG، WebP)
          </span>
          <input
            type="file"
            accept={RECEIPT_FILE_ACCEPT}
            className="hidden"
            onChange={(e) => {
              onFileSelect(e.target.files?.[0] ?? null);
              e.target.value = '';
            }}
          />
        </label>

        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-secondary-30 bg-white px-3 py-2 text-caption font-bold text-secondary-80 transition-colors hover:bg-secondary-10/60 sm:hidden">
          <Camera className="size-4 shrink-0" aria-hidden="true" />
          <span>گرفتن عکس با دوربین</span>
          <input
            type="file"
            accept={RECEIPT_FILE_ACCEPT}
            capture="environment"
            className="hidden"
            onChange={(e) => {
              onFileSelect(e.target.files?.[0] ?? null);
              e.target.value = '';
            }}
          />
        </label>

        {selectedFile && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-primary-20/80 bg-white px-3 py-2 shadow-2xs">
            <div className="flex min-w-0 items-center gap-2.5">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="پیش‌نمایش تصویر رسید"
                  className="size-10 shrink-0 rounded-lg border border-neutral-20 object-cover"
                />
              ) : (
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-success-10 text-success-60">
                  <Check className="size-3.5 stroke-[2.5]" />
                </div>
              )}
              <div className="min-w-0 text-start">
                <span
                  dir="ltr"
                  className="block truncate text-xs font-bold text-primary-80"
                >
                  {selectedFile.name}
                </span>
                <span className="block text-[11px] text-neutral-60 tabular-nums">
                  {toPersianDigits(formatReceiptFileSize(selectedFile.size))}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onFileSelect(null)}
              aria-label="حذف فایل پیوست"
              className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-danger-30 bg-danger-10/40 text-danger-50 transition-colors hover:bg-danger-10 focus-visible:outline-2 focus-visible:outline-ring sm:size-8"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        )}
      </div>

      <TextareaField
        label="توضیحات (اختیاری)"
        fieldSize="lg"
        rows={2}
        maxLength={MAX_SETTLEMENT_NOTE_LENGTH}
        value={note}
        onChange={(e) => onNoteChange(e.target.value)}
        placeholder="مثلاً پرداخت کارت‌به‌کارت سهم خرید مواد غذایی"
      />
    </>
  );
};

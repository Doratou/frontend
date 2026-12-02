import React from 'react';
import { Check, Tag, Trash2, UploadCloud } from 'lucide-react';
import { toPersianDigits } from '@/utils/format';
import { RECEIPT_FILE_ACCEPT } from '../../utils/receipt-file';
import type { PendingFile } from './expense-split-utils';

interface ExpenseAttachmentsBoxProps {
  variant: 'mobile' | 'desktop';
  files: PendingFile[];
  onAddFiles: (files: FileList | null) => void;
  onRemoveFile: (index: number) => void;
}

export const ExpenseAttachmentsBox: React.FC<ExpenseAttachmentsBoxProps> = ({
  variant,
  files,
  onAddFiles,
  onRemoveFile,
}) => {
  if (variant === 'mobile') {
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-secondary-20/70 bg-white p-4">
        <h3 className="text-sm font-bold text-primary-80">
          فاکتور یا فیش (اختیاری، تا ۵ فایل)
        </h3>
        <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-secondary-40/60 bg-secondary-10/20 p-4 text-center">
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
            accept={RECEIPT_FILE_ACCEPT}
            className="hidden"
            onChange={(e) => {
              onAddFiles(e.target.files);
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
                  className="max-w-50 truncate text-xs font-medium text-primary-80"
                >
                  {file.name}
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveFile(idx)}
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
    );
  }

  return (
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

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-secondary-40/60 bg-secondary-10/20 p-5 text-center transition-colors hover:bg-secondary-10/40">
          <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-secondary-10 text-secondary-70">
            <UploadCloud className="size-5" />
          </div>
          <span className="mb-1 text-caption font-medium text-neutral-70">
            فاکتور را اینجا رها کنید
          </span>
          <span className="mb-3 text-[11px] text-neutral-60">
            حداکثر ۵ مگابایت • JPG, PNG یا PDF
          </span>
          <span className="rounded-xl border border-secondary-40 bg-white px-4 py-1.5 text-caption font-bold text-secondary-70 shadow-xs">
            انتخاب فایل
          </span>
          <input
            type="file"
            multiple
            accept={RECEIPT_FILE_ACCEPT}
            className="hidden"
            onChange={(e) => {
              onAddFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </label>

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
                  <span className="block text-[11px] text-neutral-60 tabular-nums">
                    {toPersianDigits(file.size)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onRemoveFile(idx)}
                aria-label="حذف فایل"
                className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-danger-30 text-danger-50 transition-colors hover:bg-danger-10 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

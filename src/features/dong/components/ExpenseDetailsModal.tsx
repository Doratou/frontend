import React from 'react';
import { Receipt as ReceiptIcon, Calendar, User, FileText } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { DialogTitleBar } from '@/components/custom/dialog-title-bar';
import { Button } from '@/components/ui/button';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { DongMember, Expense } from '../types';

interface ExpenseDetailsModalProps {
  expense: Expense | null;
  members?: DongMember[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ExpenseDetailsModal: React.FC<ExpenseDetailsModalProps> = ({
  expense,
  members = [],
  open,
  onOpenChange,
}) => {
  if (!expense) return null;
  const membersById = new Map(members.map((m) => [m.id, m]));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogTitleBar
          icon={<ReceiptIcon className="size-5 text-white" />}
          title={expense.title}
          description={expense.subtitle ?? 'جزئیات فاکتور و تقسیم دنگ'}
          onClose={() => onOpenChange(false)}
          tone="secondary"
        />

        <div className="flex max-h-[75vh] flex-col gap-4 overflow-y-auto p-5">
          {/* Main Info Card */}
          <div className="flex items-center justify-between rounded-2xl border border-secondary-20/60 bg-secondary-10/40 p-4">
            <div>
              <span className="block text-caption text-neutral-60">
                مبلغ کل هزینه
              </span>
              <span className="text-heading-4 font-bold text-primary-80">
                {formatNumber(expense.amount)} تومان
              </span>
            </div>
            <div className="text-left">
              <span className="block text-caption text-neutral-60">سهم من</span>
              <span className="text-heading-5 font-bold text-secondary-70">
                {formatNumber(expense.myShare)} تومان
              </span>
            </div>
          </div>

          {/* Details Row */}
          <div className="grid grid-cols-2 gap-3 text-caption">
            <div className="flex items-center gap-2 rounded-xl border border-neutral-20 p-2.5">
              <User className="size-4 text-secondary-60" />
              <div>
                <span className="block text-[11px] text-neutral-50">
                  پرداخت‌کننده
                </span>
                <span className="font-bold text-neutral-80">
                  {expense.payer.name}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-neutral-20 p-2.5">
              <Calendar className="size-4 text-secondary-60" />
              <div>
                <span className="block text-[11px] text-neutral-50">
                  تاریخ ثبت
                </span>
                <span className="font-bold text-neutral-80">
                  {toPersianDigits(expense.date)}
                </span>
              </div>
            </div>
          </div>

          {expense.description && (
            <div className="rounded-xl border border-neutral-20 bg-neutral-10 p-3 text-caption text-neutral-70">
              <span className="mb-1 block font-bold text-neutral-80">
                توضیحات فاکتور:
              </span>
              <p>{expense.description}</p>
            </div>
          )}

          {/* Attachments */}
          {expense.attachments && expense.attachments.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-caption font-bold text-neutral-80">
                فاکتورهای پیوست‌شده (
                {toPersianDigits(expense.attachments.length)})
              </span>
              <div className="flex flex-wrap gap-2">
                {expense.attachments.map((file, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-1.5 rounded-xl border border-secondary-30 bg-secondary-10/40 px-3 py-1.5 text-caption text-secondary-80"
                  >
                    <FileText className="size-4 text-secondary-60" />
                    <span className="max-w-[150px] truncate">{file}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Split Breakdown */}
          <div className="flex flex-col gap-2">
            <span className="text-caption font-bold text-neutral-80">
              اعضای مشمول و سهم هر نفر
            </span>
            <div className="divide-y divide-neutral-20 overflow-hidden rounded-2xl border border-neutral-20 bg-white">
              {expense.participants.map((p, idx) => {
                const member = membersById.get(p.memberId);
                const memberName = member?.name ?? `عضو ${p.memberId}`;
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 text-caption"
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex size-7 items-center justify-center rounded-full bg-primary-20 text-[11px] font-bold text-primary-80">
                        {memberName[0]}
                      </div>
                      <span className="font-medium text-neutral-80">
                        {memberName}
                      </span>
                    </div>
                    <span className="font-bold text-primary-80">
                      {formatNumber(p.share)} تومان
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-2 flex justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              بستن
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

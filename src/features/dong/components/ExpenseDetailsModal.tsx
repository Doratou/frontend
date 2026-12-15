import React, { useMemo, useState } from 'react';
import {
  Calendar,
  ExternalLink,
  FileText,
  Paperclip,
  Pencil,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { formatNumber, toPersianDigits } from '@/utils/format';
import { sanitizeExternalUrl } from '@/utils/url';
import type { DongMember, Expense } from '../types';

interface ExpenseDetailsModalProps {
  expense: Expense | null;
  members?: DongMember[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: (expense: Expense) => void;
  onDelete?: (expense: Expense) => Promise<boolean | void> | boolean | void;
  isDeleting?: boolean;
}

const PAPER_BG = '#f5f2e9';

function ReceiptScallopedEdge({ flip = false }: { flip?: boolean }) {
  const teeth = Array.from({ length: 24 }, (_, i) => {
    const x = i * 20;
    return `L ${x + 4} 0 A 6 6 0 0 0 ${x + 16} 0 L ${x + 20} 0`;
  }).join(' ');

  return (
    <svg
      viewBox="0 0 480 10"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`block h-[10px] w-full shrink-0 text-[#f5f2e9] ${
        flip ? 'scale-y-[-1]' : ''
      }`}
    >
      <path d={`M 0 10 L 0 0 ${teeth} L 480 10 Z`} fill="currentColor" />
    </svg>
  );
}

function buildBarcodePattern(seed: string): { x: number; width: number }[] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  let state = hash >>> 0 || 9482749;
  const nextRand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };

  const bars: { x: number; width: number }[] = [];
  let cursor = 2;
  const totalWidth = 216;
  const widths = [1.4, 2.2, 3.4, 1.6, 2.8];

  while (cursor < totalWidth - 4) {
    const r = nextRand();
    const w = widths[r % widths.length]!;
    const gap = 1.6 + ((r >>> 4) % 3) * 1.1;
    if (cursor + w <= totalWidth) {
      bars.push({ x: cursor, width: w });
    }
    cursor += w + gap;
  }

  return bars;
}

export const ExpenseDetailsModal: React.FC<ExpenseDetailsModalProps> = ({
  expense,
  members = [],
  open,
  onOpenChange,
  onEdit,
  onDelete,
  isDeleting = false,
}) => {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setConfirmingDelete(false);
    onOpenChange(nextOpen);
  };

  const membersById = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members],
  );

  const barcodeBars = useMemo(
    () => buildBarcodePattern(expense?.id ?? 'default'),
    [expense?.id],
  );

  if (!expense) return null;

  const isPaidByMe = Boolean(
    expense.payer.isCurrentUser ||
    members.some((m) => m.isCurrentUser && m.id === expense.payerId),
  );
  const showEdit = Boolean(onEdit && expense.canEdit);
  const showDelete = Boolean(onDelete && expense.canDelete);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[92dvh] max-w-[430px] overflow-visible rounded-none border-0 bg-transparent p-0 shadow-none">
        <div
          className="relative flex max-h-[92dvh] w-full flex-col drop-shadow-[0_22px_40px_rgba(16,20,38,0.34)]"
          style={{ color: '#24221d' }}
        >
          {/* Serrated Paper Top Edge */}
          <ReceiptScallopedEdge />

          {/* Receipt Paper Body */}
          <div
            className="relative min-h-0 flex-1 [scrollbar-width:thin] [scrollbar-color:rgba(160,152,135,0.6)_transparent] overflow-y-auto px-5 pt-3 pb-4 sm:px-6"
            style={{ backgroundColor: PAPER_BG }}
          >
            {/* Subtle Close Button (Top Right in RTL) */}
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="بستن"
              className="absolute top-2.5 right-4 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full border border-[#ddd7c8] bg-white/80 text-[#4c4840] transition-colors hover:bg-white hover:text-[#1e1c18]"
            >
              <X className="size-4" />
            </button>

            {/* Tilted Ink Stamp: Payer indicator (current user vs another member) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute top-2 left-4 flex size-15 -rotate-12 items-center justify-center rounded-full border-2 border-dashed select-none ${
                isPaidByMe
                  ? 'border-[#4b8a5b]/65 bg-[#dcecdf]/55 text-[#387549]/90'
                  : 'border-[#7c7465]/55 bg-[#ece7da]/70 text-[#4f4a40]/90'
              }`}
            >
              <div
                className={`flex size-12 items-center justify-center rounded-full border px-1 ${
                  isPaidByMe ? 'border-[#4b8a5b]/60' : 'border-[#7c7465]/45'
                }`}
              >
                <span className="text-center text-[10px] leading-tight font-extrabold">
                  {isPaidByMe ? 'پرداخت شما' : 'سهم شما'}
                </span>
              </div>
            </div>

            {/* Receipt Header */}
            <div className="mt-3 mb-4 px-8 text-center">
              <DialogTitle className="text-base font-extrabold tracking-tight text-[#1e1d19] sm:text-[17px]">
                صورتحساب و رسید پرداخت
              </DialogTitle>
              <p className="mt-1 truncate text-xs font-medium text-[#5c584f]">
                {expense.title}
                {expense.subtitle ? ` / ${expense.subtitle}` : ''}
              </p>
            </div>

            {/* Dashed Amount Summary Box */}
            <div className="mb-4 rounded-2xl border-[1.5px] border-dashed border-[#6b665b]/75 px-3.5 py-3 text-center">
              <span className="block text-xs font-semibold text-[#47443d]">
                مبلغ کل هزینه:
              </span>
              <span className="mt-1 block text-2xl font-extrabold tracking-tight text-[#1a1915] tabular-nums">
                {formatNumber(expense.amount)} تومان
              </span>

              <div className="mt-2.5 rounded-xl border border-dashed border-[#497a54]/65 bg-[#cbe4cc]/85 px-3 py-1.5 text-caption font-bold text-[#1d3b22] tabular-nums">
                سهم من: {formatNumber(expense.myShare)} تومان
              </div>
            </div>

            {/* Date & Payer Metadata */}
            <div className="flex flex-col gap-2 border-b border-dashed border-[#8c8678]/60 pb-3.5 text-caption">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#4a463f]">
                  <Calendar className="size-3.5 text-[#5c584f]" />
                  تاریخ هزینه:
                </span>
                <span className="font-bold text-[#1f1e1a] tabular-nums">
                  {toPersianDigits(expense.date)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#4a463f]">
                  <User className="size-3.5 text-[#5c584f]" />
                  پرداخت‌کننده:
                </span>
                <span className="font-bold text-[#1f1e1a]">
                  {expense.payer.name}
                </span>
              </div>
            </div>

            {/* Description */}
            {expense.description && (
              <div className="border-b border-dashed border-[#8c8678]/60 py-3.5 text-caption">
                <span className="mb-1 block font-bold text-[#2b2924]">
                  توضیحات فاکتور:
                </span>
                <p className="text-xs leading-relaxed text-[#4f4c44]">
                  — {expense.description}
                </p>
              </div>
            )}

            {/* Attachments with Paperclip Slips */}
            {expense.attachments && expense.attachments.length > 0 && (
              <div className="border-b border-dashed border-[#8c8678]/60 py-3.5">
                <span className="mb-3 block text-caption font-bold text-[#2b2924]">
                  فاکتورهای پیوست‌شده (
                  {toPersianDigits(expense.attachments.length)})
                </span>
                <div className="flex flex-wrap gap-2.5 pt-0.5">
                  {expense.attachments.map((file, i) => {
                    const safeUrl = sanitizeExternalUrl(file.accessUrl);
                    const chipBody = (
                      <>
                        <Paperclip
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-2 left-2 size-3.5 -rotate-12 text-[#5a564e]"
                        />
                        <FileText className="size-3.5 shrink-0 text-[#5a564e]" />
                        <span dir="ltr" className="max-w-[145px] truncate">
                          {file.name}
                        </span>
                        {safeUrl && (
                          <ExternalLink className="size-3 shrink-0 text-[#018576]" />
                        )}
                      </>
                    );

                    return safeUrl ? (
                      <a
                        key={file.id ?? i}
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`مشاهده یا دانلود ${file.name}`}
                        className="relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#cdc4ae] bg-[#fcfbf7] px-3 py-2 text-[11px] font-semibold text-[#1e1d19] shadow-[0_3px_8px_rgba(34,30,22,0.10)] transition-colors hover:border-[#018576] hover:bg-white focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {chipBody}
                      </a>
                    ) : (
                      <div
                        key={file.id ?? i}
                        className="relative inline-flex items-center gap-1.5 rounded-lg border border-[#dfd9cb] bg-[#fcfbf7] px-3 py-2 text-[11px] font-medium text-[#2c2a24] shadow-[0_3px_8px_rgba(34,30,22,0.10)]"
                      >
                        {chipBody}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Split Breakdown */}
            <div className="py-3.5">
              <span className="mb-2 block text-caption font-bold text-[#2b2924]">
                اعضای مشمول و سهم هر نفر
              </span>
              <div className="divide-y divide-dashed divide-[#8c8678]/50">
                {expense.participants.map((p, idx) => {
                  const member = membersById.get(p.memberId);
                  const memberName = member?.name ?? `عضو ${p.memberId}`;
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between py-2 text-caption"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <UserAvatar
                          name={memberName}
                          avatarUrl={member?.avatarUrl}
                          fallbackAvatarUrl={member?.fallbackAvatarUrl}
                          size="xs"
                          className="ring-1 ring-[#8c8678]/35"
                        />
                        <span className="truncate font-medium text-[#2b2924]">
                          {memberName}
                        </span>
                      </div>
                      <span className="shrink-0 font-bold text-[#1e1d19] tabular-nums">
                        {formatNumber(p.share)} تومان
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Edit / Delete Actions (only when permitted by server flags) */}
            {(showEdit || showDelete) && (
              <div className="border-t border-dashed border-[#8c8678]/60 pt-3.5 pb-1">
                {confirmingDelete ? (
                  <div className="flex flex-col gap-2 rounded-xl border border-danger-30 bg-danger-10/60 p-2.5 text-center">
                    <span className="text-xs font-bold text-danger-50">
                      این هزینه به‌طور کامل حذف شود؟
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => {
                          void Promise.resolve(onDelete?.(expense)).then(
                            (ok) => {
                              if (ok !== false) setConfirmingDelete(false);
                            },
                          );
                        }}
                        className="flex h-9 flex-1 cursor-pointer items-center justify-center rounded-lg bg-danger-50 text-xs font-bold text-white transition-colors hover:bg-danger-60 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isDeleting ? 'در حال حذف...' : 'تأیید حذف'}
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => setConfirmingDelete(false)}
                        className="flex h-9 flex-1 cursor-pointer items-center justify-center rounded-lg border border-[#cfc8b6] bg-white text-xs font-bold text-[#3b3830] hover:bg-[#faf8f3]"
                      >
                        انصراف
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    {showEdit && (
                      <button
                        type="button"
                        onClick={() => {
                          handleOpenChange(false);
                          onEdit?.(expense);
                        }}
                        className="flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#cfc8b6] bg-white text-xs font-bold text-[#24221d] shadow-2xs transition-colors hover:bg-[#faf8f3]"
                      >
                        <Pencil className="size-3.5" />
                        <span>ویرایش هزینه</span>
                      </button>
                    )}
                    {showDelete && (
                      <button
                        type="button"
                        onClick={() => setConfirmingDelete(true)}
                        className="flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-danger-30 bg-danger-10/60 text-xs font-bold text-danger-50 transition-colors hover:bg-danger-10"
                      >
                        <Trash2 className="size-3.5" />
                        <span>حذف هزینه</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Barcode */}
            <div className="border-t border-dashed border-[#8c8678]/60 pt-3.5 text-center">
              <svg
                viewBox="0 0 220 34"
                aria-hidden="true"
                className="mx-auto h-8.5 w-[210px] text-[#1e1d1a]"
              >
                {barcodeBars.map((bar, idx) => (
                  <rect
                    key={idx}
                    x={bar.x}
                    y={0}
                    width={bar.width}
                    height={34}
                    fill="currentColor"
                  />
                ))}
              </svg>
            </div>
          </div>

          {/* Serrated Paper Bottom Edge */}
          <ReceiptScallopedEdge flip />
        </div>
      </DialogContent>
    </Dialog>
  );
};

import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import React, { useId, useMemo, useState } from 'react';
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

const PAPER_GRADIENT =
  'linear-gradient(180deg, #f3ede0 0%, #f1ead9 42%, #ede4d1 76%, #e7dcc7 100%)';

/**
 * Natural vintage paper aging: soft asymmetrical sepia mottling near edges.
 */
const PAPER_AGING_LAYERS = [
  'radial-gradient(ellipse 85% 38% at 10% 8%, rgba(132, 98, 54, 0.055), transparent 72%)',
  'radial-gradient(ellipse 75% 42% at 92% 16%, rgba(126, 94, 50, 0.045), transparent 70%)',
  'radial-gradient(ellipse 90% 45% at 86% 88%, rgba(120, 88, 46, 0.068), transparent 72%)',
  'radial-gradient(ellipse 80% 40% at 14% 78%, rgba(138, 104, 58, 0.05), transparent 74%)',
].join(', ');

function PaperCrumpleTexture({ id }: { id: string }) {
  const rumpleId = `${id}-rumple`;
  const grainId = `${id}-grain`;

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{
        maskImage:
          'linear-gradient(180deg, transparent 0%, black 22px, black calc(100% - 22px), transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(180deg, transparent 0%, black 22px, black calc(100% - 22px), transparent 100%)',
      }}
    >
      <defs>
        <filter
          id={rumpleId}
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.011 0.009"
            numOctaves="4"
            seed="11"
            result="noise"
          />
          <feDiffuseLighting
            in="noise"
            lightingColor="#fffaf0"
            surfaceScale="1.6"
          >
            <feDistantLight azimuth="235" elevation="62" />
          </feDiffuseLighting>
        </filter>

        <filter
          id={grainId}
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.7 0.75"
            numOctaves="3"
            seed="4"
            result="fiber"
          />
          <feColorMatrix in="fiber" type="saturate" values="0" />
        </filter>
      </defs>

      <rect
        width="100%"
        height="100%"
        filter={`url(#${rumpleId})`}
        opacity="0.36"
        style={{ mixBlendMode: 'multiply' }}
      />
      <rect
        width="100%"
        height="100%"
        filter={`url(#${grainId})`}
        opacity="0.08"
        style={{ mixBlendMode: 'multiply' }}
      />
    </svg>
  );
}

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
      className={`relative z-10 block h-[10px] w-full shrink-0 ${
        flip ? '-mt-px scale-y-[-1] text-[#e7dcc7]' : '-mb-px text-[#f3ede0]'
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
  const admin = useGroupAdminMode();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const crumpleFilterId = `receipt-crumple-${useId().replace(/[:]/g, '')}`;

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
          className="relative flex max-h-[92dvh] w-full flex-col drop-shadow-[0_24px_42px_rgba(24,18,12,0.34)]"
          style={{ color: '#2a241c' }}
        >
          {/* Serrated Paper Top Edge */}
          <ReceiptScallopedEdge />

          {/* Receipt Paper Body Wrapper (holds non-scrolling aged edge vignette) */}
          <div className="relative flex min-h-0 flex-1 flex-col">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20"
              style={{
                boxShadow:
                  'inset 16px 0 24px -18px rgba(90, 66, 36, 0.2), inset -16px 0 24px -18px rgba(90, 66, 36, 0.2)',
                maskImage:
                  'linear-gradient(180deg, transparent 0%, black 18px, black calc(100% - 18px), transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(180deg, transparent 0%, black 18px, black calc(100% - 18px), transparent 100%)',
              }}
            />

            {/* Scrollable Paper Surface */}
            <div
              className="relative min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              style={{ background: PAPER_GRADIENT }}
            >
              {/* Inner relative container so crumple texture & creases scroll seamlessly with the paper */}
              <div
                className="relative px-5 pt-3 pb-4 sm:px-6"
                style={{ transform: 'translateZ(0)' }}
              >
                <PaperCrumpleTexture id={crumpleFilterId} />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{ background: PAPER_AGING_LAYERS }}
                />

                {/* Content Layer */}
                <div className="relative z-[1]">
                  {/* Subtle Close Button (Top Right in RTL) */}
                  <button
                    type="button"
                    onClick={() => onOpenChange(false)}
                    aria-label="بستن"
                    className="absolute top-0 right-0 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full border border-[#cfc5b0] bg-[#fbf8f1]/85 text-[#4c4539] transition-colors hover:bg-[#fffdf8] hover:text-[#1e1a14]"
                  >
                    <X className="size-4" />
                  </button>

                  {/* Tilted Ink Stamp: Payer indicator (current user vs another member) */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-0.5 left-0 flex size-15 -rotate-12 items-center justify-center rounded-full border-2 border-dashed mix-blend-multiply select-none ${
                      isPaidByMe
                        ? 'border-[#468055]/70 bg-[#d5e7d8]/60 text-[#326b42]/92'
                        : 'border-[#736957]/60 bg-[#e8e0cf]/72 text-[#494235]/90'
                    }`}
                  >
                    <div
                      className={`flex size-12 items-center justify-center rounded-full border px-1 ${
                        isPaidByMe
                          ? 'border-[#468055]/60'
                          : 'border-[#736957]/45'
                      }`}
                    >
                      <span className="text-center text-[10px] leading-tight font-extrabold">
                        {admin ? 'هزینه اکیپ' : isPaidByMe ? 'پرداخت شما' : 'سهم شما'}
                      </span>
                    </div>
                  </div>

                  {/* Receipt Header */}
                  <div className="mt-3 mb-4 px-8 text-center">
                    <DialogTitle className="text-base font-extrabold tracking-tight text-[#211d17] sm:text-[17px]">
                      صورتحساب و رسید پرداخت
                    </DialogTitle>
                    <p className="mt-1 truncate text-xs font-medium text-[#5f5648]">
                      {expense.title}
                      {expense.subtitle ? ` / ${expense.subtitle}` : ''}
                    </p>
                  </div>

                  {/* Dashed Amount Summary Box */}
                  <div className="mb-4 rounded-2xl border-[1.5px] border-dashed border-[#6d6250]/65 bg-[#faf6eb]/30 px-3.5 py-3 text-center">
                    <span className="block text-xs font-semibold text-[#4c4539]">
                      مبلغ کل هزینه:
                    </span>
                    <span className="mt-1 block text-2xl font-extrabold tracking-tight text-[#1e1a14] tabular-nums">
                      {formatNumber(expense.amount)} تومان
                    </span>

                    {!admin && <div className="mt-2.5 rounded-xl border border-dashed border-[#497a54]/60 bg-[#cbe2c8]/85 px-3 py-1.5 text-caption font-bold text-[#1d3b22] tabular-nums mix-blend-multiply">
                      سهم من: {formatNumber(expense.myShare)} تومان
                    </div>}
                  </div>

                  {/* Date & Payer Metadata */}
                  <div className="flex flex-col gap-2 border-b border-dashed border-[#857966]/55 pb-3.5 text-caption">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#4f473a]">
                        <Calendar className="size-3.5 text-[#645a49]" />
                        تاریخ هزینه:
                      </span>
                      <span className="font-bold text-[#221e18] tabular-nums">
                        {toPersianDigits(expense.date)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#4f473a]">
                        <User className="size-3.5 text-[#645a49]" />
                        پرداخت‌کننده:
                      </span>
                      <span className="font-bold text-[#221e18]">
                        {expense.payer.name}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  {expense.description && (
                    <div className="border-b border-dashed border-[#857966]/55 py-3.5 text-caption">
                      <span className="mb-1 block font-bold text-[#2e2921]">
                        توضیحات فاکتور:
                      </span>
                      <p className="text-xs leading-relaxed text-[#524b3e]">
                        — {expense.description}
                      </p>
                    </div>
                  )}

                  {/* Attachments with Paperclip Slips */}
                  {expense.attachments && expense.attachments.length > 0 && (
                    <div className="border-b border-dashed border-[#857966]/55 py-3.5">
                      <span className="mb-3 block text-caption font-bold text-[#2e2921]">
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
                                className="pointer-events-none absolute -top-2 left-2 size-3.5 -rotate-12 text-[#5c5445]"
                              />
                              <FileText className="size-3.5 shrink-0 text-[#5c5445]" />
                              <span
                                dir="ltr"
                                className="max-w-[145px] truncate"
                              >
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
                              className="relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#c8bda6] bg-[#fcf9f2] px-3 py-2 text-[11px] font-semibold text-[#211d17] shadow-[0_3px_8px_rgba(38,29,18,0.12)] transition-colors hover:border-[#018576] hover:bg-white focus-visible:outline-2 focus-visible:outline-ring"
                            >
                              {chipBody}
                            </a>
                          ) : (
                            <div
                              key={file.id ?? i}
                              className="relative inline-flex items-center gap-1.5 rounded-lg border border-[#d6ccb7] bg-[#fcf9f2] px-3 py-2 text-[11px] font-medium text-[#2f2a22] shadow-[0_3px_8px_rgba(38,29,18,0.10)]"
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
                    <span className="mb-2 block text-caption font-bold text-[#2e2921]">
                      اعضای مشمول و سهم هر نفر
                    </span>
                    <div className="divide-y divide-dashed divide-[#857966]/45">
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
                                className="ring-1 ring-[#857966]/38"
                              />
                              <span className="truncate font-medium text-[#2e2921]">
                                {memberName}
                              </span>
                            </div>
                            <span className="shrink-0 font-bold text-[#211d17] tabular-nums">
                              {formatNumber(p.share)} تومان
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Edit / Delete Actions (only when permitted by server flags) */}
                  {(showEdit || showDelete) && (
                    <div className="border-t border-dashed border-[#857966]/55 pt-3.5 pb-1">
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
                                    if (ok !== false)
                                      setConfirmingDelete(false);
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
                              className="flex h-9 flex-1 cursor-pointer items-center justify-center rounded-lg border border-[#cfc5b0] bg-[#fcfaf4] text-xs font-bold text-[#3b352a] hover:bg-white"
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
                              className="flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#c8bda6] bg-[#fcf9f2] text-xs font-bold text-[#2a241c] shadow-2xs transition-colors hover:bg-white"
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
                  <div className="border-t border-dashed border-[#857966]/55 pt-3.5 text-center">
                    <svg
                      viewBox="0 0 220 34"
                      aria-hidden="true"
                      className="mx-auto h-8.5 w-[210px] text-[#221d16] opacity-90 mix-blend-multiply"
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
              </div>
            </div>
          </div>

          {/* Serrated Paper Bottom Edge */}
          <ReceiptScallopedEdge flip />
        </div>
      </DialogContent>
    </Dialog>
  );
};

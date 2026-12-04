import React from 'react';
import { ChevronLeft, Search } from 'lucide-react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { formatNumber, toEnglishDigits, toPersianDigits } from '@/utils/format';
import type { DongMember } from '../../types';

export function formatCardNumber(rawCardNumber: string): string {
  const digits = toEnglishDigits(rawCardNumber).replace(/\D/g, '');
  if (!digits) return rawCardNumber;
  const grouped = digits.match(/.{1,4}/g)?.join('-') ?? digits;
  return toPersianDigits(grouped);
}

interface ReceiptStepRecipientProps {
  totalReceiversCount: number;
  filteredReceivers: DongMember[];
  receiverId: string;
  defaultReceiverId?: string;
  defaultAmount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSelectReceiver: (id: string) => void;
}

export const ReceiptStepRecipient: React.FC<ReceiptStepRecipientProps> = ({
  totalReceiversCount,
  filteredReceivers,
  receiverId,
  defaultReceiverId,
  defaultAmount,
  searchQuery,
  onSearchChange,
  onSelectReceiver,
}) => {
  return (
    <>
      {totalReceiversCount > 4 && (
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-neutral-60" />
          <input
            type="text"
            aria-label="جستجوی نام عضو یا شماره کارت"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="جستجوی نام عضو یا شماره کارت..."
            className="h-11 w-full rounded-xl border border-primary-20/80 bg-neutral-10/45 ps-9 pe-3 text-xs font-medium text-primary-80 placeholder:text-neutral-60 focus:border-secondary-60 focus:bg-white focus-visible:outline-2 focus-visible:outline-ring sm:h-10"
          />
        </div>
      )}

      <div className="flex items-center justify-between px-0.5">
        <span className="text-xs font-bold text-neutral-60">
          اعضای اکیپ برای انتقال
        </span>
        <span className="text-[11px] font-semibold text-neutral-60 tabular-nums">
          {toPersianDigits(filteredReceivers.length)} نفر
        </span>
      </div>

      {filteredReceivers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-30 py-8 text-center text-xs text-neutral-60">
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
                onClick={() => onSelectReceiver(member.id)}
                className={`group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-start transition-colors focus-visible:outline-2 focus-visible:outline-ring active:scale-[0.99] ${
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
                    fallbackAvatarUrl={member.fallbackAvatarUrl}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-caption font-bold text-primary-80">
                        {member.name}
                      </span>
                      {isOwedHere && (
                        <span className="shrink-0 rounded-full bg-danger-10 px-2 py-0.5 text-[11px] font-bold text-danger-50 tabular-nums">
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

                <ChevronLeft className="size-4.5 shrink-0 text-neutral-50 transition-transform group-hover:-translate-x-0.5 group-hover:text-secondary-70" />
              </button>
            );
          })}
        </div>
      )}
    </>
  );
};

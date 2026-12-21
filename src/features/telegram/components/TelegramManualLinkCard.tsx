import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { TelegramQrCode } from './TelegramQrCode';

export interface TelegramManualLinkCardProps {
  botUsername: string;
  deepLink: string;
  manualCommand: string;
  otpCode: string;
  copiedField: 'code' | 'command' | null;
  onCopy: (value: string, field: 'code' | 'command') => void;
}

export function TelegramManualLinkCard({
  botUsername,
  deepLink,
  manualCommand,
  otpCode,
  copiedField,
  onCopy,
}: TelegramManualLinkCardProps) {
  return (
    <section className="grid grid-cols-1 gap-4 rounded-2xl border border-[#cce2f2] bg-[#f1f7fc] p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#2a7ab8] text-[12px] font-bold text-white sm:hidden"
          >
            {formatNumber(2)}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-paragraph-sm font-bold text-neutral-90">
              <span className="hidden sm:inline">
                روش دوم: ارسال دستور دستی در چت
              </span>
              <span className="sm:hidden">ارسال دستور در چت ربات</span>
            </h3>
            <p className="mt-0.5 text-caption leading-5 text-neutral-60">
              دستور زیر را کپی کرده و به ربات{' '}
              <span
                dir="ltr"
                className="inline-block font-semibold text-[#2a7ab8]"
              >
                @{botUsername}
              </span>{' '}
              بفرستید.
            </p>
          </div>
        </div>

        {/* Command copy box */}
        <div className="flex items-center justify-between gap-2 rounded-md border border-[#cce2f2] bg-white p-1.5 ps-3">
          <code
            dir="ltr"
            className="min-w-0 truncate text-[13px] font-bold text-[#1f5d8d] select-all sm:text-sm"
          >
            {manualCommand}
          </code>

          <Button
            type="button"
            size="md"
            onClick={() => onCopy(manualCommand, 'command')}
            startIcon={
              copiedField === 'command' ? (
                <Check className="size-3.5" />
              ) : (
                <Copy className="size-3.5" />
              )
            }
            className={cn(
              'h-8.5 shrink-0 cursor-pointer gap-1.5 rounded-md px-3 text-caption font-semibold text-white transition-colors',
              copiedField === 'command'
                ? 'bg-success-60 hover:bg-success-60'
                : 'bg-[#2a7ab8] hover:bg-[#236a9e]',
            )}
          >
            {copiedField === 'command' ? 'کپی شد' : 'کپی دستور'}
          </Button>
        </div>

        {/* OTP Code pill */}
        <div className="flex items-center justify-end sm:justify-start">
          <button
            type="button"
            onClick={() => onCopy(otpCode, 'code')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#cce2f2] bg-white px-3 py-1.5 text-[11px] font-medium text-neutral-60 transition-colors hover:border-[#2a7ab8]/50 hover:text-neutral-90"
            aria-label="کپی کد تأیید"
          >
            <span>کد تأیید:</span>
            <code
              dir="ltr"
              className="font-bold tracking-wider text-[#2a7ab8]"
            >
              {otpCode}
            </code>
            {copiedField === 'code' ? (
              <Check className="size-3.5 text-success-60" />
            ) : (
              <Copy className="size-3.5 text-[#2a7ab8]/80" />
            )}
          </button>
        </div>
      </div>

      {/* Desktop QR Code Column */}
      <div className="hidden flex-col items-center justify-center gap-2 border-s border-[#cce2f2] ps-4 sm:flex">
        <span className="text-[11px] font-medium whitespace-nowrap text-neutral-60">
          یا اسکن QR کد با موبایل
        </span>
        <div className="rounded-xl border border-[#cce2f2] bg-white p-2 shadow-[0_2px_8px_rgba(42,122,184,0.08)]">
          <TelegramQrCode value={deepLink} size={112} logoSize={26} />
        </div>
      </div>
    </section>
  );
}

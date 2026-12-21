import { Star } from 'lucide-react';
import { formatNumber } from '@/utils/format';

export interface TelegramDirectLinkCardProps {
  deepLink: string;
}

export function TelegramDirectLinkCard({
  deepLink,
}: TelegramDirectLinkCardProps) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-[#cce2f2] bg-[#f1f7fc] p-4">
      <div className="flex items-start gap-2.5">
        <span
          aria-hidden="true"
          className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#2a7ab8] text-[12px] font-bold text-white sm:hidden"
        >
          {formatNumber(1)}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-neutral-90 flex items-center gap-1.5 text-paragraph-sm font-bold">
            <Star
              aria-hidden="true"
              className="hidden size-4 fill-[#2a7ab8] text-[#2a7ab8] sm:block"
            />
            <span className="hidden sm:inline">
              روش اول: اتصال مستقیم و سریع (پیشنهادی)
            </span>
            <span className="sm:hidden">باز کردن مستقیم ربات</span>
          </h3>
          <p className="mt-0.5 text-caption leading-5 text-neutral-60">
            با زدن دکمه زیر مستقیماً وارد ربات شده و دکمه{' '}
            <span className="font-semibold text-neutral-80">Start</span> را
            بزنید.
          </p>
        </div>
      </div>

      <a
        href={deepLink}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-11 w-full items-center justify-center rounded-md bg-[#2a7ab8] px-4 text-button-sm font-bold text-white transition-colors hover:bg-[#236a9e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2a7ab8] active:scale-[0.99]"
      >
        باز کردن ربات در تلگرام
      </a>
    </section>
  );
}

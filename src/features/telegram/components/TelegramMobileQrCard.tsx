import { TelegramQrCode } from './TelegramQrCode';

export interface TelegramMobileQrCardProps {
  deepLink: string;
}

export function TelegramMobileQrCard({ deepLink }: TelegramMobileQrCardProps) {
  return (
    <section className="flex items-center justify-between gap-3 rounded-2xl border border-[#cce2f2] bg-[#f1f7fc] p-3.5 sm:hidden">
      <div className="min-w-0 flex-1">
        <h3 className="text-neutral-90 text-paragraph-sm font-bold">
          اسکن QR کد
        </h3>
        <p className="mt-0.5 text-caption leading-5 text-neutral-60">
          یا اسکن QR با دوربین گوشی دیگر
        </p>
      </div>

      <div className="shrink-0 rounded-xl border border-[#cce2f2] bg-white p-1.5 shadow-[0_2px_8px_rgba(42,122,184,0.08)]">
        <TelegramQrCode value={deepLink} size={76} logoSize={18} />
      </div>
    </section>
  );
}

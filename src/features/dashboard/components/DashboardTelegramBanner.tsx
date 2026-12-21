import { Link2, X } from 'lucide-react';
import telegramIcon from '@/assets/profile/telegram.svg';
import { Button } from '@/components/ui/button';

export interface DashboardTelegramBannerProps {
  onConnect: () => void;
  onDismiss: () => void;
}

export function DashboardTelegramBanner({
  onConnect,
  onDismiss,
}: DashboardTelegramBannerProps) {
  return (
    <section
      aria-label="اتصال به ربات تلگرام"
      className="flex flex-row items-center justify-between gap-2 rounded-[12px] border border-primary-20/85 bg-gradient-to-l from-primary-10 via-[#f2f0ff] to-[#eceaff] px-2.5 py-1.5 shadow-[0_2px_8px_rgba(58,53,135,0.03)] sm:gap-3 sm:rounded-[14px] sm:px-3.5"
    >
      <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-6.5 shrink-0 items-center justify-center rounded-lg bg-white shadow-[0_1px_5px_rgba(58,53,135,0.08)] ring-1 ring-primary-20/70 sm:size-7"
        >
          <img
            src={telegramIcon}
            alt=""
            width={18}
            height={18}
            className="size-4 object-contain sm:size-4.5"
          />
        </span>

        <div className="flex min-w-0 items-center gap-2.5">
          <h2 className="truncate text-[12px] font-bold text-primary-80 sm:shrink-0 sm:text-button-sm">
            <span className="sm:hidden">اتصال به ربات تلگرام</span>
            <span className="hidden sm:inline">
              ربات تلگرام دوراتو را متصل کنید
            </span>
          </h2>
          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px shrink-0 bg-primary-30/80 lg:block"
          />
          <p className="hidden truncate text-caption text-neutral-70 lg:block">
            برای دریافت فوری اعلان‌های دنگ، چک‌لیست و برنامه‌ها، حساب خود را به
            تلگرام وصل کنید.
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
        <Button
          type="button"
          size="md"
          radius="md"
          onClick={onConnect}
          startIcon={<Link2 className="size-3.5 shrink-0" aria-hidden="true" />}
          className="h-7 justify-center gap-1 rounded-[8px] bg-primary-70 px-2.5 text-[11.5px] font-semibold whitespace-nowrap text-white shadow-[0_2px_8px_rgba(58,53,135,0.16)] hover:bg-primary-80 sm:h-7.5 sm:gap-1.5 sm:rounded-[9px] sm:px-3 sm:text-caption"
        >
          <span className="sm:hidden">اتصال</span>
          <span className="hidden sm:inline">اتصال به تلگرام</span>
        </Button>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="بستن بنر تلگرام"
          className="flex size-6.5 shrink-0 cursor-pointer items-center justify-center rounded-lg text-neutral-60 transition-colors hover:bg-primary-20/60 hover:text-primary-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60 sm:size-7"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

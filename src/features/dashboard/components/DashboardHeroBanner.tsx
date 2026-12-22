import { Link2, Plus } from 'lucide-react';
import heroFriendsSunset from '@/assets/dashboard/hero-friends-sunset.jpg';
import { Button } from '@/components/ui/button';
import { iranTimeZone } from '@/lib/persian-date';

function formatTodayPersianLabel(date: Date): string {
  const weekday = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    timeZone: iranTimeZone,
    weekday: 'long',
  }).format(date);
  const day = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    timeZone: iranTimeZone,
    day: 'numeric',
  }).format(date);
  const month = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    timeZone: iranTimeZone,
    month: 'long',
  }).format(date);
  const year = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    timeZone: iranTimeZone,
    year: 'numeric',
  }).format(date);
  return `${weekday}، ${day} ${month} ${year}`;
}

export interface DashboardHeroBannerProps {
  firstName: string;
  onCreateGroup: () => void;
  onJoinGroup: () => void;
}

export function DashboardHeroBanner({
  firstName,
  onCreateGroup,
  onJoinGroup,
}: DashboardHeroBannerProps) {
  const todayLabel = formatTodayPersianLabel(new Date());

  return (
    <section
      aria-label="خوش‌آمدگویی"
      className="relative isolate flex min-h-34 flex-col justify-center overflow-hidden rounded-[18px] bg-[#2a236b] px-4 py-4.5 text-white shadow-[0_10px_28px_rgba(35,31,94,0.18)] sm:min-h-40 sm:rounded-[22px] sm:px-7 sm:py-7 lg:min-h-42"
    >
      {/* Sunset friends illustration positioned so friends & lake stay framed on all screens */}
      <img
        src={heroFriendsSunset}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute inset-0 -z-20 size-full object-cover object-[14%_68%] contrast-[1.08] saturate-[1.2] select-none sm:object-[10%_66%] lg:object-[0%_68%]"
      />

      {/* Stronger readable gradient behind text on narrow phones, lighter on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-l from-[#231f5e]/90 via-[#2c256d]/64 to-[#2a236b]/18 md:from-[#231f5e]/62 md:via-[#312978]/18 md:via-45% md:to-transparent"
      />

      <div className="relative z-10 flex w-full max-w-xl flex-col gap-3 sm:gap-4">
        <div className="flex flex-col gap-1.5 sm:gap-2">
          <span className="inline-flex w-fit items-center rounded-full border border-white/15 bg-white/12 px-2.5 py-0.5 text-[10.5px] font-medium text-white/92 tabular-nums backdrop-blur-xs sm:px-3 sm:py-1 sm:text-[11.5px]">
            {todayLabel}
          </span>
          <div className="flex flex-col gap-0.5 sm:gap-1">
            <h1 className="text-[20px] leading-7 font-extrabold tracking-tight text-white drop-shadow-[0_2px_8px_rgba(15,10,50,0.4)] sm:text-[28px] sm:leading-9">
              سلام {firstName}، خوش اومدی!
            </h1>
            <p className="text-[12.5px] leading-5 text-white/90 sm:text-paragraph-md">
              آماده‌ای برای ساختن یه دورهمی جدید؟
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
          <Button
            type="button"
            size="lg"
            radius="lg"
            onClick={onCreateGroup}
            startIcon={
              <Plus className="size-4 shrink-0 stroke-[2.5] sm:size-4.5" />
            }
            className="h-9.5 w-full justify-center gap-1.5 rounded-[11px] bg-[#4c42b8] px-3 text-[12px] font-bold whitespace-nowrap text-white shadow-[0_6px_18px_rgba(35,31,94,0.38)] ring-1 ring-white/20 hover:bg-[#5c52c8] sm:h-10.5 sm:w-auto sm:gap-2 sm:rounded-[12px] sm:px-5 sm:text-button-md"
          >
            ایجاد اکیپ جدید
          </Button>

          <Button
            type="button"
            variant="outline"
            size="lg"
            radius="lg"
            onClick={onJoinGroup}
            startIcon={<Link2 className="size-4 shrink-0 sm:size-4.5" />}
            className="h-9.5 w-full justify-center gap-1.5 rounded-[11px] border-white/55 bg-[#231f5e]/45 px-3 text-[12px] font-semibold whitespace-nowrap text-white backdrop-blur-xs hover:border-white/80 hover:bg-[#231f5e]/60 sm:h-10.5 sm:w-auto sm:gap-2 sm:rounded-[12px] sm:border-white/45 sm:bg-white/10 sm:px-5 sm:text-button-md sm:hover:bg-white/20"
          >
            ورود به اکیپ
          </Button>
        </div>
      </div>
    </section>
  );
}

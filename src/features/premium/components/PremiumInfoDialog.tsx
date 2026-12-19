import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Cloud,
  CreditCard,
  Crown,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useBottomSheetDrag } from '@/hooks/use-bottom-sheet-drag';
import { formatNumber } from '@/utils/format';
import { BASE_STORAGE_MIB, INITIAL_FREE_HAMYAR_USES } from '../config';

interface PremiumGridFeature {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

const GRID_FEATURES: readonly PremiumGridFeature[] = [
  {
    id: 'hamyar',
    title: 'همیار هوشمند',
    description: `${formatNumber(INITIAL_FREE_HAMYAR_USES)} درخواست رایگان همراه خرید`,
    icon: Sparkles,
  },
  {
    id: 'no-ads',
    title: 'بدون تبلیغ',
    description: 'بدون هیچ آگهی و وقفه',
    icon: ShieldCheck,
  },
  {
    id: 'telegram',
    title: 'اعلان تلگرام',
    description: 'خبررسانی فوری به اعضا',
    icon: Bell,
  },
  {
    id: 'storage',
    title: 'فضای تصاویر بیشتر',
    description: `بیش از ${formatNumber(BASE_STORAGE_MIB)} مگابایت گالری`,
    icon: Cloud,
  },
];

const PAYMENT_RULES = [
  'پرداخت آنی با توکن از کیف پول مالک',
  'ثبت و تقسیم اختیاری هزینه در دنگ اکیپ',
  'ابزارهای اصلی (دنگ، چک‌لیست، نظرسنجی) همیشه رایگان',
] as const;

export interface PremiumInfoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isPremiumActive?: boolean;
}

export function PremiumInfoDialog({
  open,
  onOpenChange,
  isPremiumActive = false,
}: PremiumInfoDialogProps) {
  const { popupRef, backdropRef, headerRef, dragHandlers } = useBottomSheetDrag(
    {
      open,
      onClose: () => onOpenChange(false),
      mediaQuery: '(max-width: 639px)',
    },
  );

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
  };

  const handleClose = () => handleOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        ref={popupRef}
        backdropRef={backdropRef}
        className="inset-x-0 top-auto bottom-0 max-h-[88dvh] w-full max-w-full translate-x-0 translate-y-0 rounded-t-3xl rounded-b-none border-0 bg-white p-0 shadow-xl data-ending-style:translate-y-full data-ending-style:scale-100 data-ending-style:opacity-100 data-starting-style:translate-y-full data-starting-style:scale-100 data-starting-style:opacity-100 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[85dvh] sm:w-[calc(100%-2rem)] sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:border sm:border-neutral-20 sm:data-ending-style:-translate-y-1/2 sm:data-ending-style:scale-95 sm:data-ending-style:opacity-0 sm:data-starting-style:-translate-y-1/2 sm:data-starting-style:scale-95 sm:data-starting-style:opacity-0"
      >
        <div dir="rtl" className="flex max-h-[88dvh] flex-col overflow-hidden">
          <div
            ref={headerRef}
            {...dragHandlers}
            className="cursor-grab touch-none select-none active:cursor-grabbing"
          >
            {/* Top Handle + Minimal White Header */}
            <div
              aria-hidden="true"
              className="mx-auto mt-2.5 mb-0.5 h-1.5 w-10 shrink-0 rounded-full bg-neutral-30 sm:hidden"
            />
            <header className="flex items-center justify-between gap-3 border-b border-neutral-10 bg-white px-4 py-2.5 sm:px-5 sm:py-3.5">
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center text-accent-70 sm:size-10"
                >
                  <Crown className="size-5" />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5 text-right">
                  <div className="flex items-center gap-2">
                    <DialogTitle className="text-sm font-bold text-accent-80 sm:text-heading-5">
                      راهنمای پریمیوم اکیپ
                    </DialogTitle>
                    {isPremiumActive && (
                      <span className="rounded-full border border-[#14b8a6]/40 bg-[#ecfdf5] px-2 py-0.5 text-[10.5px] font-semibold text-[#018576]">
                        فعال
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[11px] text-neutral-60 sm:text-caption">
                    امکانات، نحوه پرداخت و قوانین اشتراک
                  </p>
                </div>
              </div>
              <button
                type="button"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={handleClose}
                aria-label="بستن"
                className="relative z-10 grid size-10 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-lg border border-accent-20 bg-accent-10/40 text-accent-70 transition-colors after:absolute after:-inset-2 after:content-[''] hover:border-accent-30 hover:bg-accent-10 hover:text-accent-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-50"
              >
                <X className="size-5" />
              </button>
            </header>
          </div>

          {/* Scrollable Body */}
          <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 pb-4">
            {/* Highlight Banner: Active for all members */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#ebd7b2] bg-linear-to-l from-[#fff7e6] via-[#fbf7ff] to-[#f4f2ff] px-3.5 py-2.5">
              <div className="min-w-0 flex-1 text-right">
                <p className="text-neutral-90 text-xs font-bold">
                  فعال برای همه‌ی اعضا
                </p>
                <p className="mt-0.5 text-[11px] leading-4.5 text-neutral-70">
                  تمام اعضای اکیپ بدون پرداخت جداگانه استفاده می‌کنند
                </p>
              </div>

              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#b489d9] to-[#7c6cc9] text-white shadow-2xs"
              >
                <Users className="size-4.5 stroke-[1.8]" />
              </span>
            </div>

            {/* 2x2 Minimal Cream Feature Cards (matching carousel style) */}
            <div className="grid grid-cols-2 gap-2.5">
              {GRID_FEATURES.map(({ id, title, description, icon: Icon }) => (
                <div
                  key={id}
                  className="flex flex-col items-center justify-center rounded-xl border border-[#ebdcb9] bg-[#fffdf8] px-3 py-3 text-center"
                >
                  <Icon
                    aria-hidden="true"
                    className="size-5.5 stroke-[1.7] text-[#a67c37]"
                  />
                  <p className="text-neutral-90 mt-1.5 text-xs font-bold">
                    {title}
                  </p>
                  <p className="mt-0.5 text-[10.5px] leading-4 text-neutral-60">
                    {description}
                  </p>
                </div>
              ))}
            </div>

            {/* Clean Payment & Rules Section */}
            <div className="flex flex-col gap-2 rounded-xl border border-neutral-20 bg-neutral-10/45 p-3 text-right">
              <div className="text-neutral-90 flex items-center gap-1.5 text-xs font-bold">
                <CreditCard className="size-3.75 text-[#018576]" />
                <span>نحوه پرداخت و قوانین</span>
              </div>

              <div className="flex flex-col gap-1.5">
                {PAYMENT_RULES.map((rule) => (
                  <div
                    key={rule}
                    className="flex items-center gap-2 text-[11px] leading-4.5 text-neutral-70"
                  >
                    <CheckCircle2 className="size-3.5 shrink-0 text-[#018576]" />
                    <span>{rule}</span>
                  </div>
                ))}
              </div>

              <div className="mt-0.5 flex items-start gap-2 rounded-lg border border-[#f2d7ad]/80 bg-[#fff8eb] px-2.5 py-2 text-[11px] leading-4.5 text-[#7f5201]">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-[#d0901d]" />
                <span>
                  پس از پایان مدت پریمیوم، اکیپ وارد تسویه و آرشیو می‌شود (تمام
                  اطلاعات و عکس‌ها حفظ می‌شوند).
                </span>
              </div>
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="border-t border-neutral-20/80 bg-white px-4 py-3">
            <Button
              type="button"
              variant="default"
              tone="primary"
              size="lg"
              radius="md"
              onClick={handleClose}
              className="h-11 w-full rounded-xl text-sm font-bold"
            >
              متوجه شدم
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

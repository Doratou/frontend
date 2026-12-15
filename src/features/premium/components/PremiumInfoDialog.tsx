import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Cloud,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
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
  const handleClose = () => onOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="inset-x-0 top-auto bottom-0 max-h-[88dvh] w-full max-w-full translate-x-0 translate-y-0 rounded-t-2xl rounded-b-none border border-neutral-20 bg-white p-0 shadow-xl transition-[opacity,transform] duration-200 data-ending-style:translate-y-4 data-starting-style:translate-y-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[85dvh] sm:w-[calc(100%-2rem)] sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:data-ending-style:translate-y-0 sm:data-starting-style:translate-y-0">
        <div dir="rtl" className="flex max-h-[88dvh] flex-col overflow-hidden">
          {/* Top Handle + Compact Clean Header */}
          <div className="relative flex flex-col items-center bg-linear-to-b from-[#fff8ec] to-white px-4 pt-3 pb-3 text-center">
            <span
              aria-hidden="true"
              className="mb-2.5 h-1 w-10 rounded-full bg-neutral-30 sm:hidden"
            />

            <button
              type="button"
              onClick={handleClose}
              aria-label="بستن"
              className="hover:text-neutral-90 absolute top-3.5 left-3.5 flex size-8 cursor-pointer items-center justify-center rounded-full text-neutral-60 transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60"
            >
              <X className="size-4.5" />
            </button>

            <div className="flex items-center justify-center gap-2">
              <DialogTitle className="text-neutral-90 text-base font-bold">
                راهنمای پریمیوم اکیپ
              </DialogTitle>
              {isPremiumActive && (
                <span className="rounded-full border border-[#14b8a6]/40 bg-[#ecfdf5] px-2 py-0.5 text-[10.5px] font-bold text-[#018576]">
                  فعال
                </span>
              )}
            </div>

            <p className="mt-0.5 text-xs text-neutral-60">
              امکانات، نحوه پرداخت و قوانین اشتراک
            </p>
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

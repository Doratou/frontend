import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  Bell,
  CreditCard,
  HardDrive,
  Info,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { DialogTitleBar } from '@/components/custom/dialog-title-bar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { formatNumber, toPersianDigits } from '@/utils/format';
import { BASE_STORAGE_MIB, INITIAL_FREE_HAMYAR_USES } from '../config';

interface PremiumFeatureItem {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

interface PaymentStepItem {
  title: string;
  description: string;
}

const PREMIUM_FEATURES: readonly PremiumFeatureItem[] = [
  {
    id: 'no-ads',
    title: 'بدون تبلیغ',
    description: 'تبلیغی در هیچ بخشی از اکیپ نمایش داده نمی‌شود.',
    icon: ShieldCheck,
  },
  {
    id: 'hamyar',
    title: 'همیار هوشمند',
    description: `${formatNumber(INITIAL_FREE_HAMYAR_USES)} درخواست رایگان همراه خرید؛ بعداً قابل تمدید.`,
    icon: Sparkles,
  },
  {
    id: 'storage',
    title: 'فضای تصاویر بیشتر',
    description: `علاوه بر ${formatNumber(BASE_STORAGE_MIB)} مگابایت رایگان اکیپ، تا مقدار انتخابی.`,
    icon: HardDrive,
  },
  {
    id: 'telegram',
    title: 'اعلان‌های وب در تلگرام',
    description: 'دریافت اعلان‌های وب علاوه بر اعلان‌های دنگ.',
    icon: Bell,
  },
  {
    id: 'all-members',
    title: 'فعال برای همه‌ی اعضا',
    description: 'تمام اعضا بدون پرداخت جداگانه استفاده می‌کنند.',
    icon: Users,
  },
  {
    id: 'core-free',
    title: 'ابزارهای اصلی همیشه رایگان',
    description: 'دنگ، چک‌لیست، نظرسنجی و گالری هیچ‌وقت قفل نمی‌شوند.',
    icon: Wallet,
  },
];

const PAYMENT_STEPS: readonly PaymentStepItem[] = [
  {
    title: 'پرداخت آنی با توکن',
    description:
      'توکن از موجودی کیف پول مالک کسر می‌شود و اکیپ همان لحظه پریمیوم می‌شود.',
  },
  {
    title: 'ثبت اختیاری در دنگ',
    description:
      'هر زمان (حتی آخر برنامه) می‌توانی از همین صفحه هزینه‌ی پریمیوم را به دنگ اضافه کنی.',
  },
  {
    title: 'تقسیم بین اعضا و به‌روزرسانی',
    description:
      'با ثبت در دنگ، هزینه بین اعضا تقسیم می‌شود و با خریدهای بعدی قابل به‌روزرسانی است.',
  },
];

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
      <DialogContent className="max-w-168 border border-neutral-30 bg-white">
        <DialogTitleBar
          tone="accent"
          icon={<Info className="size-6" />}
          title="راهنمای پریمیوم"
          description="امکانات، نحوه‌ی پرداخت و قوانین اشتراک پریمیوم اکیپ"
          onClose={handleClose}
        />

        <div className="flex max-h-[72vh] flex-col gap-4 overflow-y-auto bg-neutral-10/60 p-4 text-right sm:p-5">
          {/* Section 1: Features */}
          <section className="flex flex-col gap-3.5 rounded-2xl border border-neutral-20 bg-white p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent-10 text-accent-70"
                >
                  <Sparkles className="size-4.5" />
                </span>
                <div>
                  <h3 className="text-heading-6 text-primary-80">
                    امکانات پریمیوم
                  </h3>
                  <p className="text-caption text-neutral-70">
                    برای همه‌ی اعضای اکیپ، تا پایان مدتی که انتخاب می‌شود
                  </p>
                </div>
              </div>

              {isPremiumActive && (
                <span className="shrink-0 rounded-full border border-success-30 bg-success-10 px-2.5 py-0.5 text-caption font-medium text-success-60">
                  فعال
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {PREMIUM_FEATURES.map(
                ({ id, title, description, icon: Icon }) => (
                  <div
                    key={id}
                    className="flex items-start gap-2.5 rounded-xl border border-neutral-20/80 bg-neutral-10/50 p-3"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-accent-30 bg-white text-accent-70"
                    >
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-button-sm text-primary-80">{title}</p>
                      <p className="mt-0.5 text-caption leading-5 text-neutral-70">
                        {description}
                      </p>
                    </div>
                  </div>
                ),
              )}
            </div>
          </section>

          {/* Section 2: Payment Steps */}
          <section className="flex flex-col gap-3.5 rounded-2xl border border-neutral-20 bg-white p-4">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70"
              >
                <CreditCard className="size-4.5" />
              </span>
              <div>
                <h3 className="text-heading-6 text-primary-80">
                  پرداخت چطور انجام می‌شود؟
                </h3>
                <p className="text-caption text-neutral-70">
                  مراحل پرداخت با توکن و ثبت هزینه در دنگ اکیپ
                </p>
              </div>
            </div>

            <ol className="flex flex-col gap-2.5">
              {PAYMENT_STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="flex items-start gap-3 rounded-xl border border-neutral-20/80 bg-neutral-10/50 p-3"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-accent-30 bg-accent-10 text-sm font-bold text-accent-80 tabular-nums">
                    {toPersianDigits(index + 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-button-sm text-primary-80">
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-caption leading-5 text-neutral-70">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Section 3: Expiry Rules */}
          <section className="flex items-start gap-3 rounded-2xl border border-warning-30 bg-warning-10 p-4">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-warning-60"
            >
              <AlertTriangle className="size-4.5" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-heading-6 text-warning-60">
                بعد از پایان پریمیوم چه می‌شود؟
              </h3>
              <ul className="mt-1.5 flex list-disc flex-col gap-1 pr-4 text-caption leading-5 text-neutral-80">
                <li>
                  اکیپ مستقیم وارد مرحله‌ی تسویه و سپس آرشیو می‌شود و به حالت
                  عادی برنمی‌گردد.
                </li>
                <li>تمام اطلاعات، دنگ‌ها و عکس‌ها در آرشیو حفظ می‌شوند.</li>
              </ul>
            </div>
          </section>
        </div>

        <div className="flex justify-end border-t border-neutral-20 bg-white px-5 py-3.5">
          <Button
            type="button"
            variant="default"
            tone="primary"
            size="md"
            radius="md"
            onClick={handleClose}
          >
            متوجه شدم
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

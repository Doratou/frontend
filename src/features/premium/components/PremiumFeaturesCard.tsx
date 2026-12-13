import { Check } from 'lucide-react';
import { formatNumber } from '@/utils/format';
import { BASE_STORAGE_MIB, INITIAL_FREE_HAMYAR_USES } from '../config';

interface FeatureItem {
  id: string;
  title: string;
  description: string;
}

export interface PremiumFeaturesCardProps {
  mode: 'normal' | 'active';
  purchasedStorageMib?: number;
  hamyarUsesRemaining?: number;
  hamyarUsesTotal?: number;
}

export function PremiumFeaturesCard({
  mode,
  purchasedStorageMib = 0,
  hamyarUsesRemaining = 0,
  hamyarUsesTotal = INITIAL_FREE_HAMYAR_USES,
}: PremiumFeaturesCardProps) {
  const isActive = mode === 'active';

  const items: FeatureItem[] = isActive
    ? [
        {
          id: 'no-ads',
          title: 'بدون تبلیغ',
          description: 'تبلیغی در هیچ بخشی از اکیپ نمایش داده نمی‌شود',
        },
        {
          id: 'hamyar',
          title: 'همیار هوشمند',
          description:
            hamyarUsesRemaining > 0
              ? `${formatNumber(hamyarUsesRemaining)} درخواست از ${formatNumber(hamyarUsesTotal)} درخواست باقی مانده`
              : 'درخواست‌های همیار تمام شده است؛ قابل تمدید',
        },
        {
          id: 'storage',
          title: 'فضای تصاویر بیشتر',
          description:
            purchasedStorageMib > 0
              ? `${formatNumber(purchasedStorageMib)} مگابایت اضافه بر ${formatNumber(BASE_STORAGE_MIB)} مگابایت رایگان`
              : `${formatNumber(BASE_STORAGE_MIB)} مگابایت فضای پایه فعال است`,
        },
        {
          id: 'telegram',
          title: 'اعلان‌های وب در تلگرام',
          description: 'علاوه بر اعلان‌های دنگ',
        },
      ]
    : [
        {
          id: 'no-ads',
          title: 'بدون تبلیغ',
          description: 'تبلیغی در هیچ بخشی از اکیپ نمایش داده نمی‌شود',
        },
        {
          id: 'hamyar',
          title: 'همیار هوشمند',
          description: `${formatNumber(INITIAL_FREE_HAMYAR_USES)} درخواست رایگان همراه خرید؛ بعداً قابل تمدید`,
        },
        {
          id: 'storage',
          title: 'فضای تصاویر بیشتر',
          description: `علاوه بر ${formatNumber(BASE_STORAGE_MIB)} مگابایت رایگان اکیپ، تا مقداری که انتخاب می‌کنی`,
        },
        {
          id: 'telegram',
          title: 'اعلان‌های وب در تلگرام',
          description: 'علاوه بر اعلان‌های دنگ',
        },
        {
          id: 'all-members',
          title: 'فعال برای همه‌ی اعضا',
          description: 'همه‌ی اعضا بدون پرداخت جداگانه استفاده می‌کنند',
        },
        {
          id: 'core-free',
          title: 'ابزارهای اصلی همیشه رایگان',
          description: 'دنگ، چک‌لیست، نظرسنجی و گالری قفل نمی‌شوند',
        },
      ];

  return (
    <section className="flex w-full flex-col gap-4 rounded-2xl border border-primary-20 bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-1 text-right">
        <h2 className="text-heading-5 text-primary-80">
          {isActive ? 'امکانات فعال' : 'امکانات پریمیوم'}
        </h2>
        <p className="text-caption text-neutral-70">
          {isActive
            ? 'برای همه‌ی اعضای اکیپ تا پایان پریمیوم فعال است'
            : 'برای همه‌ی اعضای اکیپ، تا پایان مدتی که انتخاب می‌کنی'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-x-6 md:gap-y-4">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-accent-30 bg-accent-10 text-accent-60"
            >
              <Check className="size-4.5 stroke-[2.2]" />
            </span>

            <div className="min-w-0 flex-1 text-right">
              <p className="text-button-md text-primary-80">{item.title}</p>
              <p className="text-caption text-neutral-70">{item.description}</p>
            </div>

            {isActive && (
              <span className="shrink-0 rounded-lg border border-success-30 bg-success-10 px-2.5 py-0.5 text-caption text-success-60">
                فعال
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

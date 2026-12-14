import { formatNumber } from '@/utils/format';
import { STORAGE_STEP_MIB } from './config';
import {
  formatMib,
  formatPersianDayMonth,
  formatPersianLongDate,
} from './format';
import type {
  GroupPlan,
  PremiumQuote,
  PremiumQuoteRequest,
  PremiumTopUpKind,
} from './types';
import { bytesToMib } from './utils';

export interface StepperPreset {
  label: string;
  value: number;
}

export interface TopUpModalMeta {
  title: string;
  subtitle: string;
  stepperTitle: string;
  stepperSubtitle: string;
  helperText: string;
  unit: string;
  min: number;
  step: number;
  presets: readonly StepperPreset[];
  buttonVerb: string;
  costLabel: string;
  afterBalanceLabel: string;
  newMetricLabel: string;
  successTitle: string;
}

export function getTopUpModalMeta(
  kind: PremiumTopUpKind,
  plan: GroupPlan,
): TopUpModalMeta {
  const currentStorageMib = bytesToMib(plan.storageLimitBytes);

  switch (kind) {
    case 'duration':
      return {
        title: 'تمدید مدت پریمیوم',
        subtitle: 'چند روز دیگر به پریمیوم اضافه شود؟',
        stepperTitle: 'روزهای اضافه',
        stepperSubtitle: `از پایان پریمیوم فعلی (${formatPersianDayMonth(plan.premiumUntil)}) اضافه می‌شود`,
        helperText: 'حداقل ۱ روز · گام ۱ روزه',
        unit: 'روز',
        min: 1,
        step: 1,
        presets: [
          { label: '+۳ روز', value: 3 },
          { label: '+۷ روز', value: 7 },
          { label: '+۱۴ روز', value: 14 },
          { label: '+۳۰ روز', value: 30 },
        ],
        buttonVerb: 'تمدید مدت',
        costLabel: 'هزینه‌ی تمدید',
        afterBalanceLabel: 'موجودی بعد از تمدید',
        newMetricLabel: 'مدت جدید',
        successTitle: 'مدت پریمیوم با موفقیت تمدید شد',
      };
    case 'members':
      return {
        title: 'افزایش ظرفیت اعضا',
        subtitle: 'چند نفر دیگر به ظرفیت اکیپ اضافه شود؟',
        stepperTitle: 'نفرات اضافه',
        stepperSubtitle: `ظرفیت فعلی ${formatNumber(plan.memberLimit)} نفر (${formatNumber(plan.activeMembers)} عضو حاضر)`,
        helperText: 'حداقل ۱ نفر · گام ۱ نفره',
        unit: 'نفر',
        min: 1,
        step: 1,
        presets: [
          { label: '+۲ نفر', value: 2 },
          { label: '+۵ نفر', value: 5 },
          { label: '+۱۰ نفر', value: 10 },
          { label: '+۲۰ نفر', value: 20 },
        ],
        buttonVerb: 'افزایش ظرفیت',
        costLabel: 'هزینه‌ی افزایش ظرفیت',
        afterBalanceLabel: 'موجودی بعد از پرداخت',
        newMetricLabel: 'ظرفیت جدید',
        successTitle: 'ظرفیت اعضای اکیپ افزایش یافت',
      };
    case 'storage':
      return {
        title: 'افزایش فضای تصاویر',
        subtitle: 'چقدر فضای اضافه به گالری اکیپ اضافه شود؟',
        stepperTitle: 'فضای اضافه',
        stepperSubtitle: `فضای فعلی اکیپ ${formatMib(currentStorageMib)} است`,
        helperText: 'حداقل ۱۰۰ مگابایت · گام ۱۰۰ مگابایتی',
        unit: 'مگابایت',
        min: STORAGE_STEP_MIB,
        step: STORAGE_STEP_MIB,
        presets: [
          { label: '+۱۰۰ مگابایت', value: 100 },
          { label: '+۳۰۰ مگابایت', value: 300 },
          { label: '+۵۰۰ مگابایت', value: 500 },
          { label: '+۱۰۰۰ مگابایت', value: 1000 },
        ],
        buttonVerb: 'افزایش فضا',
        costLabel: 'هزینه‌ی افزایش فضا',
        afterBalanceLabel: 'موجودی بعد از پرداخت',
        newMetricLabel: 'فضای کل جدید',
        successTitle: 'فضای تصاویر اکیپ افزایش یافت',
      };
    case 'hamyar':
      return {
        title: 'افزودن درخواست همیار',
        subtitle: 'چند درخواست جدید به سهمیه‌ی همیار اضافه شود؟',
        stepperTitle: 'درخواست‌های اضافه',
        stepperSubtitle: `باقی‌مانده‌ی فعلی: ${formatNumber(plan.hamyarUsesRemaining)} از ${formatNumber(plan.hamyarUsesTotal)} درخواست`,
        helperText: 'حداقل ۱ درخواست · قیمت دقیق پایین نمایش داده می‌شود',
        unit: 'درخواست',
        min: 1,
        step: 1,
        presets: [
          { label: '+۲ درخواست', value: 2 },
          { label: '+۴ درخواست', value: 4 },
          { label: '+۸ درخواست', value: 8 },
          { label: '+۱۲ درخواست', value: 12 },
        ],
        buttonVerb: 'افزودن درخواست',
        costLabel: 'هزینه‌ی درخواست‌ها',
        afterBalanceLabel: 'موجودی بعد از پرداخت',
        newMetricLabel: 'سهمیه‌ی جدید همیار',
        successTitle: 'درخواست‌های همیار با موفقیت اضافه شد',
      };
  }
}

export function buildTopUpQuoteRequest(
  kind: PremiumTopUpKind,
  plan: GroupPlan,
  amount: number,
): PremiumQuoteRequest {
  switch (kind) {
    case 'duration':
      return { extra_days: amount };
    case 'members':
      return { member_limit: plan.memberLimit + amount };
    case 'storage':
      return { extra_storage_mib: amount };
    case 'hamyar':
      return { extra_hamyar_uses: amount };
  }
}

export function formatTopUpNewMetric(
  kind: PremiumTopUpKind,
  plan: GroupPlan,
  amount: number,
  quote: PremiumQuote | undefined,
): string {
  const projected = quote?.resultingPlan;
  switch (kind) {
    case 'duration': {
      const totalDays =
        projected?.premiumTotalDays ?? plan.premiumTotalDays + amount;
      const until = projected?.premiumUntil;
      return until
        ? `${formatNumber(totalDays)} روز (تا ${formatPersianLongDate(until)})`
        : `${formatNumber(totalDays)} روز`;
    }
    case 'members':
      return `${formatNumber(projected?.memberLimit ?? plan.memberLimit + amount)} نفر`;
    case 'storage':
      return formatMib(
        projected
          ? bytesToMib(projected.storageLimitBytes)
          : bytesToMib(plan.storageLimitBytes) + amount,
      );
    case 'hamyar':
      return `${formatNumber(projected?.hamyarUsesRemaining ?? plan.hamyarUsesRemaining + amount)} درخواست باقی‌مانده`;
  }
}

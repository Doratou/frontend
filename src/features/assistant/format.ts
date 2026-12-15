import { dateFromApi, iranTimeZone } from '@/lib/persian-date';
import { toPersianDigits } from '@/utils/format';
import type { WeatherCondition } from './types';

const dayMonthFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  timeZone: iranTimeZone,
  day: 'numeric',
  month: 'long',
});

const weekdayFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  timeZone: iranTimeZone,
  weekday: 'long',
});

const yearFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  timeZone: iranTimeZone,
  year: 'numeric',
});

export function mapWmoCode(code: number): {
  condition: WeatherCondition;
  label: string;
} {
  if (code === 0) return { condition: 'sunny', label: 'صاف و آفتابی' };
  if (code === 1) return { condition: 'sunny', label: 'عمدتاً صاف' };
  if (code === 2) return { condition: 'partly-cloudy', label: 'کمی ابری' };
  if (code === 3) return { condition: 'cloudy', label: 'ابری' };
  if (code === 45 || code === 48)
    return { condition: 'cloudy', label: 'مه‌آلود' };
  if (code >= 51 && code <= 57)
    return { condition: 'rainy', label: 'نم‌نم باران' };
  if (code >= 61 && code <= 67) return { condition: 'rainy', label: 'بارانی' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86)
    return { condition: 'cloudy', label: 'برفی' };
  if (code >= 80 && code <= 82)
    return { condition: 'rainy', label: 'رگبار باران' };
  if (code >= 95) return { condition: 'rainy', label: 'رعدوبرق' };
  return { condition: 'cloudy', label: 'ابری' };
}

export function formatCurrentTimeParts(isoLocalTime: string): {
  localTime: string;
  dateLabel: string;
} {
  const [datePart = '', timePart = ''] = isoLocalTime.split('T');
  const parsedDate = dateFromApi(datePart);
  return {
    localTime: timePart ? toPersianDigits(timePart.slice(0, 5)) : '—',
    dateLabel: parsedDate ? dayMonthFormatter.format(parsedDate) : '—',
  };
}

export function formatDailyDateLabels(dateApi: string): {
  dateLabel: string;
  weekdayLabel: string;
} {
  const parsedDate = dateFromApi(dateApi);
  return {
    dateLabel: parsedDate ? dayMonthFormatter.format(parsedDate) : dateApi,
    weekdayLabel: parsedDate ? weekdayFormatter.format(parsedDate) : '',
  };
}

export function formatForecastRangeLabel(
  startDate: string,
  endDate: string,
): string {
  const startParsed = dateFromApi(startDate);
  const endParsed = dateFromApi(endDate);
  if (!startParsed || !endParsed) return '';
  const startLabel = dayMonthFormatter.format(startParsed);
  const endLabel = dayMonthFormatter.format(endParsed);
  const yearLabel = yearFormatter.format(endParsed);
  return startDate === endDate
    ? `${startLabel} ${yearLabel}`
    : `${startLabel} تا ${endLabel} ${yearLabel}`;
}

const SUGGESTION_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  'ai service is currently unavailable':
    'سرویس هوش مصنوعی موقتاً در دسترس نیست. لطفاً دوباره تلاش کنید.',
  'ai service returned an invalid response':
    'پاسخ دریافتی از هوش مصنوعی معتبر نبود. لطفاً دوباره تلاش کنید.',
  'failed to save trip suggestion':
    'ذخیره‌سازی پیشنهاد سفر با خطا مواجه شد. لطفاً دوباره تلاش کنید.',
  'failed to build ai prompt':
    'اطلاعات درخواست برای پردازش معتبر نبود. لطفاً درخواست جدید ثبت کنید.',
  'invalid stored trip input':
    'اطلاعات ثبت‌شده‌ی سفر معتبر نبود. لطفاً درخواست جدید ثبت کنید.',
  'invalid stored start_date':
    'تاریخ شروع سفر معتبر نبود. لطفاً درخواست جدید ثبت کنید.',
  'invalid stored end_date':
    'تاریخ پایان سفر معتبر نبود. لطفاً درخواست جدید ثبت کنید.',
  'message broker is not configured':
    'صف پردازش درخواست‌ها موقتاً در دسترس نیست. لطفاً بعداً تلاش کنید.',
  'failed to enqueue trip suggestion job':
    'ارسال درخواست به صف پردازش ناموفق بود. لطفاً دوباره تلاش کنید.',
};

export function formatSuggestionErrorMessage(raw?: string | null): string {
  const trimmed = raw?.trim();
  if (!trimmed) {
    return 'آماده‌سازی پیشنهاد سفر با خطا مواجه شد. می‌توانید دوباره درخواست ثبت کنید.';
  }
  const mapped = SUGGESTION_ERROR_MESSAGES[trimmed.toLowerCase()];
  if (mapped) return mapped;
  if (/[\u0600-\u06FF]/.test(trimmed)) return trimmed;
  return 'آماده‌سازی پیشنهاد سفر با خطا مواجه شد. می‌توانید دوباره درخواست ثبت کنید.';
}

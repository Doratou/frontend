import { addDays } from 'date-fns';
import {
  dateFromApi,
  dateToApi,
  inIran,
  iranTimeZone,
} from '@/lib/persian-date';
import { toPersianDigits } from '@/utils/format';
import type { WeatherLocation } from './types';

export const MAX_FORECAST_DAYS = 14;

const fullDateFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  timeZone: iranTimeZone,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const dayMonthFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  timeZone: iranTimeZone,
  day: 'numeric',
  month: 'long',
});

const timeFormatter = new Intl.DateTimeFormat('fa-IR', {
  timeZone: iranTimeZone,
  hour: '2-digit',
  minute: '2-digit',
});

export function formatJalaliShortRange(
  startDateApi: string,
  endDateApi: string,
): string {
  const start = dateFromApi(startDateApi);
  const end = dateFromApi(endDateApi);
  if (!start || !end) return '—';
  const startLabel = dayMonthFormatter.format(start);
  const endLabel = dayMonthFormatter.format(end);
  return startDateApi === endDateApi
    ? startLabel
    : `${startLabel} تا ${endLabel}`;
}

export function formatJalaliCreatedAt(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (!Number.isFinite(date.getTime())) return '—';
  return fullDateFormatter.format(date);
}

export function formatJalaliCreatedAtWithTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (!Number.isFinite(date.getTime())) return '—';
  return `${dayMonthFormatter.format(date)} · ${timeFormatter.format(date)}`;
}

export function formatPersianDecimal(value: number, decimals = 1): string {
  const fixed = value.toFixed(decimals).replace('.', '٫');
  return toPersianDigits(fixed);
}

export function formatJalaliTriggerDate(dateApi: string): string {
  const parsed = dateFromApi(dateApi);
  if (!parsed) return '';
  return fullDateFormatter.format(parsed);
}

export function getForecastBounds(): {
  minDateApi: string;
  maxDateApi: string;
} {
  const today = inIran();
  const maxDay = addDays(today, MAX_FORECAST_DAYS);
  return {
    minDateApi: dateToApi(today),
    maxDateApi: dateToApi(maxDay),
  };
}

export function resolveLocationName(
  latitude: number,
  longitude: number,
  cities: WeatherLocation[],
): string {
  let nearest: WeatherLocation | null = null;
  let bestDist = Infinity;
  for (const city of cities) {
    const dist = Math.hypot(
      city.latitude - latitude,
      city.longitude - longitude,
    );
    if (dist < bestDist) {
      bestDist = dist;
      nearest = city;
    }
  }

  return nearest && bestDist <= 0.35 ? nearest.name : 'موقعیت انتخابی';
}

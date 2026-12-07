import { iranTimeZone } from '@/lib/persian-date';

type DateInput = Date | string | number;

export function formatDate(
  value: DateInput,
  options: Intl.DateTimeFormatOptions = {},
): string {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return '—';
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    timeZone: iranTimeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    ...options,
  }).format(date);
}

export function formatDateTime(
  value: DateInput,
  options: Intl.DateTimeFormatOptions = {},
): string {
  return formatDate(value, { hour: '2-digit', minute: '2-digit', ...options });
}

/**
 * Converts a YYYY-MM-DD date string to an ISO timestamp at noon UTC, clamping
 * to the current time if noon UTC is still in the future (e.g. Iran morning/early afternoon).
 */
export function toSafeApiTimestamp(dateStr: string): string {
  const noonUtc = new Date(`${dateStr}T12:00:00Z`);
  if (!Number.isFinite(noonUtc.getTime())) {
    return `${dateStr}T12:00:00Z`;
  }
  const now = Date.now();
  return noonUtc.getTime() > now
    ? new Date(now).toISOString()
    : noonUtc.toISOString();
}

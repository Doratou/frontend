const TEHRAN_TIME_ZONE = 'Asia/Tehran';

const dateFormatter = new Intl.DateTimeFormat('fa-IR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: TEHRAN_TIME_ZONE,
});

const clockFormatter = new Intl.DateTimeFormat('fa-IR', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: TEHRAN_TIME_ZONE,
});

function parseTimestamp(timestamp: string): Date | null {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Persian calendar date of a friendship, for example "۷ آبان ۱۴۰۵". */
export function formatFriendshipDate(timestamp: string | null): string {
  if (timestamp === null) return '—';
  const date = parseTimestamp(timestamp);
  return date ? dateFormatter.format(date) : '—';
}

/** Date and clock time of a request, for example "۱۸ آبان ۱۴۰۵ · ۱۳:۳۵". */
export function formatRequestTime(timestamp: string): string {
  const date = parseTimestamp(timestamp);
  if (!date) return '—';
  return `${dateFormatter.format(date)} · ${clockFormatter.format(date)}`;
}

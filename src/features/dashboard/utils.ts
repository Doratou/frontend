import { formatDate } from '@/utils/date';
import { formatNumber } from '@/utils/format';

export function formatRelativeTimeFa(isoDate: string): string {
  const date = new Date(isoDate);
  const timeMs = date.getTime();
  if (!Number.isFinite(timeMs)) return '';

  const diffSeconds = Math.floor((Date.now() - timeMs) / 1000);
  if (diffSeconds < 60) return 'لحظاتی پیش';

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${formatNumber(diffMinutes)} دقیقه پیش`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${formatNumber(diffHours)} ساعت پیش`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'دیروز';
  if (diffDays < 7) return `${formatNumber(diffDays)} روز پیش`;

  return formatDate(date, { day: 'numeric', month: 'long' });
}

export function extractFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return 'دوست عزیز';
  const [first] = trimmed.split(/\s+/);
  return first || trimmed;
}

import { iranTimeZone } from '@/lib/persian-date';
import { formatNumber } from '@/utils/format';

const locale = 'fa-IR-u-ca-persian';

const persianDateFormatter = new Intl.DateTimeFormat(locale, {
  timeZone: iranTimeZone,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const persianTimeFormatter = new Intl.DateTimeFormat(locale, {
  timeZone: iranTimeZone,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const fileSizeFormatter = new Intl.NumberFormat('fa-IR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatGalleryDate(timestamp: number): string {
  if (!Number.isFinite(timestamp)) return '—';
  return persianDateFormatter.format(timestamp);
}

export function formatGalleryDateTime(timestamp: number): string {
  if (!Number.isFinite(timestamp)) return '—';
  return `${persianDateFormatter.format(timestamp)} · ${persianTimeFormatter.format(timestamp)}`;
}

export function formatFileSizeMb(bytes: number): string {
  if (bytes < 1024 * 1024) {
    const kb = Math.max(1, Math.round(bytes / 1024));
    return `${formatNumber(kb)} کیلوبایت`;
  }
  const mb = bytes / (1024 * 1024);
  return `${fileSizeFormatter.format(mb)} مگابایت`;
}

export function formatCountLabel(count: number, unit: string): string {
  return `${formatNumber(count)} ${unit}`;
}

export function stripFileExtension(
  filename: string,
  fallback = 'عکس گالری',
): string {
  return filename.replace(/\.[^.]+$/, '') || fallback;
}

let localIdCounter = 0;

/** Safe ID generator that also works on non-HTTPS LAN URLs where crypto.randomUUID is absent. */
export function createLocalId(): string {
  if (typeof crypto !== 'undefined') {
    if (typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto.getRandomValues === 'function') {
      const bytes = new Uint8Array(8);
      crypto.getRandomValues(bytes);
      return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    }
  }
  localIdCounter += 1;
  return `${Date.now().toString(36)}-${localIdCounter.toString(36)}`;
}

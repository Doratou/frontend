import { formatDate } from '@/utils/date';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { PremiumPayment, PremiumSharePreview } from './types';
import { bytesToMib } from './utils';

export function formatTokens(tokens: number): string {
  return `${formatNumber(tokens)} توکن`;
}

export function formatToman(toman: number): string {
  return `${formatNumber(toman)} تومان`;
}

export function formatTokensAndToman(
  tokens: number,
  toman: number | null | undefined,
): string {
  if (toman == null || toman <= 0) {
    return formatTokens(tokens);
  }
  return `${formatTokens(tokens)} · ${formatToman(toman)}`;
}

export function formatMib(mib: number): string {
  return `${formatNumber(mib)} مگابایت`;
}

export function formatPersianLongDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return formatDate(iso, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatPersianDayMonth(iso: string | null | undefined): string {
  if (!iso) return '—';
  return formatDate(iso, {
    month: 'long',
    day: 'numeric',
  });
}

export function formatPremiumDateRange(
  startIso: string | null | undefined,
  endIso: string | null | undefined,
): string {
  if (!startIso && !endIso) return '—';
  if (!startIso) return `تا ${formatPersianLongDate(endIso)}`;
  if (!endIso) return `از ${formatPersianLongDate(startIso)}`;

  const startParts = formatPersianLongDate(startIso);
  const endParts = formatPersianLongDate(endIso);
  const startTokens = startParts.split(' ');
  const endTokens = endParts.split(' ');

  if (
    startTokens.length === 3 &&
    endTokens.length === 3 &&
    startTokens[1] === endTokens[1] &&
    startTokens[2] === endTokens[2]
  ) {
    return `از ${startTokens[0]} تا ${endParts}`;
  }

  if (
    startTokens.length === 3 &&
    endTokens.length === 3 &&
    startTokens[2] === endTokens[2]
  ) {
    return `از ${startTokens[0]} ${startTokens[1]} تا ${endParts}`;
  }

  return `از ${startParts} تا ${endParts}`;
}

export function formatShareTomanRange(preview: PremiumSharePreview): string {
  if (preview.memberCount <= 0) return '—';
  if (preview.minShareToman === preview.maxShareToman) {
    return formatToman(preview.maxShareToman);
  }
  return `${formatNumber(preview.minShareToman)} تا ${formatToman(preview.maxShareToman)}`;
}

export function formatPerPersonTokens(
  totalTokens: number,
  memberCount: number,
): string {
  if (memberCount <= 0) return '—';
  const exact = totalTokens / memberCount;
  if (Number.isInteger(exact)) {
    return formatTokens(exact);
  }
  const rounded = Math.round(exact * 10) / 10;
  return `${toPersianDigits(rounded.toString().replace('.', '٫'))} توکن`;
}

export function getPaymentKindTitle(payment: PremiumPayment): string {
  switch (payment.kind) {
    case 'ACTIVATION':
      return 'فعال‌سازی پریمیوم';
    case 'MEMBERS':
      return payment.addedMembers > 0
        ? `افزایش ${formatNumber(payment.addedMembers)} نفر`
        : 'افزایش ظرفیت اعضا';
    case 'DURATION':
      return payment.extraDays > 0
        ? `تمدید ${formatNumber(payment.extraDays)} روز`
        : 'تمدید مدت پریمیوم';
    case 'STORAGE': {
      const mib = bytesToMib(payment.addedStorageBytes);
      return mib > 0
        ? `افزایش ${formatNumber(mib)} مگابایت`
        : 'افزایش فضای تصاویر';
    }
    case 'HAMYAR':
      return payment.addedHamyarUses > 0
        ? `افزودن ${formatNumber(payment.addedHamyarUses)} درخواست همیار`
        : 'افزودن درخواست همیار';
    case 'MIXED':
      return 'ارتقای پلن پریمیوم';
  }
}

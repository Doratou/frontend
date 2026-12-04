import { toEnglishDigits, toPersianDigits } from '@/utils/format';

export function formatCardNumber(rawCardNumber: string): string {
  const digits = toEnglishDigits(rawCardNumber).replace(/\D/g, '');
  if (!digits) return rawCardNumber;
  const grouped = digits.match(/.{1,4}/g)?.join('-') ?? digits;
  return toPersianDigits(grouped);
}

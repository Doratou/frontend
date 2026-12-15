import { toEnglishDigits } from '@/utils/format';

// Matches the backend rule: DR- followed by 5 (current) or 12 (legacy) characters
// from 23456789ABCDEFGHJKLMNPQRSTUVWXYZ.
const FRIEND_CODE_PATTERN = /^DR-(?:[2-9A-HJ-NP-Z]{5}|[2-9A-HJ-NP-Z]{12})$/;

/** Cleans pasted or typed input so it can be compared with the backend format. */
export function normalizeFriendCode(input: string): string {
  return toEnglishDigits(input).replace(/\s+/g, '').toUpperCase();
}

export function isValidFriendCode(code: string): boolean {
  return FRIEND_CODE_PATTERN.test(code);
}

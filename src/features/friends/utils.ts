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

export interface PageSlice<T> {
  items: T[];
  page: number;
  pageCount: number;
  total: number;
  /** 1-based position of the first and last item on this page; 0 when empty. */
  from: number;
  to: number;
}

/** Client-side pagination; the page number is clamped into the valid range. */
export function paginate<T>(
  items: readonly T[],
  page: number,
  pageSize: number,
): PageSlice<T> {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  const start = (current - 1) * pageSize;
  const slice = items.slice(start, start + pageSize);
  return {
    items: slice,
    page: current,
    pageCount,
    total,
    from: total === 0 ? 0 : start + 1,
    to: start + slice.length,
  };
}

export type PageItem = number | 'gap-start' | 'gap-end';

/**
 * Compact page list with at most five entries, for example 1 2 3 … 11.
 * Gaps are named so they can be used as stable React keys.
 */
export function getPageItems(page: number, pageCount: number): PageItem[] {
  if (pageCount <= 5) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }
  if (page <= 3) return [1, 2, 3, 'gap-end', pageCount];
  if (page >= pageCount - 2) {
    return [1, 'gap-start', pageCount - 2, pageCount - 1, pageCount];
  }
  return [1, 'gap-start', page, 'gap-end', pageCount];
}

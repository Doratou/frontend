import { z } from 'zod';
import { ApiError } from './error';

/** The `pagination` block that list endpoints return next to `items`. */
export const paginationSchema = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
});

export type Pagination = z.infer<typeof paginationSchema>;

const PAGE_SIZE = 100;
// Safety net so a misbehaving server can never keep the loop running forever.
const MAX_PAGES = 20;

export class IncompletePaginationError extends ApiError {
  readonly loaded: number;
  readonly total: number;

  constructor(loaded: number, total: number) {
    super('دریافت فهرست کامل نشد. دوباره تلاش کنید.');
    this.name = 'IncompletePaginationError';
    this.loaded = loaded;
    this.total = total;
  }
}

/** Reads every page of a paginated endpoint (limit is capped at 100 by the backend). */
export async function fetchAllPages<T>(
  fetchPage: (
    page: number,
    limit: number,
  ) => Promise<{ items: T[]; total: number }>,
  maxPages = MAX_PAGES,
): Promise<T[]> {
  const all: T[] = [];
  let total = 0;
  for (let page = 1; page <= maxPages; page += 1) {
    const result = await fetchPage(page, PAGE_SIZE);
    total = result.total;
    all.push(...result.items);
    if (all.length >= total) return all;
    if (result.items.length === 0) break;
  }
  throw new IncompletePaginationError(all.length, total);
}

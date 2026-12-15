import { z } from 'zod';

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

/** Reads every page of a paginated endpoint (limit is capped at 100 by the backend). */
export async function fetchAllPages<T>(
  fetchPage: (
    page: number,
    limit: number,
  ) => Promise<{ items: T[]; total: number }>,
  maxPages = MAX_PAGES,
): Promise<T[]> {
  const all: T[] = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const result = await fetchPage(page, PAGE_SIZE);
    all.push(...result.items);
    if (result.items.length === 0 || all.length >= result.total) break;
    if (page === maxPages && import.meta.env.DEV) {
      console.warn(
        `fetchAllPages stopped at maxPages=${maxPages} (${all.length}/${result.total} items).`,
      );
    }
  }
  return all;
}

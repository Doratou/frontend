import { z } from 'zod';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';
import { paginationSchema } from '@/lib/api/pagination';
import { fromJalali, jalaliParts } from '@/lib/persian-date';
import { sanitizeExternalUrl } from '@/utils/url';

export const ADMIN_USERS_QUERY_KEY = ['admin-users'] as const;

const userSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  wallet: z.number(),
  created_at: z.string(),
  group_count: z.number().int().nonnegative(),
  avatar_attachment_id: z.number().int().positive().nullish(),
  avatar_url: z.string().nullish(),
});
const pageSchema = z.object({
  items: z.array(userSchema),
  pagination: paginationSchema,
});

export type AdminUser = z.infer<typeof userSchema>;

export type AdminUserSort =
  | 'NEWEST'
  | 'OLDEST'
  | 'NAME_ASC'
  | 'WALLET_DESC'
  | 'WALLET_ASC'
  | 'GROUP_COUNT_DESC';

export interface AdminUserFilters {
  status: 'ALL' | 'ACTIVE' | 'INACTIVE';
  method: 'ALL' | 'EMAIL' | 'PHONE';
  premium: 'ALL' | 'true' | 'false';
  wallet: 'ALL' | 'ZERO' | 'LOW' | 'HIGH';
  joined: 'ALL' | 'LAST_30_DAYS' | 'THIS_YEAR' | 'LAST_YEAR';
}

export const DEFAULT_FILTERS: AdminUserFilters = {
  status: 'ALL',
  method: 'ALL',
  premium: 'ALL',
  wallet: 'ALL',
  joined: 'ALL',
};

const WALLET_BOUNDS = {
  ALL: {},
  ZERO: { max_wallet: 0 },
  LOW: { min_wallet: 1, max_wallet: 50 },
  HIGH: { min_wallet: 51 },
};

function joinedBounds(joined: AdminUserFilters['joined']) {
  if (joined === 'ALL') return {};
  if (joined === 'LAST_30_DAYS') {
    // Rounded to the start of the day so the query key stays stable.
    const from = new Date();
    from.setHours(0, 0, 0, 0);
    from.setDate(from.getDate() - 30);
    return { created_from: from.toISOString() };
  }
  const year =
    jalaliParts(new Date()).year - (joined === 'LAST_YEAR' ? 1 : 0);
  // Re-wrap in Date so the timestamp is sent in UTC ("Z"), without "+" offsets.
  const startOf = (value: number) => {
    const date = fromJalali(value, 1, 1);
    return date ? new Date(date.getTime()).toISOString() : undefined;
  };
  return { created_from: startOf(year), created_before: startOf(year + 1) };
}

export interface AdminUsersParams {
  page: number;
  limit: number;
  search: string;
  sort: AdminUserSort;
  filters: AdminUserFilters;
}

export async function getAdminUsers(
  { page, limit, search, sort, filters }: AdminUsersParams,
  signal: AbortSignal,
) {
  const response = await apiClient.get<unknown>('/admin/users', {
    signal,
    params: {
      page,
      limit,
      sort,
      search: search || undefined,
      status: filters.status === 'ALL' ? undefined : filters.status,
      registration_method:
        filters.method === 'ALL' ? undefined : filters.method,
      has_premium_group:
        filters.premium === 'ALL' ? undefined : filters.premium,
      ...WALLET_BOUNDS[filters.wallet],
      ...joinedBounds(filters.joined),
    },
  });
  return unwrapEnvelope(response.data, pageSchema);
}

export function getAdminUserAvatar(user: AdminUser) {
  return {
    avatarUrl: sanitizeExternalUrl(user.avatar_url),
    fallbackAvatarUrl: user.avatar_attachment_id
      ? getAttachmentDownloadUrl(String(user.avatar_attachment_id))
      : null,
  };
}

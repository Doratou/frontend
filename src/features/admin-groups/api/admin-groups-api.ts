import { z } from 'zod';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';
import { dateToApi, formatPersianLongDate } from '@/lib/persian-date';
import { isUnreachableInternalUrl, sanitizeExternalUrl } from '@/utils/url';
import type { AdminGroupFilters, AdminGroupRecord } from '../types';

const GROUPS_PATH = '/admin/groups';
const SCAN_CONCURRENCY = 4;
const DAY_SECONDS = 86_400;
const count = z.number().int().nonnegative();
const groupSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  description: z.string().nullish(),
  owner_name: z.string().nullish(),
  owner_avatar_attachment_id: z.number().int().positive().nullish(),
  owner_avatar_url: z.string().nullish(),
  cover_attachment_id: z.number().int().positive().nullish(),
  cover_url: z.string().nullish(),
  status: z.enum(['ACTIVE', 'SETTLING', 'CLOSED']),
  is_premium: z.boolean(),
  premium_until: z.iso.datetime({ offset: true }).nullish(),
  created_at: z.iso.datetime({ offset: true }),
  member_count: count,
  storage_used_bytes: count,
  active_duration_seconds: count,
  can_edit: z.boolean().optional(),
  can_remove_members: z.boolean().optional(),
  can_moderate_content: z.boolean().optional(),
  can_settle: z.boolean().optional(),
  can_archive: z.boolean().optional(),
  can_reopen: z.boolean().optional(),
});
const countsSchema = z.object({
  all: count,
  active: count,
  settling: count,
  closed: count,
});
const pageSchema = z.object({
  items: z.array(groupSchema),
  counts: countsSchema,
  pagination: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    total: count,
  }),
});

type GroupDto = z.infer<typeof groupSchema>;
type GroupCounts = z.infer<typeof countsSchema>;
const statusCountKeys = {
  ACTIVE: 'active',
  SETTLING: 'settling',
  CLOSED: 'closed',
} as const;

export function mapAdminGroup(group: GroupDto): AdminGroupRecord {
  const ownerAvatarAttachmentId = group.owner_avatar_attachment_id ?? undefined;
  const ownerAvatarFallbackUrl = ownerAvatarAttachmentId
    ? getAttachmentDownloadUrl(ownerAvatarAttachmentId)
    : null;
  const ownerAvatarUrl = sanitizeExternalUrl(group.owner_avatar_url);
  return {
    id: String(group.id),
    title: group.title,
    description: group.description,
    coverUrl: sanitizeExternalUrl(group.cover_url) ?? null,
    coverAttachmentId: group.cover_attachment_id
      ? String(group.cover_attachment_id)
      : undefined,
    canEdit: group.can_edit ?? false,
    canRemoveMembers: group.can_remove_members ?? false,
    canModerateContent: group.can_moderate_content ?? false,
    canSettle: group.can_settle ?? false,
    canArchive: group.can_archive ?? false,
    canReopen: group.can_reopen ?? false,
    premiumUntil: group.premium_until ?? null,
    ownerName: group.owner_name || '—',
    ownerAvatarAttachmentId,
    ownerAvatarUrl:
      ownerAvatarUrl &&
      ownerAvatarUrl !== ownerAvatarFallbackUrl &&
      !isUnreachableInternalUrl(ownerAvatarUrl)
        ? ownerAvatarUrl
        : null,
    ownerAvatarFallbackUrl,
    memberCount: group.member_count,
    plan: group.is_premium ? 'PREMIUM' : 'FREE',
    status: group.status === 'CLOSED' ? 'ARCHIVED' : group.status,
    storageMb: group.storage_used_bytes / (1024 * 1024),
    activeDays: group.active_duration_seconds / DAY_SECONDS,
    createdAtLabel: formatPersianLongDate(group.created_at),
  };
}

type ListParams = Record<string, string | number | boolean | undefined>;

async function fetchPage(params: ListParams, signal: AbortSignal) {
  const response = await apiClient.get<unknown>(GROUPS_PATH, {
    params,
    signal,
  });
  return unwrapEnvelope(response.data, pageSchema);
}

export async function getAdminGroups(
  params: ListParams,
  dateScan: Pick<
    AdminGroupFilters,
    'dateRange' | 'createdFrom' | 'createdTo'
  > | null,
  signal: AbortSignal,
) {
  const first = await fetchPage(params, signal);
  if (!dateScan) return first;
  const { dateRange, createdFrom, createdTo } = dateScan;

  // The API only accepts a year or a 30-day preset. Keep its ordering
  // and apply the remaining date filters across every matching page.
  const cutoff = Date.now() - 90 * DAY_SECONDS * 1000;
  const matchesDate = ({ created_at }: GroupDto) => {
    if (dateRange === 'LAST_90_DAYS') return Date.parse(created_at) >= cutoff;
    const day = dateToApi(new Date(created_at));
    return (
      (!createdFrom || day >= createdFrom) && (!createdTo || day <= createdTo)
    );
  };

  const items = first.items.filter(matchesDate);
  const { limit: scanLimit, total } = first.pagination;
  const lastPage = Math.ceil(total / scanLimit);
  for (let nextPage = 2; nextPage <= lastPage; nextPage += SCAN_CONCURRENCY) {
    signal.throwIfAborted();
    const batchSize = Math.min(SCAN_CONCURRENCY, lastPage - nextPage + 1);
    const pages = await Promise.all(
      Array.from({ length: batchSize }, (_, offset) =>
        fetchPage(
          { ...params, page: nextPage + offset, limit: scanLimit },
          signal,
        ),
      ),
    );
    for (const result of pages) items.push(...result.items.filter(matchesDate));
  }

  const counts: GroupCounts = {
    all: items.length,
    active: 0,
    settling: 0,
    closed: 0,
  };
  for (const group of items) counts[statusCountKeys[group.status]] += 1;
  return { items, counts, pagination: first.pagination };
}

export async function getAdminGroupDetails(
  groupId: string,
  signal: AbortSignal,
) {
  const response = await apiClient.get<unknown>(`${GROUPS_PATH}/${groupId}`, {
    signal,
  });
  return mapAdminGroup(unwrapEnvelope(response.data, groupSchema));
}

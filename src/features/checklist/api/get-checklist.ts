import { queryOptions, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { fetchAllPages } from '@/lib/api/pagination';
import { groupApiPath } from '@/lib/api/group-path';
import { checklistPageSchema } from './contracts';
import { checklistRequest, groupChecklistPath, unwrap } from './checklist-http';
import { checklistKeys } from './query-keys';
import type { Checklist } from '@/features/checklist/types';

// Safety net against an endless loop if the total never matches the item count.
const CHECKLIST_MAX_PAGES = 50;

/**
 * Loads the whole checklist. Reports come from the first page (they cover the whole
 * checklist on every page); the remaining pages only add items.
 */
export async function getChecklist(
  groupId: string,
  signal?: AbortSignal,
  admin = false,
): Promise<Checklist> {
  const summaryRef: { current: Omit<Checklist, 'items'> | null } = {
    current: null,
  };

  const items = await fetchAllPages(async (page, limit) => {
    const response = await checklistRequest(() =>
      apiClient.get<unknown>(admin ? `${groupApiPath(groupId, true)}/checklist` : groupChecklistPath(groupId), {
        params: { filter: 'all', page, limit },
        signal,
      }),
    );
    const parsed = unwrap(response.data, checklistPageSchema);
    summaryRef.current ??= parsed.checklist;
    return { items: parsed.items, total: parsed.total };
  }, CHECKLIST_MAX_PAGES);

  if (!summaryRef.current) {
    throw new Error('Checklist response missing summary metadata');
  }

  if (admin) return { ...summaryRef.current, viewerMemberId: '', items };
  return { ...summaryRef.current, items };
}

export const checklistQueryOptions = (groupId: string, viewerUserId: string, admin = false) =>
  queryOptions({
    queryKey: admin ? ['admin-groups', 'checklist', groupId, viewerUserId] : checklistKeys.detail(groupId, viewerUserId),
    queryFn: ({ signal }) => getChecklist(groupId, signal, admin),
    enabled: Boolean(groupId && viewerUserId),
  });

export function useChecklist(groupId: string, viewerUserId: string, admin = false) {
  return useQuery(checklistQueryOptions(groupId, viewerUserId, admin));
}

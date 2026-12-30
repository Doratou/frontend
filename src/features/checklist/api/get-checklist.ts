import { queryOptions, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { ApiError } from '@/lib/api/error';
import { fetchAllPages } from '@/lib/api/pagination';
import { groupApiPath } from '@/lib/api/group-path';
import { saveOfflineAvatar } from '@/lib/offline-avatar';
import {
  forgetOfflineChecklist,
  saveOfflineChecklist,
} from '@/lib/offline-checklists';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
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
      apiClient.get<unknown>(
        admin
          ? `${groupApiPath(groupId, true)}/checklist`
          : groupChecklistPath(groupId),
        {
          params: { filter: 'all', page, limit },
          signal,
        },
      ),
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

export const checklistQueryOptions = (
  groupId: string,
  viewerUserId: string,
  admin = false,
) =>
  queryOptions({
    queryKey: admin
      ? ['admin-groups', 'checklist', groupId, viewerUserId]
      : checklistKeys.detail(groupId, viewerUserId),
    queryFn: async ({ signal, client }) => {
      try {
        const checklist = await getChecklist(groupId, signal, admin);
        if (!admin && !signal.aborted && checklist.groupId === groupId) {
          const viewerAvatar = checklist.memberClaims.find(
            (member) => member.userId === viewerUserId && member.avatarUrl,
          )?.avatarUrl;
          if (viewerAvatar) {
            void saveOfflineAvatar(viewerUserId, viewerAvatar);
          }
          const group = client.getQueryData<{ title: string }>(
            ROOT_QUERY_KEYS.groupSettings(groupId),
          );
          saveOfflineChecklist(viewerUserId, {
            groupId,
            title: group?.title ?? '',
            items: checklist.items.map((item) => ({
              title: item.title,
              kind: item.type,
              mine:
                item.type === 'PERSONAL' ||
                item.assignee?.userId === viewerUserId,
              state:
                item.type === 'PERSONAL'
                  ? item.myCompleted
                    ? 'done'
                    : 'open'
                  : item.assignee
                    ? 'claimed'
                    : 'open',
            })),
          });
        }
        return checklist;
      } catch (error) {
        if (
          !admin &&
          error instanceof ApiError &&
          [401, 403, 404].includes(error.status ?? 0)
        ) {
          forgetOfflineChecklist(groupId, viewerUserId);
        }
        throw error;
      }
    },
    enabled: Boolean(groupId && viewerUserId),
  });

export function useChecklist(
  groupId: string,
  viewerUserId: string,
  admin = false,
) {
  return useQuery(checklistQueryOptions(groupId, viewerUserId, admin));
}

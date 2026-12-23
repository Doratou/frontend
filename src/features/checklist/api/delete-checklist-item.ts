import { apiClient } from '@/lib/api/client';
import { groupApiPath } from '@/lib/api/group-path';
import { checklistItemPath, checklistRequest, unwrap } from './checklist-http';

/** Soft-deletes an item. Claimed group items need the group owner. */
export async function deleteChecklistItem(
  input: { groupId: string; itemId: string; admin?: boolean },
  signal?: AbortSignal,
): Promise<void> {
  const response = await checklistRequest(() =>
    apiClient.delete<unknown>(input.admin ? `${groupApiPath(input.groupId, true)}/checklist/items/${encodeURIComponent(input.itemId)}` : checklistItemPath(input.groupId, input.itemId), {
      signal,
    }),
  );
  unwrap(response.data);
}

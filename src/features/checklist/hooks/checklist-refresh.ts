import type { QueryClient } from '@tanstack/react-query';
import { ChecklistError } from '@/features/checklist/api/checklist-error';
import { checklistKeys } from '@/features/checklist/api/query-keys';

const STALE_CHECKLIST_CODES = new Set([
  'CHECKLIST_ITEM_NOT_FOUND',
  'CHECKLIST_ITEM_ALREADY_CLAIMED',
  'CHECKLIST_ASSIGNEE_REQUIRED',
]);

// Tracks groups that had at least one server state change while multiple
// checklist mutations were in flight concurrently.
const dirtyChecklistGroups = new Set<string>();

export function markChecklistDirty(groupId: string) {
  dirtyChecklistGroups.add(groupId);
}

export function markChecklistDirtyIfStale(groupId: string, error: unknown) {
  if (
    error instanceof ChecklistError &&
    STALE_CHECKLIST_CODES.has(error.code)
  ) {
    dirtyChecklistGroups.add(groupId);
  }
}

/**
 * Refreshes the checklist once the last in-flight checklist mutation for this
 * group finishes, provided at least one mutation succeeded or hit a stale conflict.
 */
export function flushChecklistRefreshIfSettled(
  queryClient: QueryClient,
  groupId: string,
) {
  const inFlight = queryClient.isMutating({
    mutationKey: checklistKeys.group(groupId),
  });
  if (inFlight <= 1 && dirtyChecklistGroups.delete(groupId)) {
    return queryClient.invalidateQueries({
      queryKey: checklistKeys.detail(groupId),
    });
  }
  return Promise.resolve();
}

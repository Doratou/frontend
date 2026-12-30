import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import {
  claimChecklistItem,
  releaseChecklistItem,
} from '@/features/checklist/api/claim-checklist-item';
import { checklistKeys } from '@/features/checklist/api/query-keys';
import { getApiErrorMessage } from '@/lib/api/error';
import {
  flushChecklistRefreshIfSettled,
  markChecklistDirty,
  markChecklistDirtyIfStale,
} from './checklist-refresh';

/**
 * Claims an available item or releases the caller's own claim. The list is
 * refetched once in-flight mutations settle, avoiding intermediate refetches
 * and avoiding needless refetches on non-stale errors.
 */
export function useToggleClaim(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: checklistKeys.group(groupId),
    networkMode: 'always',
    mutationFn: ({ itemId, release }: { itemId: string; release: boolean }) =>
      release
        ? releaseChecklistItem({ groupId, itemId })
        : claimChecklistItem({ groupId, itemId }),
    onSuccess: () => markChecklistDirty(groupId),
    onError: (error) => {
      toast.error('تغییر وضعیت آیتم انجام نشد', {
        description: getApiErrorMessage(error),
      });
      markChecklistDirtyIfStale(groupId, error);
    },
    onSettled: () => flushChecklistRefreshIfSettled(queryClient, groupId),
  });
}

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import { deleteChecklistItem } from '@/features/checklist/api/delete-checklist-item';
import { checklistKeys } from '@/features/checklist/api/query-keys';
import type { Checklist } from '@/features/checklist/types';
import { getApiErrorMessage } from '@/lib/api/error';
import { withoutChecklistItem } from '@/features/checklist/utils';
import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { checklistQueryOptions } from '@/features/checklist/api/get-checklist';
import {
  flushChecklistRefreshIfSettled,
  markChecklistDirty,
  markChecklistDirtyIfStale,
} from './checklist-refresh';

/**
 * Deletes an item and updates the cached checklist counts directly so no
 * extra GET /checklist refetch is needed on success.
 */
export function useDeleteChecklistItem(groupId: string, viewerUserId: string) {
  const queryClient = useQueryClient();
  const admin = useGroupAdminMode();
  return useMutation({
    mutationKey: checklistKeys.group(groupId),
    networkMode: 'always',
    mutationFn: (itemId: string) =>
      deleteChecklistItem({ groupId, itemId, admin }),
    onSuccess: (_data, itemId) => {
      const detailKey = checklistQueryOptions(
        groupId,
        viewerUserId,
        admin,
      ).queryKey;
      const current = queryClient.getQueryData<Checklist>(detailKey);
      if (current) {
        queryClient.setQueryData<Checklist>(
          detailKey,
          withoutChecklistItem(current, itemId),
        );
      } else if (admin) {
        void queryClient.invalidateQueries({ queryKey: detailKey });
      } else {
        markChecklistDirty(groupId);
      }
    },
    onError: (error) => {
      toast.error('حذف آیتم انجام نشد', {
        description: getApiErrorMessage(error),
      });
      if (!admin) markChecklistDirtyIfStale(groupId, error);
    },
    onSettled: () => {
      if (!admin) void flushChecklistRefreshIfSettled(queryClient, groupId);
    },
  });
}

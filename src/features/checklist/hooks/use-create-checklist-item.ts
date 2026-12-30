import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import { createChecklistItem } from '@/features/checklist/api/create-checklist-item';
import { checklistKeys } from '@/features/checklist/api/query-keys';
import type { ChecklistItemType } from '@/features/checklist/types';
import { getApiErrorMessage } from '@/lib/api/error';
import {
  flushChecklistRefreshIfSettled,
  markChecklistDirty,
} from './checklist-refresh';

/** Adds an item, then refetches the checklist so counts and reports stay correct. */
export function useCreateChecklistItem(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: checklistKeys.group(groupId),
    networkMode: 'always',
    mutationFn: (input: { title: string; type: ChecklistItemType }) =>
      createChecklistItem({ groupId, ...input }),
    onSuccess: () => markChecklistDirty(groupId),
    onError: (error) =>
      toast.error('افزودن آیتم انجام نشد', {
        description: getApiErrorMessage(error),
      }),
    onSettled: () => flushChecklistRefreshIfSettled(queryClient, groupId),
  });
}

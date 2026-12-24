import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import { deleteChecklistItem } from '@/features/checklist/api/delete-checklist-item';
import { checklistKeys } from '@/features/checklist/api/query-keys';
import type { Checklist } from '@/features/checklist/types';
import { getApiErrorMessage } from '@/lib/api/error';
import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { checklistQueryOptions } from '@/features/checklist/api/get-checklist';
import {
  flushChecklistRefreshIfSettled,
  markChecklistDirty,
  markChecklistDirtyIfStale,
} from './checklist-refresh';

function removeChecklistItemFromCache(
  checklist: Checklist,
  itemId: string,
): Checklist {
  const target = checklist.items.find((item) => item.id === itemId);
  if (!target) return checklist;

  const items = checklist.items.filter((item) => item.id !== itemId);
  const groupItemCount = items.filter((item) => item.type === 'GROUP').length;
  const personalItemCount = items.length - groupItemCount;
  const claimedItemCount = items.filter(
    (item) => item.type === 'GROUP' && item.assignee !== null,
  ).length;
  const unclaimedItemCount = groupItemCount - claimedItemCount;
  const myClaimedItemCount = items.filter(
    (item) =>
      item.type === 'GROUP' &&
      item.assignee?.memberId === checklist.viewerMemberId,
  ).length;

  const releasedMemberId = target.assignee?.memberId;
  const memberClaims = releasedMemberId
    ? checklist.memberClaims.map((member) =>
        member.memberId === releasedMemberId
          ? {
              ...member,
              claimedItemCount: Math.max(0, member.claimedItemCount - 1),
            }
          : member,
      )
    : checklist.memberClaims;

  return {
    ...checklist,
    items,
    memberClaims,
    summary: {
      totalItems: items.length,
      groupItemCount,
      personalItemCount,
      claimedItemCount,
      unclaimedItemCount,
      myClaimedItemCount,
      progressPercent:
        groupItemCount > 0
          ? Math.round((claimedItemCount / groupItemCount) * 100)
          : 0,
    },
  };
}

/**
 * Deletes an item and updates the cached checklist counts directly so no
 * extra GET /checklist refetch is needed on success.
 */
export function useDeleteChecklistItem(groupId: string, viewerUserId: string) {
  const queryClient = useQueryClient();
  const admin = useGroupAdminMode();
  return useMutation({
    mutationKey: checklistKeys.group(groupId),
    mutationFn: (itemId: string) => deleteChecklistItem({ groupId, itemId, admin }),
    onSuccess: (_data, itemId) => {
      toast.success('آیتم حذف شد');
      if (admin) {
        void queryClient.invalidateQueries({ queryKey: checklistQueryOptions(groupId, viewerUserId, true).queryKey });
        return;
      }
      const detailKey = checklistKeys.detail(groupId, viewerUserId);
      const current = queryClient.getQueryData<Checklist>(detailKey);
      if (current) {
        queryClient.setQueryData<Checklist>(
          detailKey,
          removeChecklistItemFromCache(current, itemId),
        );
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

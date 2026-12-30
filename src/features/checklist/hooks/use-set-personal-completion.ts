import { vibrate } from '@/lib/device-feedback';
import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import { checklistKeys } from '@/features/checklist/api/query-keys';
import { setPersonalCompletion } from '@/features/checklist/api/set-personal-completion';
import type { Checklist } from '@/features/checklist/types';
import { getApiErrorMessage } from '@/lib/api/error';
import { useAuthStore } from '@/stores/auth-store';
import {
  flushChecklistRefreshIfSettled,
  markChecklistDirty,
  markChecklistDirtyIfStale,
} from './checklist-refresh';

export function useSetPersonalCompletion(groupId: string, itemId: string) {
  const queryClient = useQueryClient();
  const viewerUserId = useAuthStore((state) => state.user?.id ?? '');
  const mutationKey = checklistKeys.completion(groupId, viewerUserId, itemId);
  const isPending = useIsMutating({ mutationKey, exact: true }) > 0;
  const { mutate } = useMutation({
    mutationKey,
    networkMode: 'always',
    mutationFn: (completed: boolean) =>
      setPersonalCompletion({ groupId, itemId, completed }),
    onSuccess: (saved) => {
      vibrate();
      queryClient.setQueryData<Checklist>(
        checklistKeys.detail(groupId, viewerUserId),
        (current) =>
          current && {
            ...current,
            items: current.items.map((item) =>
              item.id === itemId
                ? {
                    ...item,
                    myCompleted: saved.my_completed,
                    canSetCompletion: saved.can_set_completion,
                  }
                : item,
            ),
          },
      );
      markChecklistDirty(groupId);
    },
    onError: (error) => {
      toast.error('تغییر وضعیت وسیلهٔ شخصی انجام نشد', {
        description: getApiErrorMessage(error),
      });
      markChecklistDirtyIfStale(groupId, error);
    },
    onSettled: () => flushChecklistRefreshIfSettled(queryClient, groupId),
  });

  return { isPending, mutate };
}

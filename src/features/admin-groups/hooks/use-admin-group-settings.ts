import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import {
  removeAdminGroupMember,
  updateAdminGroupCover,
  updateAdminGroupInfo,
  updateAdminGroupStatus,
} from '../api/admin-group-settings-api';
import { ADMIN_GROUPS_QUERY_KEY } from '../api/query-keys';
import type { AdminGroupStatusUpdate } from '../types';

function useRefreshAdminGroups() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ADMIN_GROUPS_QUERY_KEY });
  };
}

export function useAdminGroupInfoMutations(groupId: string) {
  const refresh = useRefreshAdminGroups();
  const update = useMutation({
    mutationFn: (values: { title: string; description: string }) =>
      updateAdminGroupInfo(groupId, values),
    onSuccess: refresh,
  });
  const updateCover = useMutation({
    mutationFn: (file: File) => updateAdminGroupCover(groupId, file),
    onSuccess: () => {
      toast.success('تصویر اکیپ به‌روزرسانی شد.');
      refresh();
    },
  });
  return { update, updateCover };
}

export function useAdminGroupStatusMutation(groupId: string) {
  const refresh = useRefreshAdminGroups();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: AdminGroupStatusUpdate) =>
      updateAdminGroupStatus(groupId, status),
    onSuccess: () => {
      toast.success('وضعیت اکیپ تغییر کرد.');
      refresh();
      void queryClient.invalidateQueries({ queryKey: ROOT_QUERY_KEYS.groups });
      void queryClient.invalidateQueries({
        queryKey: ROOT_QUERY_KEYS.dongGroup(groupId),
      });
    },
  });
}

export function useAdminGroupMemberRemoval(groupId: string) {
  const refresh = useRefreshAdminGroups();
  return useMutation({
    mutationFn: (memberId: string) => removeAdminGroupMember(groupId, memberId),
    onSuccess: refresh,
  });
}

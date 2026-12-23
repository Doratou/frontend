import { useQuery } from '@tanstack/react-query';
import { getAdminGroupPlan } from '../api/admin-group-plan-api';
import { ADMIN_GROUPS_QUERY_KEY } from '../api/query-keys';

export function useAdminGroupPlan(groupId: string) {
  return useQuery({
    queryKey: [...ADMIN_GROUPS_QUERY_KEY, 'plan', groupId],
    staleTime: 30_000,
    retry: false,
    queryFn: ({ signal }) => getAdminGroupPlan(groupId, signal),
  });
}

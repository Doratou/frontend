import { useQuery } from '@tanstack/react-query';
import { getGroupPlan } from '../api/get-group-plan';
import { premiumKeys } from '../api/query-keys';

export function useGroupPlan(groupId: string, enabled = true) {
  return useQuery({
    queryKey: premiumKeys.plan(groupId),
    queryFn: ({ signal }) => getGroupPlan(groupId, signal),
    enabled: Boolean(groupId) && enabled,
    staleTime: 30_000,
  });
}

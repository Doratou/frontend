import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { useQuery } from '@tanstack/react-query';
import { pollsQueryOptions } from '@/features/poll/api/get-polls';

export function usePolls(groupId: string) {
  return useQuery(pollsQueryOptions(groupId, useGroupAdminMode()));
}

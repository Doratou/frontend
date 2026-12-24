import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { queryOptions, useQuery } from '@tanstack/react-query';
import { getLottery } from '@/features/lottery/api/get-lottery';
import { lotteryKeys } from '@/features/lottery/api/query-keys';

// A completed draw never changes.
export function lotteryDetailOptions(groupId: string, lotteryId: string, admin = false) {
  return queryOptions({
    queryKey: [...(admin ? ['admin-groups'] : []), ...lotteryKeys.detail(groupId, lotteryId)],
    queryFn: ({ signal }) => getLottery({ groupId, lotteryId }, signal, admin),
    staleTime: Infinity,
  });
}

// Candidates are not part of the history list, so the details dialog loads them
// when it opens. Pass `null` while it is closed.
export function useLotteryDetail(groupId: string, lotteryId: string | null) {
  return useQuery({
    ...lotteryDetailOptions(groupId, lotteryId ?? '', useGroupAdminMode()),
    enabled: lotteryId !== null,
  });
}

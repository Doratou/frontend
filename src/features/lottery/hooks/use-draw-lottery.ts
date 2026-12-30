import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import { drawLottery } from '@/features/lottery/api/draw-lottery';
import { getLotteryErrorMessage } from '@/features/lottery/api/lottery-error';
import { lotteryKeys } from '@/features/lottery/api/query-keys';
import type { Lottery } from '@/features/lottery/types';

export function useDrawLottery(groupId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    networkMode: 'always',
    retry: false,
    mutationFn: (lotteryId: string) => {
      if (!navigator.onLine) {
        throw new Error('برای چرخاندن گردونه به اینترنت وصل شوید.');
      }
      return drawLottery({ groupId, lotteryId });
    },
    onError: (error) =>
      toast.error('چرخاندن گردونه انجام نشد', {
        description: navigator.onLine
          ? getLotteryErrorMessage(error)
          : 'برای چرخاندن گردونه به اینترنت وصل شوید.',
      }),
  });

  // Called after the wheel stops. Refreshing earlier would reveal the winner
  // in the history table while the wheel is still spinning.
  const refreshLotteries = (completed?: Lottery | null) => {
    if (completed) {
      queryClient.setQueryData(lotteryKeys.active(groupId), null);
      queryClient.setQueryData(
        lotteryKeys.detail(groupId, completed.id),
        completed,
      );
    } else {
      void queryClient.invalidateQueries({
        queryKey: lotteryKeys.active(groupId),
      });
    }
    return queryClient.invalidateQueries({
      queryKey: lotteryKeys.history(groupId),
    });
  };

  return { ...mutation, refreshLotteries };
}

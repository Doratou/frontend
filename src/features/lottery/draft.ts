import type { LotteryDraft } from '@/lib/lottery-draft';

export type { LotteryDraft };

export function emptyLotteryDraft(): LotteryDraft {
  return { title: '', mode: 'equal', options: [] };
}

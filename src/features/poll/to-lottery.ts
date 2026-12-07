import { z } from 'zod';
import {
  allocateProportionalWeights,
  createLotterySchema,
  LOTTERY_OPTION_MAX_LENGTH,
  LOTTERY_TITLE_MAX_LENGTH,
  splitEvenly,
  type LotteryDraft,
} from '@/lib/lottery-draft';
import type { Poll } from './types';

// Cuts text that exceeds a lottery limit, so the create form never starts invalid.
function fit(text: string, max: number): string {
  const value = text.trim();
  return value.length <= max ? value : `${value.slice(0, max - 1).trimEnd()}…`;
}

/**
 * The lottery form values for a poll. With votes it is a weighted lottery whose
 * percentages follow the share of selections (options nobody chose are left out,
 * as a zero chance is not allowed). Without votes, or with fewer than two voted
 * options, every option gets the same chance.
 */
export function pollToLotteryDraft(poll: Poll): LotteryDraft {
  const title = fit(poll.title, LOTTERY_TITLE_MAX_LENGTH);
  const voted = poll.options.filter((option) => option.votes > 0);

  if (voted.length >= 2) {
    const weights = allocateProportionalWeights(
      voted.map((option) => option.votes),
    );
    return {
      title,
      mode: 'weighted',
      options: voted.map((option, index) => ({
        memberId: null,
        label: fit(option.label, LOTTERY_OPTION_MAX_LENGTH),
        weight: weights[index] ?? 0,
      })),
    };
  }

  const weights = splitEvenly(poll.options.length);
  return {
    title,
    mode: 'equal',
    options: poll.options.map((option, index) => ({
      memberId: null,
      label: fit(option.label, LOTTERY_OPTION_MAX_LENGTH),
      weight: weights[index] ?? 0,
    })),
  };
}

// Router state is untyped history data, so it is validated before it is used.
const pollLotteryStateSchema = z.object({
  pollId: z.string().min(1),
  draft: createLotterySchema,
});

/** What the poll sends to the lottery page when it is turned into a lottery. */
export type PollLotteryState = z.infer<typeof pollLotteryStateSchema>;

export function parsePollLotteryState(state: unknown): PollLotteryState | null {
  const result = pollLotteryStateSchema.safeParse(state);
  return result.success ? result.data : null;
}

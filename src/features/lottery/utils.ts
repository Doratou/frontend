import {
  LOTTERY_WEIGHT_TOTAL,
  splitEvenly,
  type LotteryDraft,
} from '@/lib/lottery-draft';
import { formatNumber } from '@/utils/format';
import type {
  Lottery,
  LotteryHistoryEntry,
  LotteryMember,
  LotteryOption,
  LotterySummary,
  LotteryWinner,
} from './types';

// Chance of an option in percent. The server's total is always 100, so this
// equals the weight, but dividing keeps it correct for any total.
export function getOptionChance(
  lottery: Pick<Lottery, 'totalWeight'>,
  option: LotteryOption,
): number {
  return lottery.totalWeight > 0
    ? (option.weight / lottery.totalWeight) * 100
    : 0;
}

export function findOption(
  lottery: Pick<Lottery, 'options'>,
  optionId: string | null,
): LotteryOption | null {
  return lottery.options.find((option) => option.id === optionId) ?? null;
}

export { splitEvenly };

export function formatFallbackMemberName(userId: string): string {
  return `کاربر ${formatNumber(Number(userId))}`;
}

function resolveUser(userId: string, members: LotteryMember[]): LotteryWinner {
  const member = members.find((item) => item.id === userId);
  // A user who is no longer in the group has no entry in the members list.
  return member
    ? { label: member.name, member }
    : { label: formatFallbackMemberName(userId), member: null };
}

// USER candidates only carry a user ID, so names and avatars come from the
// group's members. TEXT candidates are left untouched.
export function resolveOptionProfiles(
  lottery: Lottery,
  members: LotteryMember[],
): Lottery {
  return {
    ...lottery,
    options: lottery.options.map((option) =>
      option.userId === null
        ? option
        : { ...option, ...resolveUser(option.userId, members) },
    ),
  };
}

export function toHistoryEntries(
  summaries: LotterySummary[],
  members: LotteryMember[],
): LotteryHistoryEntry[] {
  return summaries.flatMap((summary) => {
    const { result } = summary;
    if (!result) return [];
    return [
      {
        id: summary.id,
        title: summary.title,
        mode: summary.mode,
        optionCount: summary.optionCount,
        drawnAt: result.drawnAt,
        winnerChance: result.weight,
        winner:
          result.kind === 'user'
            ? resolveUser(result.value, members)
            : { label: result.value, member: null },
      },
    ];
  });
}

// IDs of users not already covered by the shared group cache (for example,
// former members whose historical draw result still references their user ID).
export function collectProfileIds(
  lotteries: (Lottery | null)[],
  summaries: LotterySummary[],
  excludeUserIds?: ReadonlySet<string>,
): string[] {
  const ids = new Set<string>();
  const addIfMissing = (userId: string) => {
    if (!excludeUserIds?.has(userId)) {
      ids.add(userId);
    }
  };

  for (const lottery of lotteries) {
    for (const option of lottery?.options ?? []) {
      if (option.userId) addIfMissing(option.userId);
    }
  }
  for (const summary of summaries) {
    if (summary.result?.kind === 'user') addIfMissing(summary.result.value);
  }
  return [...ids];
}

// Members come with a name only; the public profile adds the current avatar.
export function mergeProfiles(
  members: LotteryMember[],
  profiles: LotteryMember[],
): LotteryMember[] {
  const byId = new Map(
    profiles.map((profile) => [profile.id, profile] as const),
  );
  return members.map((member) => {
    const profile = byId.get(member.id);
    return profile
      ? {
          ...member,
          name: profile.name || member.name,
          avatarUrl: profile.avatarUrl,
        }
      : member;
  });
}

// Everybody a draw can refer to: current members plus users known only through
// their profile (for example somebody who left the group after being a winner).
export function buildDirectory(
  members: LotteryMember[],
  profiles: LotteryMember[],
): LotteryMember[] {
  const known = new Set(members.map((member) => member.id));
  return [...members, ...profiles.filter((profile) => !known.has(profile.id))];
}

// A group has at most one draft, and a draft from the server that differs from
// the pinned lottery is newer than it, so it takes over the stage.
export function pickStageLottery(
  pinned: Lottery | null,
  active: Lottery | null,
): Lottery | null {
  if (!pinned) return active;
  if (!active || active.id === pinned.id) return pinned;
  return Date.parse(active.createdAt) > Date.parse(pinned.createdAt)
    ? active
    : pinned;
}

// In a weighted lottery the last option is not typed in: it takes whatever the
// other options leave of the 100%. `weights` are the values in list order.
export function getLastWeight(weights: number[]): number {
  const others = weights
    .slice(0, -1)
    .reduce((sum, weight) => sum + (Number.isFinite(weight) ? weight : 0), 0);
  // Rounded to hundredths so values such as 0.1 + 0.2 do not leave a remainder.
  return Math.max(0, Math.round((LOTTERY_WEIGHT_TOTAL - others) * 100) / 100);
}

export function summarizeWeights(
  weights: number[],
  optionCount: number,
  isWeighted: boolean,
): { lastWeight: number; total: number; totalIsValid: boolean } {
  const lastWeight = getLastWeight(weights);
  const enteredSum = weights
    .slice(0, Math.max(0, optionCount - 1))
    .reduce((sum, weight) => sum + (Number.isFinite(weight) ? weight : 0), 0);
  const total =
    Math.round(
      (enteredSum + (isWeighted && optionCount > 0 ? lastWeight : 0)) * 100,
    ) / 100;
  return {
    lastWeight,
    total,
    totalIsValid: Math.round(total * 100) === LOTTERY_WEIGHT_TOTAL * 100,
  };
}

// "Create again": a finished lottery becomes the starting values of the create
// dialog. The old one stays in the history untouched; submitting creates a new,
// independent draw. USER options keep their user ID, so a member who has left
// the group is rejected by the server and can be removed from the list.
export function toDraft(lottery: Lottery): LotteryDraft {
  return {
    title: lottery.title,
    mode: lottery.mode,
    options: lottery.options.map((option) => ({
      memberId: option.userId,
      label: option.label,
      weight: option.weight,
    })),
  };
}

export function withEvenWeights<T extends { weight: number }>(items: T[]): T[] {
  const weights = splitEvenly(items.length);
  return items.map((item, index) => ({ ...item, weight: weights[index] ?? 0 }));
}

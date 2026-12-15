import { z } from 'zod';
import { formatNumber } from '@/utils/format';

export const LOTTERY_MIN_OPTIONS = 2;
// The wheel component renders between 2 and 24 sectors (the API allows 100).
export const LOTTERY_MAX_OPTIONS = 24;
export const LOTTERY_TITLE_MAX_LENGTH = 60;
export const LOTTERY_OPTION_MAX_LENGTH = 40;
// Weighted lotteries are entered as percentages that add up to this total.
export const LOTTERY_WEIGHT_TOTAL = 100;

const optionSchema = z.object({
  memberId: z.string().nullable(),
  label: z
    .string()
    .trim()
    .min(1, 'نام گزینه را وارد کنید.')
    .max(
      LOTTERY_OPTION_MAX_LENGTH,
      `نام گزینه نباید بیشتر از ${formatNumber(LOTTERY_OPTION_MAX_LENGTH)} کاراکتر باشد.`,
    ),
  weight: z.number({ error: 'درصد را وارد کنید.' }),
});

export const createLotterySchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'عنوان قرعه‌کشی را وارد کنید.')
      .max(
        LOTTERY_TITLE_MAX_LENGTH,
        `عنوان نباید بیشتر از ${formatNumber(LOTTERY_TITLE_MAX_LENGTH)} کاراکتر باشد.`,
      ),
    mode: z.enum(['equal', 'weighted']),
    options: z
      .array(optionSchema)
      .min(
        LOTTERY_MIN_OPTIONS,
        `حداقل ${formatNumber(LOTTERY_MIN_OPTIONS)} گزینه لازم است.`,
      )
      .max(
        LOTTERY_MAX_OPTIONS,
        `حداکثر ${formatNumber(LOTTERY_MAX_OPTIONS)} گزینه مجاز است.`,
      ),
  })
  .superRefine((values, ctx) => {
    if (values.mode !== 'weighted') return;

    values.options.forEach((option, index) => {
      const valid =
        Number.isFinite(option.weight) &&
        option.weight > 0 &&
        option.weight <= LOTTERY_WEIGHT_TOTAL &&
        Math.abs(option.weight * 100 - Math.round(option.weight * 100)) < 1e-6;
      if (!valid) {
        const nothingLeft =
          index === values.options.length - 1 && option.weight <= 0;
        ctx.addIssue({
          code: 'custom',
          path: ['options', index, 'weight'],
          message: nothingLeft
            ? 'برای گزینه‌ی آخر درصدی باقی نمانده است؛ درصد بقیه را کمتر کنید.'
            : `درصد باید بین ۰٫۰۱ تا ${formatNumber(LOTTERY_WEIGHT_TOTAL)} با حداکثر دو رقم اعشار باشد.`,
        });
      }
    });

    const total =
      Math.round(
        values.options.reduce((sum, option) => sum + option.weight, 0) * 100,
      ) / 100;
    if (Math.round(total * 100) !== LOTTERY_WEIGHT_TOTAL * 100) {
      ctx.addIssue({
        code: 'custom',
        path: ['options'],
        message: `مجموع درصدها باید ${formatNumber(LOTTERY_WEIGHT_TOTAL)}٪ باشد؛ اکنون ${formatNumber(total)}٪ است.`,
      });
    }
  });

export type CreateLotteryFormValues = z.infer<typeof createLotterySchema>;
export type LotteryDraft = CreateLotteryFormValues;

/** Splits 100 into `count` whole numbers that add up to exactly 100. */
export function splitEvenly(count: number): number[] {
  if (count <= 0) return [];
  const base = Math.floor(LOTTERY_WEIGHT_TOTAL / count);
  const remainder = LOTTERY_WEIGHT_TOTAL - base * count;
  return Array.from(
    { length: count },
    (_, index) => base + (index < remainder ? 1 : 0),
  );
}

/**
 * Whole percentages, each at least 1, that add up to exactly 100 and follow
 * the proportions of `counts` (largest remainder method).
 */
export function allocateProportionalWeights(counts: number[]): number[] {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total <= 0) return splitEvenly(counts.length);
  const exact = counts.map((count) => (count / total) * LOTTERY_WEIGHT_TOTAL);
  const weights = exact.map((value) => Math.floor(value));

  let left = LOTTERY_WEIGHT_TOTAL - weights.reduce((sum, w) => sum + w, 0);
  const byRemainder = exact
    .map((value, index) => ({ index, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest);
  for (const { index } of byRemainder) {
    if (left <= 0) break;
    weights[index] = (weights[index] ?? 0) + 1;
    left -= 1;
  }

  // A lottery weight below 1 is invalid, so tiny shares borrow 1% from the largest.
  weights.forEach((weight, index) => {
    if (weight >= 1) return;
    const largest = weights.indexOf(Math.max(...weights));
    weights[largest] = (weights[largest] ?? 0) - 1;
    weights[index] = 1;
  });
  return weights;
}

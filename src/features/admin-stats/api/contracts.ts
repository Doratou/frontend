import { z } from 'zod';

export const adminStatsPeriodSchema = z.enum(['week', 'month', 'year', 'all']);

export const adminPerformanceBucketSchema = z.enum(['day', 'month']);

export const userGrowthPointDtoSchema = z.object({
  date: z.string(),
  count: z.number().int().nonnegative(),
});

export const adminPerformanceStatisticsDtoSchema = z.object({
  period: adminStatsPeriodSchema,
  from: z.string(),
  until: z.string(),
  bucket: adminPerformanceBucketSchema,
  timezone: z.string(),
  payment_mode: z.string(),
  new_users: z.number().int().nonnegative(),
  new_groups: z.number().int().nonnegative(),
  tokens_sold: z.number().int().nonnegative(),
  purchase_amount_toman: z.number().int().nonnegative(),
  premium_tokens_spent: z.number().int().nonnegative(),
  user_growth: z.array(userGrowthPointDtoSchema),
});

export const adminPerformanceDataSchema = z.object({
  calculated_at: z.string(),
  statistics: adminPerformanceStatisticsDtoSchema,
});

export const adminOverviewUsersDtoSchema = z.object({
  total: z.number().int().nonnegative(),
  logged_in_last_30_days: z.number().int().nonnegative(),
  token_buyers: z.number().int().nonnegative(),
  without_group: z.number().int().nonnegative(),
  blocked: z.number().int().nonnegative(),
  complete_profiles: z.number().int().nonnegative(),
});

export const adminOverviewGroupsDtoSchema = z.object({
  total: z.number().int().nonnegative(),
  active: z.number().int().nonnegative(),
  settling: z.number().int().nonnegative(),
  archived: z.number().int().nonnegative(),
  premium: z.number().int().nonnegative(),
  regular: z.number().int().nonnegative(),
  average_members: z.number().nonnegative(),
  average_lifetime_days: z.number().nonnegative(),
  average_expense_toman: z.number().nonnegative(),
  average_storage_bytes: z.number().nonnegative(),
  inactive_last_seven_days: z.number().int().nonnegative(),
});

export const adminOverviewToolsDtoSchema = z.object({
  average_expenses: z.number().nonnegative(),
  average_receipts: z.number().nonnegative(),
  average_polls: z.number().nonnegative(),
  average_lucky_draws: z.number().nonnegative(),
});

export const adminBestSellingPackageDtoSchema = z.object({
  package_id: z.string(),
  token_amount: z.number().int().nonnegative(),
  sales: z.number().int().nonnegative(),
});

export const adminOverviewWalletsDtoSchema = z.object({
  remaining_tokens: z.number().int().nonnegative(),
  best_selling_package: adminBestSellingPackageDtoSchema.nullable(),
  average_premium_members: z.number().nonnegative().nullable(),
  average_premium_days: z.number().nonnegative().nullable(),
  average_premium_storage_bytes: z.number().nonnegative().nullable(),
});

export const adminOverviewReportsDtoSchema = z.object({
  open: z.number().int().nonnegative(),
  average_response_hours: z.number().nonnegative().nullable(),
});

export const adminOverviewStatisticsDtoSchema = z.object({
  users: adminOverviewUsersDtoSchema,
  groups: adminOverviewGroupsDtoSchema,
  tools: adminOverviewToolsDtoSchema,
  wallets: adminOverviewWalletsDtoSchema,
  reports: adminOverviewReportsDtoSchema,
});

export const adminOverviewDataSchema = z.object({
  calculated_at: z.string(),
  statistics: adminOverviewStatisticsDtoSchema,
});

export const adminRankingRowDtoSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  value: z.number().nonnegative(),
});

export const adminRankingsStatisticsDtoSchema = z.object({
  token_buyers: z.array(adminRankingRowDtoSchema),
  group_sizes: z.array(adminRankingRowDtoSchema),
  premium_spend: z.array(adminRankingRowDtoSchema),
  group_storage: z.array(adminRankingRowDtoSchema),
  longest_trips: z.array(adminRankingRowDtoSchema),
});

export const adminRankingsDataSchema = z.object({
  calculated_at: z.string(),
  statistics: adminRankingsStatisticsDtoSchema,
});

export type AdminPerformanceDataDto = z.output<
  typeof adminPerformanceDataSchema
>;
export type AdminOverviewDataDto = z.output<typeof adminOverviewDataSchema>;
export type AdminRankingsDataDto = z.output<typeof adminRankingsDataSchema>;

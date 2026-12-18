import { z } from 'zod';
import { paginationSchema } from '@/lib/api/pagination';

export const walletApiTransactionTypeSchema = z.enum([
  'PURCHASE',
  'SPEND',
  'REWARD',
]);
export type WalletApiTransactionType = z.infer<
  typeof walletApiTransactionTypeSchema
>;

export const walletApiTransactionStatusSchema = z.enum(['SUCCEEDED', 'FAILED']);
export type WalletApiTransactionStatus = z.infer<
  typeof walletApiTransactionStatusSchema
>;

export const walletOfferPackageSchema = z.object({
  id: z.string().min(1),
  token_amount: z.number().int().positive(),
  amount_toman: z.number().int().nonnegative(),
  discount_percent: z.number().int().min(0).max(100),
  is_popular: z.boolean(),
});
export type WalletOfferPackageDto = z.infer<typeof walletOfferPackageSchema>;

export const walletOffersSchema = z.object({
  currency: z.string(),
  token_price_toman: z.number().int().positive(),
  price_updated_at: z.string(),
  custom_min_tokens: z.number().int().positive(),
  custom_max_tokens: z.number().int().positive(),
  packages: z.array(walletOfferPackageSchema),
});
export type WalletOffersDto = z.infer<typeof walletOffersSchema>;

export const profileCompletionStepsSchema = z.object({
  full_name: z.boolean(),
  profile_photo: z.boolean(),
  verified_email: z.boolean(),
  verified_phone: z.boolean(),
  telegram_connected: z.boolean(),
  card_number: z.boolean().optional(),
});

export const profileCompletionSchema = z.object({
  steps: profileCompletionStepsSchema,
  completed_steps: z.number().int().min(0),
  total_steps: z.number().int().positive(),
  progress_percent: z.number().int().min(0).max(100),
  reward_tokens: z.number().int().nonnegative(),
  reward_granted: z.boolean(),
});

export const walletSummarySchema = z.object({
  wallet: z.number().int().nonnegative(),
  currency: z.string(),
  purchased_tokens: z.number().int().nonnegative(),
  spent_tokens: z.number().int().nonnegative(),
  rewarded_tokens: z.number().int().nonnegative(),
  token_price_toman: z.number().int().positive().nullable(),
  price_updated_at: z.string().nullable(),
  estimated_value_toman: z.number().int().nonnegative().nullable(),
  profile_completion: profileCompletionSchema,
});
export type WalletSummaryDto = z.infer<typeof walletSummarySchema>;

export const walletTransactionDtoSchema = z.object({
  id: z.number().int().positive(),
  type: walletApiTransactionTypeSchema,
  status: walletApiTransactionStatusSchema,
  description: z.string(),
  token_amount: z.number().int().nonnegative(),
  token_delta: z.number().int(),
  balance_after: z.number().int().nonnegative(),
  currency: z.string(),
  amount_toman: z.number().int().nonnegative().nullable(),
  base_unit_price_toman: z.number().int().positive().nullable(),
  discount_percent: z.number().int().min(0).max(100),
  package_id: z.string().nullable(),
  tracking_code: z.string().nullable(),
  payment_mode: z.string().nullable(),
  reward_code: z.string().nullable().optional(),
  group_id: z.number().int().positive().nullable().optional(),
  group_title: z.string().nullable().optional(),
  created_at: z.string(),
});
export type WalletTransactionDto = z.infer<typeof walletTransactionDtoSchema>;

export const walletTransactionsListSchema = z.object({
  items: z.array(walletTransactionDtoSchema),
  pagination: paginationSchema,
});
export type WalletTransactionsListDto = z.infer<
  typeof walletTransactionsListSchema
>;

import { z } from 'zod';
import { unwrapEnvelope } from '@/lib/api/envelope';

const groupPlanTypeSchema = z
  .string()
  .transform((v) => v.toUpperCase())
  .pipe(z.enum(['FREE', 'PREMIUM']));

const groupLifecycleStatusSchema = z
  .string()
  .transform((v) => v.toUpperCase())
  .pipe(z.enum(['ACTIVE', 'SETTLING', 'CLOSED']));

const premiumPaymentKindSchema = z
  .string()
  .transform((v) => v.toUpperCase())
  .pipe(
    z.enum(['ACTIVATION', 'MEMBERS', 'DURATION', 'STORAGE', 'HAMYAR', 'MIXED']),
  );

const premiumShareStatusSchema = z
  .string()
  .transform((v) => v.toUpperCase())
  .pipe(z.enum(['UNSHARED', 'SHARED', 'PRICE_UNAVAILABLE']));

export const groupPlanDtoSchema = z.object({
  group_id: z.number().int(),
  owner_user_id: z.number().int(),
  status: groupLifecycleStatusSchema,
  plan: groupPlanTypeSchema,
  premium_until: z.string().nullable().optional().default(null),
  premium_started_at: z.string().nullable().optional().default(null),
  premium_total_days: z.number().int().nonnegative().optional().default(0),
  premium_remaining_days: z.number().int().nonnegative().optional().default(0),
  settlement_deadline_at: z.string().nullable().optional().default(null),
  active_members: z.number().int().nonnegative().optional().default(0),
  member_limit: z.number().int().nonnegative().optional().default(100),
  storage_limit_bytes: z.number().nonnegative().optional().default(104_857_600),
  storage_base_bytes: z.number().nonnegative().optional().default(104_857_600),
  storage_purchased_bytes: z.number().nonnegative().optional().default(0),
  storage_used_bytes: z.number().nonnegative().optional().default(0),
  settlement_receipt_limit_bytes: z
    .number()
    .nonnegative()
    .optional()
    .default(0),
  settlement_receipt_used_bytes: z.number().nonnegative().optional().default(0),
  hamyar_uses_remaining: z.number().int().nonnegative().optional().default(0),
  hamyar_uses_total: z.number().int().nonnegative().optional().default(0),
  can_use_hamyar: z.boolean().optional().default(false),
  can_manage: z.boolean().optional().default(false),
});

export type GroupPlanDto = z.infer<typeof groupPlanDtoSchema>;

const sharePreviewDtoSchema = z.object({
  member_count: z.number().int().nonnegative().optional().default(0),
  min_share_toman: z.number().nonnegative().optional().default(0),
  max_share_toman: z.number().nonnegative().optional().default(0),
});

export const premiumQuoteDtoSchema = z.object({
  quote_id: z.string().min(1),
  expires_at: z.string(),
  price_tokens: z.number().int().nonnegative(),
  base_tokens: z.number().int().nonnegative().optional().default(0),
  capacity_tokens: z.number().int().nonnegative().optional().default(0),
  capacity_tenths_of_token: z
    .number()
    .int()
    .nonnegative()
    .optional()
    .default(0),
  storage_tokens: z.number().int().nonnegative().optional().default(0),
  hamyar_tokens: z.number().int().nonnegative().optional().default(0),
  subtotal_tokens: z.number().int().nonnegative().optional().default(0),
  discount_tokens: z.number().int().nonnegative().optional().default(0),
  token_price_toman: z.number().nonnegative().optional().default(0),
  amount_toman: z.number().nonnegative().optional().default(0),
  wallet_balance_tokens: z.number().int().nonnegative().optional().default(0),
  wallet_after_tokens: z.number().int().nullable().optional().default(null),
  missing_tokens: z.number().int().nonnegative().optional().default(0),
  share_preview: sharePreviewDtoSchema.optional().default({
    member_count: 0,
    min_share_toman: 0,
    max_share_toman: 0,
  }),
  resulting_plan: groupPlanDtoSchema,
});

export type PremiumQuoteDto = z.infer<typeof premiumQuoteDtoSchema>;

export const premiumPaymentDtoSchema = z.object({
  id: z.number().int(),
  kind: premiumPaymentKindSchema,
  payer_user_id: z.number().int(),
  payer_name: z.string().optional().default(''),
  purchased_at: z.string(),
  paid_tokens: z.number().int().nonnegative(),
  token_price_toman: z
    .number()
    .nonnegative()
    .nullable()
    .optional()
    .default(null),
  amount_toman: z.number().nonnegative().nullable().optional().default(null),
  added_members: z.number().int().nonnegative().optional().default(0),
  extra_days: z.number().int().nonnegative().optional().default(0),
  added_storage_bytes: z.number().nonnegative().optional().default(0),
  added_hamyar_uses: z.number().int().nonnegative().optional().default(0),
  share_status: premiumShareStatusSchema,
  expense_id: z.number().int().nullable().optional().default(null),
});

export type PremiumPaymentDto = z.infer<typeof premiumPaymentDtoSchema>;

export const premiumPaymentsResponseDtoSchema = z.object({
  items: z.array(premiumPaymentDtoSchema).optional().default([]),
  pagination: z
    .object({
      page: z.number().int().positive().optional().default(1),
      limit: z.number().int().positive().optional().default(20),
      total: z.number().int().nonnegative().optional().default(0),
    })
    .optional()
    .default({ page: 1, limit: 20, total: 0 }),
  summary: z.object({
    total_tokens: z.number().int().nonnegative().optional().default(0),
    unshared_tokens: z.number().int().nonnegative().optional().default(0),
    shareable_count: z.number().int().nonnegative().optional().default(0),
    unpriced_count: z.number().int().nonnegative().optional().default(0),
    total_priced_toman: z.number().nonnegative().optional().default(0),
    unshared_priced_toman: z.number().nonnegative().optional().default(0),
    expense_ids: z.array(z.number().int()).optional().default([]),
    can_share: z.boolean().optional().default(false),
    share_preview: sharePreviewDtoSchema.optional().default({
      member_count: 0,
      min_share_toman: 0,
      max_share_toman: 0,
    }),
  }),
});

export type PremiumPaymentsResponseDto = z.infer<
  typeof premiumPaymentsResponseDtoSchema
>;

const walletTransactionDtoSchema = z.object({
  id: z.number().int(),
  type: z.string(),
  status: z.string(),
  description: z.string().optional().default(''),
  token_amount: z.number().int().optional().default(0),
  token_delta: z.number().int().optional().default(0),
  balance_after: z.number().int().optional().default(0),
  currency: z.string().optional().default('TOMAN'),
  group_id: z.number().int().nullable().optional().default(null),
  group_title: z.string().nullable().optional().default(null),
  created_at: z.string().optional().default(''),
});

export const premiumPurchaseResponseDtoSchema = z.object({
  plan: groupPlanDtoSchema,
  payment: premiumPaymentDtoSchema.optional(),
  wallet_transaction: walletTransactionDtoSchema,
});

export type PremiumPurchaseResponseDto = z.infer<
  typeof premiumPurchaseResponseDtoSchema
>;

export { unwrapEnvelope };

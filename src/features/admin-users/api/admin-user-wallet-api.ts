import { z } from 'zod';
import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';
import { paginationSchema } from '@/lib/api/pagination';

const summarySchema = z.object({
  wallet: z.number(),
  purchased_tokens: z.number(),
  spent_tokens: z.number(),
  token_price_toman: z.number().nullish(),
  estimated_value_toman: z.number().nullish(),
});
const transactionSchema = z.object({
  id: z.number(),
  type: z.enum(['PURCHASE', 'SPEND', 'REWARD', 'ADJUSTMENT']),
  status: z.enum(['SUCCEEDED', 'FAILED']),
  description: z.string().nullish(),
  token_amount: z.number(),
  token_delta: z.number(),
  amount_toman: z.number().nullish(),
  tracking_code: z.string().nullish(),
  group_title: z.string().nullish(),
  created_at: z.string(),
  adjustment_reason: z.string().nullish(),
  adjusted_by_name: z.string().nullish(),
});
const pageSchema = z.object({
  items: z.array(transactionSchema),
  pagination: paginationSchema,
});

export type WalletTransaction = z.infer<typeof transactionSchema>;
export type TransactionType = WalletTransaction['type'] | 'ALL';

export const ADJUSTMENT_REASONS = {
  ERROR_CORRECTION: 'اصلاح خطا',
  GIFT: 'هدیه',
  REFUND: 'بازگشت وجه',
  OTHER: 'سایر',
  UNREGISTERED_PAYMENT: 'پرداخت ثبت‌نشده',
} as const;

export interface AdjustmentBody {
  direction: 'INCREASE' | 'DECREASE';
  token_amount: number;
  reason: keyof typeof ADJUSTMENT_REASONS;
  note?: string;
}

const path = (id: number) => `/admin/users/${id}/wallet`;

export async function getWalletSummary(id: number, signal: AbortSignal) {
  const { data } = await apiClient.get<unknown>(path(id), { signal });
  return unwrapEnvelope(data, summarySchema);
}

export async function getWalletTransactions(
  id: number,
  type: TransactionType,
  page: number,
  signal: AbortSignal,
) {
  const { data } = await apiClient.get<unknown>(`${path(id)}/transactions`, {
    signal,
    params: { page, limit: 20, type: type === 'ALL' ? undefined : type },
  });
  return unwrapEnvelope(data, pageSchema);
}

export async function adjustWallet(
  id: number,
  body: AdjustmentBody,
  idempotencyKey: string,
) {
  const { data } = await apiClient.post<unknown>(
    `${path(id)}/adjustments`,
    body,
    { headers: { 'Idempotency-Key': idempotencyKey } },
  );
  return unwrapEnvelope(data, transactionSchema);
}

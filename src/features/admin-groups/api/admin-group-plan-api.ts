import { z } from 'zod';
import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';
import { groupApiPath } from '@/lib/api/group-path';

const count = z.number().nonnegative();

const groupPlanSchema = z.object({
  status: z.enum(['ACTIVE', 'SETTLING', 'CLOSED']).optional(),
  plan: z.enum(['FREE', 'PREMIUM']).optional(),
  active_members: count.optional(),
  member_limit: count,
  storage_base_bytes: count.optional(),
  storage_purchased_bytes: count.optional(),
  storage_used_bytes: count,
  storage_limit_bytes: count,
  settlement_receipt_used_bytes: count.optional(),
  settlement_receipt_limit_bytes: count.optional(),
  hamyar_uses_remaining: count.optional(),
  hamyar_uses_total: count.optional(),
  premium_started_at: z.iso.datetime({ offset: true }).nullish(),
  premium_until: z.iso.datetime({ offset: true }).nullish(),
  premium_total_days: count.optional(),
  premium_remaining_days: count,
  settlement_deadline_at: z.iso.datetime({ offset: true }).nullish(),
  can_use_hamyar: z.boolean().optional(),
  can_manage: z.boolean().optional(),
});

export async function getAdminGroupPlan(groupId: string, signal: AbortSignal) {
  const response = await apiClient.get<unknown>(
    `${groupApiPath(groupId, true)}/plan`,
    { signal },
  );
  return unwrapEnvelope(response.data, groupPlanSchema);
}

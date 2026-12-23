import { z } from 'zod';
import { paginationSchema } from '@/lib/api/pagination';

export const apiGroupStatusSchema = z.enum(['ACTIVE', 'SETTLING', 'CLOSED']);
export const apiSplitTypeSchema = z.enum([
  'EQUAL',
  'EXACT',
  'PERCENTAGE',
  'WEIGHTED',
]);
export const apiSettlementStatusSchema = z.enum([
  'PENDING',
  'SUCCESS',
  'REJECT',
  'CANCELED',
]);

export const apiAttachmentSchema = z.object({
  id: z.number(),
  original_filename: z.string().nullable(),
  mime_type: z.string().nullable(),
  file_size_bytes: z.number().nullable(),
  access_url: z.string().nullable(),
});

export const apiParticipantSchema = z.object({
  member_id: z.number(),
  user_id: z.number(),
  name: z.string(),
  avatar_attachment_id: z.number().nullable(),
  avatar_url: z.string().nullable(),
  card_number: z.string().nullable().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  joined_at: z.string(),
  left_at: z.string().nullable(),
  is_former_member: z.boolean().optional(),
});

export const apiActiveRecipientSchema = z.object({
  member_id: z.number(),
  user_id: z.number(),
  name: z.string(),
  role: z.enum(['OWNER', 'MEMBER']),
  joined_at: z.string(),
  avatar_attachment_id: z.number().nullable(),
  avatar_url: z.string().nullable(),
});

export const apiExpenseShareSchema = z.object({
  member_id: z.number(),
  value: z.number(),
  share_amount_toman: z.number(),
  member: apiParticipantSchema.optional(),
});

export const apiExpenseSchema = z.object({
  id: z.number(),
  group_id: z.number(),
  created_by_member_id: z.number(),
  paid_by_member_id: z.number(),
  paid_by_member: apiParticipantSchema.optional(),
  title: z.string(),
  description: z.string().nullable(),
  total_amount_toman: z.number(),
  expense_type: z.enum(['NORMAL', 'PREMIUM']),
  split_type: apiSplitTypeSchema,
  occurred_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
  is_frozen: z.boolean(),
  can_edit: z.boolean(),
  can_delete: z.boolean(),
  shares: z.array(apiExpenseShareSchema),
  my_share_amount_toman: z.number(),
  attachment_ids: z.array(z.number()),
  attachments: z.array(apiAttachmentSchema),
});

export const apiExpenseParticipantsResponseSchema = z.object({
  items: z.array(apiParticipantSchema),
  pagination: paginationSchema,
});

export const apiExpensesResponseSchema = z.object({
  items: z.array(apiExpenseSchema),
  pagination: paginationSchema,
});

export const apiActiveRecipientsResponseSchema = z.array(
  apiActiveRecipientSchema,
);

export const apiSettlementMemberSchema = z.object({
  member_id: z.number(),
  user_id: z.number(),
  name: z.string(),
  avatar_url: z.string().nullable(),
  is_former_member: z.boolean().optional(),
});

export const apiSettlementWarningSchema = z.object({
  code: z.string(),
  message: z.string(),
});

export const apiSettlementDirectionCountsSchema = z.object({
  pending: z.number(),
  confirmed: z.number(),
  rejected: z.number(),
  canceled: z.number(),
});

export const apiSettlementSchema = z.object({
  id: z.number(),
  group_id: z.number(),
  from_member_id: z.number(),
  to_member_id: z.number(),
  from_member: apiSettlementMemberSchema,
  to_member: apiSettlementMemberSchema,
  amount_toman: z.number(),
  status: apiSettlementStatusSchema,
  note: z.string().nullable(),
  paid_at: z.string(),
  confirmed_at: z.string().nullable(),
  rejected_at: z.string().nullable(),
  canceled_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
  is_frozen: z.boolean(),
  is_external: z.boolean(),
  can_confirm: z.boolean(),
  can_reject: z.boolean(),
  can_delete: z.boolean(),
  attachment_ids: z.array(z.number()),
  attachments: z.array(apiAttachmentSchema),
  warnings: z.array(apiSettlementWarningSchema).optional(),
});

export const apiSettlementListResponseSchema = z.object({
  items: z.array(apiSettlementSchema),
  pagination: paginationSchema,
  group_counts: apiSettlementDirectionCountsSchema.optional(),
  counts: z
    .object({
      incoming: apiSettlementDirectionCountsSchema,
      outgoing: apiSettlementDirectionCountsSchema,
    })
    .optional(),
});

export const apiGraphNodeSchema = z.object({
  member_id: z.number(),
  user_id: z.number(),
  name: z.string(),
  avatar_url: z.string().nullable(),
  is_former_member: z.boolean(),
  net_amount_toman: z.number().optional(),
});

export const apiGraphSummarySchema = z.object({
  count: z.number(),
  total_amount_toman: z.number(),
});

export const apiRawExpenseEdgeSchema = z.object({
  from_member_id: z.number(),
  to_member_id: z.number(),
  amount_toman: z.number(),
  share_id: z.number(),
  expense_id: z.number(),
  expense_title: z.string(),
  occurred_at: z.string().nullable(),
  type: z.literal('EXPENSE_SHARE').optional(),
});

export const apiRawSettlementEdgeSchema = z.object({
  from_member_id: z.number(),
  to_member_id: z.number(),
  amount_toman: z.number(),
  settlement_id: z.number(),
  type: z.literal('CONFIRMED_SETTLEMENT'),
  paid_at: z.string(),
  confirmed_at: z.string(),
});

export const apiSettlementGraphEdgeSchema = z.object({
  from_member_id: z.number(),
  to_member_id: z.number(),
  amount_toman: z.number(),
});

export const apiRawExpenseGraphSchema = z.object({
  group_id: z.number(),
  group_status: apiGroupStatusSchema,
  viewer_member_id: z.number(),
  currency: z.string(),
  nodes: z.array(apiGraphNodeSchema),
  edges: z.array(apiRawExpenseEdgeSchema),
  settlement_edges: z.array(apiRawSettlementEdgeSchema).optional(),
  summary: z
    .object({
      expense_shares: apiGraphSummarySchema,
      confirmed_settlements: apiGraphSummarySchema,
    })
    .optional(),
});

export const apiMinimumSettlementGraphSchema = z.object({
  group_id: z.number(),
  group_status: apiGroupStatusSchema,
  viewer_member_id: z.number(),
  currency: z.string(),
  balance_revision: z.string(),
  can_register_payments: z.boolean(),
  is_optimal: z.boolean().optional(),
  is_final: z.boolean().optional(),
  nodes: z.array(apiGraphNodeSchema),
  edges: z.array(apiSettlementGraphEdgeSchema),
  summary: apiGraphSummarySchema.optional(),
});

export const apiSettlementPlanItemSchema = z.object({
  from_member_id: z.number(),
  to_member_id: z.number(),
  amount_toman: z.number(),
  counterparty: apiSettlementMemberSchema,
});

export const apiMySettlementPlanSchema = z.object({
  group_id: z.number(),
  group_status: apiGroupStatusSchema,
  viewer_member_id: z.number(),
  currency: z.string(),
  balance_revision: z.string(),
  can_register_payments: z.boolean(),
  is_optimal: z.boolean().optional(),
  is_final: z.boolean().optional(),
  outgoing: z.array(apiSettlementPlanItemSchema),
  incoming: z.array(apiSettlementPlanItemSchema),
  net_amount_toman: z.number(),
  total_to_pay_toman: z.number(),
  total_to_receive_toman: z.number(),
});

export const apiFinancialOverviewSchema = z.object({
  group_id: z.number(),
  group_status: apiGroupStatusSchema,
  viewer_member_id: z.number(),
  currency: z.string(),
  group_expenses_toman: z.number(),
  my_expense_share_toman: z.number(),
  my_expense_paid_toman: z.number(),
  my_confirmed_sent_toman: z.number(),
  my_confirmed_received_toman: z.number(),
  my_net_paid_toman: z.number(),
  net_amount_toman: z.number(),
  group_receipt_counts: apiSettlementDirectionCountsSchema.optional(),
  receipt_counts: z.object({
    incoming: apiSettlementDirectionCountsSchema,
    outgoing: apiSettlementDirectionCountsSchema,
  }),
  can_create_expenses: z.boolean(),
  can_register_payments: z.boolean(),
  settlement_deadline_at: z.string().nullable(),
});

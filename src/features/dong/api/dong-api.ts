import {
  uploadAttachment,
  type UploadAttachmentInput,
  type UploadedAttachment,
} from '@/lib/api/attachments';
import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';
import { toDongError } from './dong-error';
import {
  apiActiveRecipientsResponseSchema,
  apiExpenseParticipantsResponseSchema,
  apiExpenseSchema,
  apiExpensesResponseSchema,
  apiFinancialOverviewSchema,
  apiMinimumSettlementGraphSchema,
  apiMySettlementPlanSchema,
  apiRawExpenseGraphSchema,
  apiSettlementListResponseSchema,
  apiSettlementSchema,
} from './schemas';
import { z } from 'zod';

const adminViewerMember = { viewer_member_id: z.number().nullish().transform(() => 0) };

// --- Backend DTO Types (from Doratou API Docs) ---

export type ApiGroupStatus = 'ACTIVE' | 'SETTLING' | 'CLOSED';
export type ApiSplitType = 'EQUAL' | 'EXACT' | 'PERCENTAGE' | 'WEIGHTED';
export type ApiExpenseScope =
  'all' | 'created_by_me' | 'participated_by_me' | 'owed_by_me';
export type ApiSettlementStatus = 'PENDING' | 'SUCCESS' | 'REJECT' | 'CANCELED';
export type ApiSettlementDirection = 'all' | 'incoming' | 'outgoing';

/** Both EXPENSE_RECEIPT and SETTLEMENT_RECEIPT enforce a 5 MiB limit (413 FILE_TOO_LARGE). */
export const MAX_RECEIPT_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_EXPENSE_TITLE_LENGTH = 200;
export const MAX_SETTLEMENT_NOTE_LENGTH = 2000;
export const MAX_EXPENSE_ATTACHMENTS = 5;

async function dongRequest<T>(send: () => Promise<T>): Promise<T> {
  try {
    return await send();
  } catch (error) {
    throw toDongError(error);
  }
}

export function uploadDongAttachment(
  input: UploadAttachmentInput,
  signal?: AbortSignal,
): Promise<UploadedAttachment> {
  return dongRequest(() => uploadAttachment(input, signal));
}

export interface ApiPagination {
  page: number;
  limit: number;
  total: number;
}

export interface ApiAttachment {
  id: number;
  original_filename: string | null;
  mime_type: string | null;
  file_size_bytes: number | null;
  access_url: string | null;
}

export interface ApiParticipant {
  member_id: number;
  user_id: number;
  name: string;
  avatar_attachment_id: number | null;
  avatar_url: string | null;
  card_number?: string | null;
  status: 'ACTIVE' | 'INACTIVE';
  joined_at: string;
  left_at: string | null;
  is_former_member?: boolean;
}

export interface ApiActiveRecipient {
  member_id: number;
  user_id: number;
  name: string;
  role: 'OWNER' | 'MEMBER';
  joined_at: string;
  avatar_attachment_id: number | null;
  avatar_url: string | null;
}

export interface ApiExpenseShare {
  member_id: number;
  value: number;
  share_amount_toman: number;
  member?: ApiParticipant;
}

export interface ApiExpense {
  id: number;
  group_id: number;
  created_by_member_id: number;
  paid_by_member_id: number;
  paid_by_member?: ApiParticipant;
  title: string;
  description: string | null;
  total_amount_toman: number;
  expense_type: 'NORMAL' | 'PREMIUM';
  split_type: ApiSplitType;
  occurred_at: string | null;
  created_at: string;
  updated_at: string;
  is_frozen: boolean;
  can_edit: boolean;
  can_delete: boolean;
  shares: ApiExpenseShare[];
  my_share_amount_toman: number;
  attachment_ids: number[];
  attachments: ApiAttachment[];
}

export interface CreateExpensePayload {
  title: string;
  description?: string | null;
  total_amount_toman: number;
  split_type: ApiSplitType;
  occurred_at?: string | null;
  shares: { member_id: number; value?: number | null }[];
  attachment_ids?: number[] | null;
}

export type UpdateExpensePayload = CreateExpensePayload;

export interface ApiSettlementMember {
  member_id: number;
  user_id: number;
  name: string;
  avatar_url: string | null;
  is_former_member?: boolean;
}

export interface ApiSettlementWarning {
  code: string;
  message: string;
}

export interface ApiSettlementDirectionCounts {
  pending: number;
  confirmed: number;
  rejected: number;
  canceled: number;
}

export interface ApiSettlement {
  id: number;
  group_id: number;
  from_member_id: number;
  to_member_id: number;
  from_member: ApiSettlementMember;
  to_member: ApiSettlementMember;
  amount_toman: number;
  status: ApiSettlementStatus;
  note: string | null;
  paid_at: string;
  confirmed_at: string | null;
  rejected_at: string | null;
  canceled_at: string | null;
  created_at: string;
  updated_at: string;
  is_frozen: boolean;
  is_external: boolean;
  can_confirm: boolean;
  can_reject: boolean;
  can_delete: boolean;
  attachment_ids: number[];
  attachments: ApiAttachment[];
  warnings?: ApiSettlementWarning[];
}

export interface ApiSettlementListResponse {
  items: ApiSettlement[];
  pagination: ApiPagination;
  group_counts?: ApiSettlementDirectionCounts;
  counts?: {
    incoming: ApiSettlementDirectionCounts;
    outgoing: ApiSettlementDirectionCounts;
  };
}

export interface CreateSettlementPayload {
  to_member_id: number;
  amount_toman: number;
  note?: string | null;
  paid_at?: string | null;
  attachment_ids?: number[] | null;
}

export interface ApiGraphNode {
  member_id: number;
  user_id: number;
  name: string;
  avatar_url: string | null;
  is_former_member: boolean;
  net_amount_toman?: number;
}

export interface ApiGraphSummary {
  count: number;
  total_amount_toman: number;
}

export interface ApiRawExpenseEdge {
  from_member_id: number;
  to_member_id: number;
  amount_toman: number;
  share_id: number;
  expense_id: number;
  expense_title: string;
  occurred_at: string | null;
  type?: 'EXPENSE_SHARE';
}

export interface ApiRawSettlementEdge {
  from_member_id: number;
  to_member_id: number;
  amount_toman: number;
  settlement_id: number;
  type: 'CONFIRMED_SETTLEMENT';
  paid_at: string;
  confirmed_at: string;
}

export interface ApiSettlementGraphEdge {
  from_member_id: number;
  to_member_id: number;
  amount_toman: number;
}

export interface ApiRawExpenseGraph {
  group_id: number;
  group_status: ApiGroupStatus;
  viewer_member_id: number;
  currency: string;
  nodes: ApiGraphNode[];
  edges: ApiRawExpenseEdge[];
  settlement_edges?: ApiRawSettlementEdge[];
  summary?: {
    expense_shares: ApiGraphSummary;
    confirmed_settlements: ApiGraphSummary;
  };
}

export interface ApiMinimumSettlementGraph {
  group_id: number;
  group_status: ApiGroupStatus;
  viewer_member_id: number;
  currency: string;
  balance_revision: string;
  can_register_payments: boolean;
  is_optimal?: boolean;
  is_final?: boolean;
  nodes: ApiGraphNode[];
  edges: ApiSettlementGraphEdge[];
  summary?: ApiGraphSummary;
}

export interface ApiSettlementPlanItem {
  from_member_id: number;
  to_member_id: number;
  amount_toman: number;
  counterparty: ApiSettlementMember;
}

export interface ApiMySettlementPlan {
  group_id: number;
  group_status: ApiGroupStatus;
  viewer_member_id: number;
  currency: string;
  balance_revision: string;
  can_register_payments: boolean;
  is_optimal?: boolean;
  is_final?: boolean;
  outgoing: ApiSettlementPlanItem[];
  incoming: ApiSettlementPlanItem[];
  net_amount_toman: number;
  total_to_pay_toman: number;
  total_to_receive_toman: number;
}

export interface ApiFinancialOverview {
  group_id: number;
  group_status: ApiGroupStatus;
  viewer_member_id: number;
  currency: string;
  group_expenses_toman: number;
  my_expense_share_toman: number;
  my_expense_paid_toman: number;
  my_confirmed_sent_toman: number;
  my_confirmed_received_toman: number;
  my_net_paid_toman: number;
  net_amount_toman: number;
  group_receipt_counts?: ApiSettlementDirectionCounts;
  receipt_counts: {
    incoming: ApiSettlementDirectionCounts;
    outgoing: ApiSettlementDirectionCounts;
  };
  can_create_expenses: boolean;
  can_register_payments: boolean;
  settlement_deadline_at: string | null;
}

// --- API Functions ---

function groupBase(groupId: string, admin = false) {
  return `${admin ? '/admin' : ''}/groups/${encodeURIComponent(groupId)}`;
}

function safeId(id: number, label: string): string {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error(`Invalid ${label}`);
  }
  return encodeURIComponent(String(id));
}

export function getExpenseParticipants(
  groupId: string,
  page = 1,
  limit = 100,
  signal?: AbortSignal,
): Promise<{ items: ApiParticipant[]; pagination: ApiPagination }> {
  return dongRequest(async () => {
    const res = await apiClient.get<unknown>(
      `${groupBase(groupId)}/expenses/participants`,
      { params: { page, limit }, signal },
    );
    return unwrapEnvelope(res.data, apiExpenseParticipantsResponseSchema);
  });
}

export function getExpenses(
  groupId: string,
  params: { page?: number; limit?: number; scope?: ApiExpenseScope } = {},
  signal?: AbortSignal,
  admin = false,
): Promise<{ items: ApiExpense[]; pagination: ApiPagination }> {
  return dongRequest(async () => {
    const res = await apiClient.get<unknown>(`${groupBase(groupId, admin)}/expenses`, {
      params,
      signal,
    });
    return unwrapEnvelope(res.data, apiExpensesResponseSchema);
  });
}

export function getExpense(
  groupId: string,
  expenseId: number,
  signal?: AbortSignal,
  admin = false,
): Promise<ApiExpense> {
  return dongRequest(async () => {
    const res = await apiClient.get<unknown>(
      `${groupBase(groupId, admin)}/expenses/${safeId(expenseId, 'expenseId')}`,
      { signal },
    );
    return unwrapEnvelope(res.data, apiExpenseSchema);
  });
}

export function createExpense(
  groupId: string,
  payload: CreateExpensePayload,
): Promise<ApiExpense> {
  return dongRequest(async () => {
    const res = await apiClient.post<unknown>(
      `${groupBase(groupId)}/expenses`,
      payload,
    );
    return unwrapEnvelope(res.data, apiExpenseSchema);
  });
}

export function updateExpense(
  groupId: string,
  expenseId: number,
  payload: UpdateExpensePayload,
): Promise<ApiExpense> {
  return dongRequest(async () => {
    const res = await apiClient.put<unknown>(
      `${groupBase(groupId)}/expenses/${safeId(expenseId, 'expenseId')}`,
      payload,
    );
    return unwrapEnvelope(res.data, apiExpenseSchema);
  });
}

export function deleteExpense(
  groupId: string,
  expenseId: number,
): Promise<void> {
  return dongRequest(async () => {
    await apiClient.delete(
      `${groupBase(groupId)}/expenses/${safeId(expenseId, 'expenseId')}`,
    );
  });
}

export function getActiveRecipients(
  groupId: string,
  signal?: AbortSignal,
): Promise<ApiActiveRecipient[]> {
  return dongRequest(async () => {
    const res = await apiClient.get<unknown>(`${groupBase(groupId)}/members`, {
      signal,
    });
    return unwrapEnvelope(res.data, apiActiveRecipientsResponseSchema);
  });
}

export function getSettlements(
  groupId: string,
  params: {
    page?: number;
    limit?: number;
    direction?: ApiSettlementDirection;
    status?: ApiSettlementStatus;
  } = {},
  signal?: AbortSignal,
  admin = false,
): Promise<ApiSettlementListResponse> {
  return dongRequest(async () => {
    const res = await apiClient.get<unknown>(
      `${groupBase(groupId, admin)}/settlements`,
      { params, signal },
    );
    return unwrapEnvelope(res.data, apiSettlementListResponseSchema);
  });
}

export function getSettlement(
  groupId: string,
  settlementId: number,
  signal?: AbortSignal,
  admin = false,
): Promise<ApiSettlement> {
  return dongRequest(async () => {
    const res = await apiClient.get<unknown>(
      `${groupBase(groupId, admin)}/settlements/${safeId(settlementId, 'settlementId')}`,
      { signal },
    );
    return unwrapEnvelope(res.data, apiSettlementSchema);
  });
}

export function createSettlement(
  groupId: string,
  payload: CreateSettlementPayload,
): Promise<ApiSettlement> {
  return dongRequest(async () => {
    const res = await apiClient.post<unknown>(
      `${groupBase(groupId)}/settlements`,
      payload,
    );
    return unwrapEnvelope(res.data, apiSettlementSchema);
  });
}

export function confirmSettlement(
  groupId: string,
  settlementId: number,
): Promise<ApiSettlement> {
  return dongRequest(async () => {
    const res = await apiClient.patch<unknown>(
      `${groupBase(groupId)}/settlements/${safeId(settlementId, 'settlementId')}/confirm`,
    );
    return unwrapEnvelope(res.data, apiSettlementSchema);
  });
}

export function rejectSettlement(
  groupId: string,
  settlementId: number,
): Promise<ApiSettlement> {
  return dongRequest(async () => {
    const res = await apiClient.patch<unknown>(
      `${groupBase(groupId)}/settlements/${safeId(settlementId, 'settlementId')}/reject`,
    );
    return unwrapEnvelope(res.data, apiSettlementSchema);
  });
}

export function deleteSettlement(
  groupId: string,
  settlementId: number,
): Promise<void> {
  return dongRequest(async () => {
    await apiClient.delete(
      `${groupBase(groupId)}/settlements/${safeId(settlementId, 'settlementId')}`,
    );
  });
}

export function getRawExpenseGraph(
  groupId: string,
  signal?: AbortSignal,
  admin = false,
): Promise<ApiRawExpenseGraph> {
  return dongRequest(async () => {
    const res = await apiClient.get<unknown>(
      `${groupBase(groupId, admin)}/reports/expenses/graph`,
      { signal },
    );
    return unwrapEnvelope(res.data, admin ? apiRawExpenseGraphSchema.extend(adminViewerMember) : apiRawExpenseGraphSchema);
  });
}

export function getMinimumSettlementGraph(
  groupId: string,
  signal?: AbortSignal,
  admin = false,
): Promise<ApiMinimumSettlementGraph> {
  return dongRequest(async () => {
    const res = await apiClient.get<unknown>(
      `${groupBase(groupId, admin)}/reports/settlements/graph`,
      { signal },
    );
    return unwrapEnvelope(res.data, admin ? apiMinimumSettlementGraphSchema.extend(adminViewerMember) : apiMinimumSettlementGraphSchema);
  });
}

export function getMySettlementPlan(
  groupId: string,
  signal?: AbortSignal,
): Promise<ApiMySettlementPlan> {
  return dongRequest(async () => {
    const res = await apiClient.get<unknown>(
      `${groupBase(groupId)}/reports/settlements/me`,
      { signal },
    );
    return unwrapEnvelope(res.data, apiMySettlementPlanSchema);
  });
}

export function getFinancialOverview(
  groupId: string,
  signal?: AbortSignal,
  admin = false,
): Promise<ApiFinancialOverview> {
  return dongRequest(async () => {
    const res = await apiClient.get<unknown>(
      `${groupBase(groupId, admin)}/reports/overview`,
      { signal },
    );
    return unwrapEnvelope(res.data, admin ? apiFinancialOverviewSchema.extend(adminViewerMember) : apiFinancialOverviewSchema);
  });
}

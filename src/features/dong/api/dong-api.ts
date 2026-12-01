import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';

// --- Backend DTO Types (from Doratou API Docs) ---

export type ApiSplitType = 'EQUAL' | 'EXACT' | 'PERCENTAGE' | 'WEIGHTED';
export type ApiExpenseScope = 'all' | 'created_by_me' | 'owed_by_me';
export type ApiSettlementStatus = 'PENDING' | 'SUCCESS' | 'REJECT' | 'CANCELED';
export type ApiSettlementDirection = 'all' | 'incoming' | 'outgoing';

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
}

export interface ApiExpenseShare {
  member_id: number;
  value: number;
  share_amount_toman: number;
}

export interface ApiExpense {
  id: number;
  group_id: number;
  created_by_member_id: number;
  paid_by_member_id: number;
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

export interface ApiSettlementMember {
  member_id: number;
  user_id: number;
  name: string;
  avatar_url: string | null;
  is_former_member?: boolean;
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

export interface ApiRawExpenseEdge {
  from_member_id: number;
  to_member_id: number;
  amount_toman: number;
  share_id: number;
  expense_id: number;
  expense_title: string;
  occurred_at: string | null;
}

export interface ApiSettlementGraphEdge {
  from_member_id: number;
  to_member_id: number;
  amount_toman: number;
}

export interface ApiRawExpenseGraph {
  group_id: number;
  group_status: 'ACTIVE' | 'SETTLING' | 'CLOSED';
  viewer_member_id: number;
  currency: string;
  nodes: ApiGraphNode[];
  edges: ApiRawExpenseEdge[];
}

export interface ApiMinimumSettlementGraph {
  group_id: number;
  group_status: 'ACTIVE' | 'SETTLING' | 'CLOSED';
  viewer_member_id: number;
  currency: string;
  balance_revision: string;
  can_register_payments: boolean;
  nodes: ApiGraphNode[];
  edges: ApiSettlementGraphEdge[];
}

export interface ApiSettlementPlanItem {
  from_member_id: number;
  to_member_id: number;
  amount_toman: number;
  counterparty: ApiSettlementMember;
}

export interface ApiMySettlementPlan {
  group_id: number;
  group_status: 'ACTIVE' | 'SETTLING' | 'CLOSED';
  viewer_member_id: number;
  currency: string;
  balance_revision: string;
  can_register_payments: boolean;
  outgoing: ApiSettlementPlanItem[];
  incoming: ApiSettlementPlanItem[];
  net_amount_toman: number;
  total_to_pay_toman: number;
  total_to_receive_toman: number;
}

// --- API Functions ---

function groupBase(groupId: string) {
  return `/groups/${encodeURIComponent(groupId)}`;
}

export async function getExpenseParticipants(
  groupId: string,
  page = 1,
  limit = 100,
  signal?: AbortSignal,
): Promise<{ items: ApiParticipant[]; pagination: ApiPagination }> {
  const res = await apiClient.get<unknown>(
    `${groupBase(groupId)}/expenses/participants`,
    { params: { page, limit }, signal },
  );
  return unwrapEnvelope(res.data) as {
    items: ApiParticipant[];
    pagination: ApiPagination;
  };
}

export async function getExpenses(
  groupId: string,
  params: { page?: number; limit?: number; scope?: ApiExpenseScope } = {},
  signal?: AbortSignal,
): Promise<{ items: ApiExpense[]; pagination: ApiPagination }> {
  const res = await apiClient.get<unknown>(`${groupBase(groupId)}/expenses`, {
    params,
    signal,
  });
  return unwrapEnvelope(res.data) as {
    items: ApiExpense[];
    pagination: ApiPagination;
  };
}

export async function getExpense(
  groupId: string,
  expenseId: number,
  signal?: AbortSignal,
): Promise<ApiExpense> {
  const res = await apiClient.get<unknown>(
    `${groupBase(groupId)}/expenses/${expenseId}`,
    { signal },
  );
  return unwrapEnvelope(res.data) as ApiExpense;
}

export async function createExpense(
  groupId: string,
  payload: CreateExpensePayload,
): Promise<ApiExpense> {
  const res = await apiClient.post<unknown>(
    `${groupBase(groupId)}/expenses`,
    payload,
  );
  return unwrapEnvelope(res.data) as ApiExpense;
}

export async function deleteExpense(
  groupId: string,
  expenseId: number,
): Promise<void> {
  await apiClient.delete(`${groupBase(groupId)}/expenses/${expenseId}`);
}

export async function getSettlements(
  groupId: string,
  params: {
    page?: number;
    limit?: number;
    direction?: ApiSettlementDirection;
    status?: ApiSettlementStatus;
  } = {},
  signal?: AbortSignal,
): Promise<{ items: ApiSettlement[]; pagination: ApiPagination }> {
  const res = await apiClient.get<unknown>(
    `${groupBase(groupId)}/settlements`,
    { params, signal },
  );
  return unwrapEnvelope(res.data) as {
    items: ApiSettlement[];
    pagination: ApiPagination;
  };
}

export async function createSettlement(
  groupId: string,
  payload: CreateSettlementPayload,
): Promise<ApiSettlement> {
  const res = await apiClient.post<unknown>(
    `${groupBase(groupId)}/settlements`,
    payload,
  );
  return unwrapEnvelope(res.data) as ApiSettlement;
}

export async function confirmSettlement(
  groupId: string,
  settlementId: number,
): Promise<ApiSettlement> {
  const res = await apiClient.patch<unknown>(
    `${groupBase(groupId)}/settlements/${settlementId}/confirm`,
  );
  return unwrapEnvelope(res.data) as ApiSettlement;
}

export async function rejectSettlement(
  groupId: string,
  settlementId: number,
): Promise<ApiSettlement> {
  const res = await apiClient.patch<unknown>(
    `${groupBase(groupId)}/settlements/${settlementId}/reject`,
  );
  return unwrapEnvelope(res.data) as ApiSettlement;
}

export async function deleteSettlement(
  groupId: string,
  settlementId: number,
): Promise<void> {
  await apiClient.delete(`${groupBase(groupId)}/settlements/${settlementId}`);
}

export async function getRawExpenseGraph(
  groupId: string,
  signal?: AbortSignal,
): Promise<ApiRawExpenseGraph> {
  const res = await apiClient.get<unknown>(
    `${groupBase(groupId)}/reports/expenses/graph`,
    { signal },
  );
  return unwrapEnvelope(res.data) as ApiRawExpenseGraph;
}

export async function getMinimumSettlementGraph(
  groupId: string,
  signal?: AbortSignal,
): Promise<ApiMinimumSettlementGraph> {
  const res = await apiClient.get<unknown>(
    `${groupBase(groupId)}/reports/settlements/graph`,
    { signal },
  );
  return unwrapEnvelope(res.data) as ApiMinimumSettlementGraph;
}

export async function getMySettlementPlan(
  groupId: string,
  signal?: AbortSignal,
): Promise<ApiMySettlementPlan> {
  const res = await apiClient.get<unknown>(
    `${groupBase(groupId)}/reports/settlements/me`,
    { signal },
  );
  return unwrapEnvelope(res.data) as ApiMySettlementPlan;
}

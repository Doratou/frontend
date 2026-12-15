import type { z } from 'zod';
import { apiClient } from '@/lib/api/client';
import type {
  ChecklistItemScope,
  CreateTripSuggestionPayload,
  SubmitTripSuggestionResult,
  TripSuggestion,
  TripSuggestionsPage,
} from '../types';
import {
  createTripSuggestionResponseSchema,
  parseHamyarResponse,
  type tripSuggestionListItemSchema,
  tripSuggestionRecordSchema,
  tripSuggestionsListResponseSchema,
} from './contracts';
import {
  groupChecklistItemsPath,
  hamyarTripSuggestionDetailPath,
  hamyarTripSuggestionsPath,
} from './paths';

type TripSuggestionRecord = z.output<typeof tripSuggestionRecordSchema>;
type TripSuggestionListItem = z.output<typeof tripSuggestionListItemSchema>;

function normalizeDateOnly(value: string): string {
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value.trim());
  return match ? match[1]! : value;
}

function mapTripSuggestionRecord(item: TripSuggestionRecord): TripSuggestion {
  return {
    id: item.id,
    groupId: item.group_id,
    cityName: item.input?.city_name ?? 'مقصد نامشخص',
    latitude: item.latitude,
    longitude: item.longitude,
    startDate: normalizeDateOnly(item.start_date),
    endDate: normalizeDateOnly(item.end_date),
    peopleCount: item.people_count,
    tripType: item.input?.trip_type ?? undefined,
    accommodation: item.input?.accommodation ?? undefined,
    summary: item.summary,
    status: item.status,
    errorMessage: item.error_message ?? null,
    items: item.items.map((suggested) => ({
      name: suggested.name,
      priority: suggested.priority,
      reason: suggested.reason,
      scope: suggested.type ?? suggested.scope ?? 'GROUP',
    })),
    createdAt: item.created_at,
  };
}

function mapTripSuggestionListItem(
  item: TripSuggestionListItem,
  groupId: string,
): TripSuggestion {
  const numericGroupId = Number(groupId);
  return {
    id: item.id,
    groupId:
      item.group_id ?? (Number.isFinite(numericGroupId) ? numericGroupId : 0),
    cityName: item.city_name ?? item.input?.city_name ?? 'مقصد نامشخص',
    latitude: item.latitude ?? 0,
    longitude: item.longitude ?? 0,
    startDate: normalizeDateOnly(item.start_date),
    endDate: normalizeDateOnly(item.end_date),
    peopleCount: item.people_count,
    tripType: item.trip_type ?? item.input?.trip_type ?? undefined,
    accommodation: item.input?.accommodation ?? undefined,
    summary: item.summary ?? '',
    status: item.status,
    errorMessage: item.error_message ?? null,
    items: (item.items ?? []).map((suggested) => ({
      name: suggested.name,
      priority: suggested.priority,
      reason: suggested.reason,
      scope: suggested.type ?? suggested.scope ?? 'GROUP',
    })),
    createdAt: item.created_at,
  };
}

export async function getTripSuggestions(
  groupId: string,
  page = 1,
  limit = 6,
  signal?: AbortSignal,
): Promise<TripSuggestionsPage> {
  const response = await apiClient.get<unknown>(
    hamyarTripSuggestionsPath(groupId),
    {
      params: { page, limit },
      signal,
    },
  );
  const data = parseHamyarResponse(
    response.data,
    tripSuggestionsListResponseSchema,
  );

  return {
    items: data.items.map((item) => mapTripSuggestionListItem(item, groupId)),
    page: data.pagination.page,
    limit: data.pagination.limit,
    total: data.pagination.total,
  };
}

export async function getTripSuggestionById(
  groupId: string,
  suggestionId: number | string,
  signal?: AbortSignal,
): Promise<TripSuggestion> {
  const response = await apiClient.get<unknown>(
    hamyarTripSuggestionDetailPath(groupId, suggestionId),
    { signal },
  );
  const data = parseHamyarResponse(response.data, tripSuggestionRecordSchema);
  return mapTripSuggestionRecord(data);
}

function extractCreateSuggestionPayload(raw: unknown): unknown {
  let normalized = raw;
  if (typeof normalized === 'string') {
    try {
      normalized = JSON.parse(normalized) as unknown;
    } catch {
      return {};
    }
  }
  if (
    normalized &&
    typeof normalized === 'object' &&
    'data' in normalized &&
    normalized.data !== undefined &&
    normalized.data !== null
  ) {
    return normalized.data;
  }
  return normalized;
}

export async function createTripSuggestion(
  groupId: string,
  payload: CreateTripSuggestionPayload,
): Promise<SubmitTripSuggestionResult> {
  const response = await apiClient.post<unknown>(
    hamyarTripSuggestionsPath(groupId),
    payload,
  );
  const candidate = extractCreateSuggestionPayload(response.data);
  const parsed = createTripSuggestionResponseSchema.safeParse(candidate);
  if (parsed.success) {
    return {
      id: parsed.data.id,
      status: parsed.data.status,
      createdAt: parsed.data.created_at,
    };
  }
  if (import.meta.env.DEV) {
    console.warn(
      '[Hamyar API] Unexpected 202 createTripSuggestion payload, falling back to PENDING:',
      candidate,
      parsed.error.issues,
    );
  }
  return {
    id: 0,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  };
}

export interface AddChecklistItemInput {
  title: string;
  type?: ChecklistItemScope;
}

export async function addChecklistItems(
  groupId: string,
  items: AddChecklistItemInput[],
): Promise<void> {
  const path = groupChecklistItemsPath(groupId);
  await Promise.all(
    items.map((item) =>
      apiClient.post(path, {
        title: item.title.trim().slice(0, 200),
        type: item.type ?? 'GROUP',
      }),
    ),
  );
}

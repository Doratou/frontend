import { apiClient } from '@/lib/api/client';
import type {
  CreateTripSuggestionPayload,
  SuggestedItem,
  TripSuggestionsPage,
} from '../types';
import {
  createTripSuggestionResponseSchema,
  tripSuggestionsListResponseSchema,
  unwrapEnvelope,
} from './contracts';
import { groupChecklistItemsPath, hamyarTripSuggestionsPath } from './paths';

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
  const data = unwrapEnvelope(tripSuggestionsListResponseSchema, response.data);

  return {
    items: data.items.map((item) => ({
      id: item.id,
      groupId: item.group_id,
      cityName: item.input?.city_name ?? 'مقصد نامشخص',
      latitude: item.latitude,
      longitude: item.longitude,
      startDate: item.start_date,
      endDate: item.end_date,
      peopleCount: item.people_count,
      tripType: item.input?.trip_type,
      accommodation: item.input?.accommodation,
      summary: item.summary,
      items: item.items,
      createdAt: item.created_at,
    })),
    page: data.pagination.page,
    limit: data.pagination.limit,
    total: data.pagination.total,
  };
}

export async function createTripSuggestion(
  groupId: string,
  payload: CreateTripSuggestionPayload,
): Promise<{ summary: string; items: SuggestedItem[] }> {
  const response = await apiClient.post<unknown>(
    hamyarTripSuggestionsPath(groupId),
    payload,
  );
  return unwrapEnvelope(createTripSuggestionResponseSchema, response.data);
}

export async function addChecklistItems(
  groupId: string,
  titles: string[],
): Promise<void> {
  const path = groupChecklistItemsPath(groupId);
  await Promise.all(
    titles.map((title) =>
      apiClient.post(path, {
        title: title.trim().slice(0, 200),
        type: 'GROUP',
      }),
    ),
  );
}

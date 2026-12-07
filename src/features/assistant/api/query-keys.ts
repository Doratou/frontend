import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import type { WeatherQueryParams } from '../types';

export const assistantKeys = {
  all: ROOT_QUERY_KEYS.assistant,
  group: (groupId: string) => ROOT_QUERY_KEYS.assistantGroup(groupId),
  cities: (groupId: string) =>
    [...assistantKeys.group(groupId), 'cities'] as const,
  weatherIdle: (groupId: string) =>
    [...assistantKeys.group(groupId), 'weather', 'idle'] as const,
  weather: (groupId: string, params: WeatherQueryParams) =>
    [
      ...assistantKeys.group(groupId),
      'weather',
      params.lat,
      params.lng,
      params.startDate,
      params.endDate,
    ] as const,
  suggestionsPrefix: (groupId: string) =>
    ROOT_QUERY_KEYS.assistantSuggestions(groupId),
  suggestions: (groupId: string, page: number, limit: number) =>
    [...assistantKeys.suggestionsPrefix(groupId), page, limit] as const,
  suggestionDetail: (groupId: string, suggestionId: number | string) =>
    [
      ...ROOT_QUERY_KEYS.assistantSuggestion(groupId),
      String(suggestionId),
    ] as const,
};

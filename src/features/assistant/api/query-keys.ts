import type { WeatherQueryParams } from '../types';

export const assistantKeys = {
  all: ['assistant'] as const,
  group: (groupId: string) => [...assistantKeys.all, groupId] as const,
  cities: (groupId: string) =>
    [...assistantKeys.group(groupId), 'cities'] as const,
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
    [...assistantKeys.group(groupId), 'suggestions'] as const,
  suggestions: (groupId: string, page: number, limit: number) =>
    [...assistantKeys.group(groupId), 'suggestions', page, limit] as const,
  suggestionDetail: (groupId: string, suggestionId: number | string) =>
    [
      ...assistantKeys.group(groupId),
      'suggestion',
      String(suggestionId),
    ] as const,
};

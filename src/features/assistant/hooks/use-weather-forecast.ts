import { skipToken, useQuery } from '@tanstack/react-query';
import { getWeatherForecast } from '../api/get-weather';
import { assistantKeys } from '../api/query-keys';
import type { WeatherQueryParams } from '../types';

export function useWeatherForecast(
  groupId: string,
  params: WeatherQueryParams | null,
) {
  return useQuery({
    queryKey: params
      ? assistantKeys.weather(groupId, params)
      : ([...assistantKeys.group(groupId), 'weather'] as const),
    queryFn:
      groupId && params
        ? ({ signal }) => getWeatherForecast(groupId, params, signal)
        : skipToken,
    staleTime: 5 * 60_000,
    retry: 1,
  });
}

import { apiClient } from '@/lib/api/client';
import {
  formatCurrentTimeParts,
  formatDailyDateLabels,
  formatForecastRangeLabel,
  mapWmoCode,
} from '../format';
import type {
  DailyForecastItem,
  WeatherForecast,
  WeatherQueryParams,
} from '../types';
import { hamyarWeatherResponseSchema, parseHamyarResponse } from './contracts';
import { hamyarWeatherPath } from './paths';

export { mapWmoCode };

export async function getWeatherForecast(
  groupId: string,
  params: WeatherQueryParams,
  signal?: AbortSignal,
): Promise<WeatherForecast> {
  const response = await apiClient.get<unknown>(hamyarWeatherPath(groupId), {
    params: {
      lat: params.lat,
      lng: params.lng,
      start_date: params.startDate,
      end_date: params.endDate,
    },
    signal,
  });

  const data = parseHamyarResponse(response.data, hamyarWeatherResponseSchema);
  const currentWmo = mapWmoCode(data.current.weather_code);
  const currentTime = formatCurrentTimeParts(data.current.time);

  const daily: DailyForecastItem[] = data.daily.time.map((dateApi, index) => {
    const { dateLabel, weekdayLabel } = formatDailyDateLabels(dateApi);
    const wmoCode = data.daily.weather_code[index]!;
    const mapped = mapWmoCode(wmoCode);

    return {
      dateApi,
      dateLabel,
      weekdayLabel,
      condition: mapped.condition,
      conditionLabel: mapped.label,
      tempMax: data.daily.temperature_2m_max[index]!,
      tempMin: data.daily.temperature_2m_min[index]!,
      precipitationProbability:
        data.daily.precipitation_probability_max[index]!,
      precipitationSumMm: data.daily.precipitation_sum[index]!,
    };
  });

  return {
    current: {
      temperature: data.current.temperature_2m,
      condition: currentWmo.condition,
      conditionLabel: currentWmo.label,
      wmoCode: data.current.weather_code,
      windSpeedKmh: data.current.wind_speed_10m,
      timezone: data.timezone_abbreviation
        ? `${data.timezone} (${data.timezone_abbreviation})`
        : data.timezone,
      localTime: currentTime.localTime,
      dateLabel: currentTime.dateLabel,
      latitude: data.latitude,
      longitude: data.longitude,
    },
    daily,
    rangeLabel: formatForecastRangeLabel(params.startDate, params.endDate),
  };
}

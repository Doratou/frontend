import { z } from 'zod';
import { successEnvelopeSchema } from '@/lib/api/envelope';

/**
 * Assistant weather and popular-city endpoints return bare JSON objects
 * (whereas trip-suggestions uses the standard `{ success: true, data }` envelope).
 * Accepts either format so both documented shapes validate safely.
 */
export function parseHamyarResponse<S extends z.ZodType>(
  raw: unknown,
  schema: S,
): z.output<S> {
  const envelope = successEnvelopeSchema.safeParse(raw);
  return schema.parse(envelope.success ? envelope.data : raw);
}

export const hamyarCitySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  province: z.string().min(1),
  latitude: z.number(),
  longitude: z.number(),
});

export const hamyarCitiesResponseSchema = z.object({
  cities: z.array(hamyarCitySchema),
});

export const hamyarWeatherResponseSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  timezone: z.string(),
  timezone_abbreviation: z.string(),
  current: z.object({
    time: z.string(),
    temperature_2m: z.number(),
    weather_code: z.number(),
    wind_speed_10m: z.number(),
  }),
  daily: z
    .object({
      time: z.array(z.string()),
      temperature_2m_max: z.array(z.number()),
      temperature_2m_min: z.array(z.number()),
      precipitation_probability_max: z.array(z.number()),
      precipitation_sum: z.array(z.number()),
      weather_code: z.array(z.number()),
    })
    .refine(
      (d) => {
        const len = d.time.length;
        return (
          d.temperature_2m_max.length === len &&
          d.temperature_2m_min.length === len &&
          d.precipitation_probability_max.length === len &&
          d.precipitation_sum.length === len &&
          d.weather_code.length === len
        );
      },
      { message: 'Daily weather arrays must have equal lengths.' },
    ),
});

export type HamyarCitiesResponse = z.infer<typeof hamyarCitiesResponseSchema>;
export type HamyarWeatherResponse = z.infer<typeof hamyarWeatherResponseSchema>;

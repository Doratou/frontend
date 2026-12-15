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
  let normalizedRaw = raw;
  if (typeof raw === 'string') {
    try {
      normalizedRaw = JSON.parse(raw) as unknown;
    } catch {
      normalizedRaw = raw;
    }
  }
  const envelope = successEnvelopeSchema.safeParse(normalizedRaw);
  const payload = envelope.success ? envelope.data.data : normalizedRaw;
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    if (import.meta.env.DEV) {
      console.error(
        '[Hamyar API] Response validation failed:',
        parsed.error.issues,
        payload,
      );
    }
    throw parsed.error;
  }
  return parsed.data;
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

export const tripSuggestionStatusSchema = z
  .string()
  .nullish()
  .transform((value): 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' => {
    const upper = value?.trim().toUpperCase();
    if (
      upper === 'PENDING' ||
      upper === 'PROCESSING' ||
      upper === 'COMPLETED' ||
      upper === 'FAILED'
    ) {
      return upper;
    }
    return 'COMPLETED';
  });

const itemScopeSchema = z
  .string()
  .nullish()
  .transform((value): 'GROUP' | 'PERSONAL' | undefined => {
    const upper = value?.trim().toUpperCase();
    if (upper === 'GROUP' || upper === 'PERSONAL') return upper;
    return undefined;
  });

export const suggestedItemSchema = z.object({
  name: z
    .string()
    .nullish()
    .transform((v) => v ?? ''),
  priority: z
    .string()
    .nullish()
    .transform((v) => v ?? 'پیشنهادی'),
  reason: z
    .string()
    .nullish()
    .transform((v) => v ?? ''),
  type: itemScopeSchema,
  scope: itemScopeSchema,
});

const tripSuggestionInputSchema = z
  .object({
    city_name: z.string().nullish(),
    trip_type: z.string().nullish(),
    accommodation: z.string().nullish(),
  })
  .passthrough()
  .nullish();

export const tripSuggestionRecordSchema = z.object({
  id: z.coerce.number(),
  group_id: z.coerce
    .number()
    .nullish()
    .transform((v) => v ?? 0),
  latitude: z.coerce
    .number()
    .nullish()
    .transform((v) => v ?? 0),
  longitude: z.coerce
    .number()
    .nullish()
    .transform((v) => v ?? 0),
  start_date: z
    .string()
    .nullish()
    .transform((v) => v ?? ''),
  end_date: z
    .string()
    .nullish()
    .transform((v) => v ?? ''),
  people_count: z.coerce
    .number()
    .nullish()
    .transform((v) => v ?? 1),
  input: tripSuggestionInputSchema,
  summary: z
    .string()
    .nullish()
    .transform((v) => v ?? ''),
  status: tripSuggestionStatusSchema,
  error_message: z.string().nullish(),
  items: z
    .array(suggestedItemSchema)
    .nullish()
    .transform((v) => v ?? []),
  created_at: z
    .string()
    .nullish()
    .transform((v) => v ?? ''),
});

export const tripSuggestionListItemSchema = z.object({
  id: z.coerce.number(),
  city_name: z.string().nullish(),
  trip_type: z.string().nullish(),
  start_date: z
    .string()
    .nullish()
    .transform((v) => v ?? ''),
  end_date: z
    .string()
    .nullish()
    .transform((v) => v ?? ''),
  people_count: z.coerce
    .number()
    .nullish()
    .transform((v) => v ?? 1),
  status: tripSuggestionStatusSchema,
  error_message: z.string().nullish(),
  created_at: z
    .string()
    .nullish()
    .transform((v) => v ?? ''),
  group_id: z.coerce.number().nullish(),
  latitude: z.coerce.number().nullish(),
  longitude: z.coerce.number().nullish(),
  input: tripSuggestionInputSchema,
  summary: z.string().nullish(),
  items: z.array(suggestedItemSchema).nullish(),
});

export const tripSuggestionsListResponseSchema = z.object({
  items: z
    .array(tripSuggestionListItemSchema)
    .nullish()
    .transform((v) => v ?? []),
  pagination: z
    .object({
      page: z.coerce.number().default(1),
      limit: z.coerce.number().default(20),
      total: z.coerce.number().default(0),
    })
    .nullish()
    .transform((v) => v ?? { page: 1, limit: 20, total: 0 }),
});

export const createTripSuggestionResponseSchema = z.object({
  id: z.coerce.number(),
  status: tripSuggestionStatusSchema,
  created_at: z
    .string()
    .nullish()
    .transform((v) => v ?? new Date().toISOString()),
});

export type HamyarCitiesResponse = z.infer<typeof hamyarCitiesResponseSchema>;
export type HamyarWeatherResponse = z.infer<typeof hamyarWeatherResponseSchema>;

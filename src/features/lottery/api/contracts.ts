import { z } from 'zod';
import { unwrapEnvelope } from '@/lib/api/envelope';
import { toLottery, toSummary } from './mappers';
import {
  drawDetailDtoSchema,
  drawPageSchema,
  drawSummaryDtoSchema,
} from './schemas';

export const lotteryDetailSchema = drawDetailDtoSchema.transform(toLottery);

export const lotterySummaryPageSchema = z.object({
  items: z.array(drawSummaryDtoSchema.transform(toSummary)),
  pagination: drawPageSchema,
});

export function parseData<T extends z.ZodType>(
  schema: T,
  body: unknown,
): z.output<T> {
  return unwrapEnvelope(body, schema);
}

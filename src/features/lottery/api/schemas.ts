import { z } from 'zod';
import { paginationSchema } from '@/lib/api/pagination';

export const timestampSchema = z.iso.datetime({ offset: true });

export const candidateSchema = z.object({
  type: z.enum(['TEXT', 'USER']),
  // TEXT values are strings, USER values are numeric user IDs.
  value: z.union([z.string(), z.number()]),
  weight: z.number(),
});

export const summaryShape = {
  id: z.number().int().positive(),
  group_id: z.number().int().positive(),
  created_by_member_id: z.number().int().positive(),
  title: z.string(),
  draw_type: z.enum(['EQUAL', 'WEIGHTED']),
  candidate_count: z.number().int().min(0),
  status: z.enum(['DRAFT', 'COMPLETED']),
  is_frozen: z.boolean(),
  can_edit: z.boolean(),
  can_run: z.boolean(),
  can_delete: z.boolean().optional(),
  result: candidateSchema.extend({ index: z.number().int().min(0) }).nullable(),
  completed_at: timestampSchema.nullable(),
  created_at: timestampSchema,
  updated_at: timestampSchema,
};

export const drawSummaryDtoSchema = z.object(summaryShape);

export const drawDetailDtoSchema = z.object({
  ...summaryShape,
  candidates: z.array(candidateSchema),
  total_weight: z.number().positive(),
});

export const drawPageSchema = paginationSchema;

export type CandidateDto = z.infer<typeof candidateSchema>;
export type DrawSummaryDto = z.infer<typeof drawSummaryDtoSchema>;
export type DrawDetailDto = z.infer<typeof drawDetailDtoSchema>;

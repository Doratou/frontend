import { z } from 'zod';

export const cardVisibilitySchema = z.enum([
  'FULL_PRIVATE',
  'PRIVATE',
  'PUBLIC',
]);
export type CardVisibility = z.infer<typeof cardVisibilitySchema>;

export const baseUserDtoSchema = z.object({
  id: z.union([z.number().int().positive(), z.string().min(1)]),
  name: z.string().nullable().optional(),
  friend_code: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  is_email_verified: z.boolean().optional(),
  is_phone_verified: z.boolean().optional(),
  card_number: z.string().nullable().optional(),
  card_visibility: z
    .string()
    .transform((val) => val.toUpperCase())
    .pipe(cardVisibilitySchema)
    .optional(),
  avatar_attachment_id: z.union([z.number(), z.string()]).nullable().optional(),
  system_role: z
    .string()
    .transform((val) => val.toUpperCase())
    .pipe(z.enum(['USER', 'ADMIN'])),
  status: z
    .string()
    .transform((val) => val.toUpperCase())
    .pipe(z.enum(['ACTIVE', 'INACTIVE']))
    .optional(),
  wallet: z.number().optional(),
  created_at: z.string().optional(),
});

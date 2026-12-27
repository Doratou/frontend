import { z } from 'zod';
import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';

const detailsSchema = z.object({
  id: z.number(),
  name: z.string(),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  system_role: z.enum(['USER', 'ADMIN']),
  wallet: z.number(),
  created_at: z.string(),
  email: z.string().nullish(),
  phone: z.string().nullish(),
  is_email_verified: z.boolean().nullish(),
  is_phone_verified: z.boolean().nullish(),
  card_number: z.string().nullish(),
  avatar_attachment_id: z.number().nullish(),
  avatar_url: z.string().nullish(),
  telegram_connected: z.boolean(),
  blocked_at: z.string().nullish(),
});
const uploadSchema = z.object({ id: z.number(), access_url: z.string() });
const walletSchema = z.object({ estimated_value_toman: z.number().nullish() });

export type AdminUserDetails = z.infer<typeof detailsSchema>;

const path = (id: number) => `/admin/users/${id}`;

export async function getUserDetails(id: number, signal: AbortSignal) {
  const { data } = await apiClient.get<unknown>(path(id), { signal });
  return unwrapEnvelope(data, detailsSchema);
}

export async function getUserWalletValue(id: number, signal: AbortSignal) {
  const { data } = await apiClient.get<unknown>(`${path(id)}/wallet`, {
    signal,
  });
  return unwrapEnvelope(data, walletSchema);
}

export async function uploadUserAvatar(id: number, file: File) {
  const body = new FormData();
  body.append('file', file);
  const { data } = await apiClient.post<unknown>(`${path(id)}/avatar`, body);
  return unwrapEnvelope(data, uploadSchema);
}

export async function updateUser(
  id: number,
  changes: { name?: string; avatar_attachment_id?: number },
) {
  await apiClient.patch(path(id), changes);
}

export async function setUserBlocked(id: number, blocked: boolean) {
  const action = blocked ? 'block' : 'activate';
  await apiClient.post(`/admin/users/status/${action}/${id}`);
}

import { z } from 'zod';
import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';
import { groupApiPath } from '@/lib/api/group-path';
import type { AdminGroupStatusUpdate } from '../types';

const coverUploadSchema = z.object({ id: z.coerce.number().int().positive() });

export function updateAdminGroupInfo(
  groupId: string,
  values: { title: string; description: string },
) {
  return apiClient.patch(groupApiPath(groupId, true), values);
}

export async function updateAdminGroupCover(groupId: string, file: File) {
  const path = groupApiPath(groupId, true);
  const formData = new FormData();
  formData.append('file', file);
  const response = await apiClient.post<unknown>(
    `${path}/cover/upload`,
    formData,
    { timeout: 120_000 },
  );
  const uploaded = unwrapEnvelope(response.data, coverUploadSchema);
  await apiClient.patch(`${path}/cover`, { cover_attachment_id: uploaded.id });
}

export function updateAdminGroupStatus(
  groupId: string,
  status: AdminGroupStatusUpdate,
) {
  return apiClient.patch(`${groupApiPath(groupId, true)}/status`, { status });
}

export function removeAdminGroupMember(groupId: string, memberId: string) {
  return apiClient.delete(
    `${groupApiPath(groupId, true)}/members/${encodeURIComponent(memberId)}`,
  );
}

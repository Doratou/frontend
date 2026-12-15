import { z } from 'zod';
import { apiClient } from '@/lib/api/client';
import { checklistItemPath, checklistRequest, unwrap } from './checklist-http';

const completionResponseSchema = z.object({
  my_completed: z.boolean(),
  can_set_completion: z.boolean(),
});

export async function setPersonalCompletion({
  groupId,
  itemId,
  completed,
}: {
  groupId: string;
  itemId: string;
  completed: boolean;
}) {
  const response = await checklistRequest(() =>
    apiClient.put<unknown>(`${checklistItemPath(groupId, itemId)}/completion`, {
      completed,
    }),
  );
  return unwrap(response.data, completionResponseSchema);
}

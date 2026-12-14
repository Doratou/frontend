import { apiClient } from '@/lib/api/client';
import type { GroupPlan } from '../types';
import { groupPlanDtoSchema, unwrapEnvelope } from './contracts';
import { mapGroupPlanDto } from './mappers';
import { groupPlanPath } from './paths';

export async function getGroupPlan(
  groupId: string,
  signal?: AbortSignal,
): Promise<GroupPlan> {
  const response = await apiClient.get(groupPlanPath(groupId), { signal });
  const dto = unwrapEnvelope(response.data, groupPlanDtoSchema);
  return mapGroupPlanDto(dto);
}

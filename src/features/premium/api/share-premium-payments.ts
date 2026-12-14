import { apiClient } from '@/lib/api/client';
import type { PremiumPaymentsResponse } from '../types';
import { premiumPaymentsResponseDtoSchema, unwrapEnvelope } from './contracts';
import { mapPremiumPaymentsResponseDto } from './mappers';
import { groupPremiumPaymentsSharePath } from './paths';

export async function shareGroupPremiumPayments(
  groupId: string,
): Promise<PremiumPaymentsResponse> {
  const response = await apiClient.post(groupPremiumPaymentsSharePath(groupId));
  const dto = unwrapEnvelope(response.data, premiumPaymentsResponseDtoSchema);
  return mapPremiumPaymentsResponseDto(dto);
}

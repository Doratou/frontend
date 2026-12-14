import { apiClient } from '@/lib/api/client';
import { PAYMENTS_PAGE_SIZE } from '../config';
import type { PremiumPaymentsResponse } from '../types';
import { premiumPaymentsResponseDtoSchema, unwrapEnvelope } from './contracts';
import { mapPremiumPaymentsResponseDto } from './mappers';
import { groupPremiumPaymentsPath } from './paths';

export async function getGroupPremiumPayments(
  groupId: string,
  params: { page?: number; limit?: number } = {},
  signal?: AbortSignal,
): Promise<PremiumPaymentsResponse> {
  const response = await apiClient.get(groupPremiumPaymentsPath(groupId), {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? PAYMENTS_PAGE_SIZE,
    },
    signal,
  });
  const dto = unwrapEnvelope(response.data, premiumPaymentsResponseDtoSchema);
  return mapPremiumPaymentsResponseDto(dto);
}

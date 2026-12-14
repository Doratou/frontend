import { apiClient } from '@/lib/api/client';
import type { PremiumQuote, PremiumQuoteRequest } from '../types';
import { premiumQuoteDtoSchema, unwrapEnvelope } from './contracts';
import { mapPremiumQuoteDto } from './mappers';
import { groupPremiumQuotePath } from './paths';

export async function quoteGroupPremium(
  groupId: string,
  payload: PremiumQuoteRequest,
  signal?: AbortSignal,
): Promise<PremiumQuote> {
  const response = await apiClient.post(
    groupPremiumQuotePath(groupId),
    payload,
    { signal },
  );
  const dto = unwrapEnvelope(response.data, premiumQuoteDtoSchema);
  return mapPremiumQuoteDto(dto);
}

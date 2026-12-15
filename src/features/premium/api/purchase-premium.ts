import { apiClient } from '@/lib/api/client';
import type { PremiumPurchaseResponse } from '../types';
import { premiumPurchaseResponseDtoSchema, unwrapEnvelope } from './contracts';
import { mapPremiumPurchaseResponseDto } from './mappers';
import { groupPremiumPurchasesPath } from './paths';

export async function purchaseGroupPremium(
  groupId: string,
  quoteId: string,
  idempotencyKey: string,
): Promise<PremiumPurchaseResponse> {
  const response = await apiClient.post(
    groupPremiumPurchasesPath(groupId),
    { quote_id: quoteId },
    {
      headers: {
        'Idempotency-Key': idempotencyKey,
      },
    },
  );
  const dto = unwrapEnvelope(response.data, premiumPurchaseResponseDtoSchema);
  return mapPremiumPurchaseResponseDto(dto);
}

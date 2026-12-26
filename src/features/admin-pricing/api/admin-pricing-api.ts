import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';
import {
  pricingPreviewSchema,
  pricingSettingsSchema,
  type Allowances,
  type PackageInput,
  type PremiumTariff,
  type PreviewInput,
  type PricingPreview,
  type PricingSettings,
} from './contracts';

export async function getPricingSettings(
  signal?: AbortSignal,
): Promise<PricingSettings> {
  const response = await apiClient.get<unknown>('/admin/pricing', { signal });
  return unwrapEnvelope(response.data, pricingSettingsSchema);
}

export async function previewPricing(
  input: PreviewInput,
  signal?: AbortSignal,
): Promise<PricingPreview> {
  const response = await apiClient.post<unknown>(
    '/admin/pricing/preview',
    input,
    { signal },
  );
  return unwrapEnvelope(response.data, pricingPreviewSchema);
}

export async function saveTokenPrice(priceToman: number): Promise<void> {
  // The response is ignored on purpose; settings are refetched afterwards.
  await apiClient.put('/admin/token-price', { price_toman: priceToman });
}

export async function saveTokenPackages(input: {
  packages_version: number;
  packages: PackageInput[];
}): Promise<PricingSettings> {
  const response = await apiClient.put<unknown>(
    '/admin/pricing/packages',
    input,
  );
  return unwrapEnvelope(response.data, pricingSettingsSchema);
}

export async function savePremiumTariff(
  input: PremiumTariff,
): Promise<PricingSettings> {
  const response = await apiClient.put<unknown>(
    '/admin/pricing/premium',
    input,
  );
  return unwrapEnvelope(response.data, pricingSettingsSchema);
}

export async function saveAllowances(
  input: Allowances,
): Promise<PricingSettings> {
  const response = await apiClient.put<unknown>(
    '/admin/pricing/allowances',
    input,
  );
  return unwrapEnvelope(response.data, pricingSettingsSchema);
}

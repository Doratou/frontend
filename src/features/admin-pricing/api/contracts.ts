import { z } from 'zod';

const int = z.number().int();

export const pricingPackageSchema = z.object({
  // Unsaved rows have an empty id in preview responses.
  id: z.string(),
  token_amount: int,
  amount_toman: int,
  discount_percent: int,
  is_popular: z.boolean(),
  is_active: z.boolean(),
});

export const premiumTariffSchema = z.object({
  base_tokens: int,
  seat_day_tokens: int,
  storage_step_tokens: int,
  hamyar_tokens: int,
  discount_start_tokens: int,
  discount_full_at_tokens: int,
  max_discount_percent: int,
});

export const allowancesSchema = z.object({
  profile_reward_tokens: int,
  free_storage_mib: int,
  initial_hamyar_uses: int,
});

export const pricingSettingsSchema = z.object({
  token_price_toman: int,
  price_updated_at: z.string(),
  custom_min_tokens: int,
  custom_max_tokens: int,
  packages_version: int,
  packages: z.array(pricingPackageSchema),
  premium: premiumTariffSchema,
  allowances: allowancesSchema,
  settings_updated_at: z.string(),
});

const premiumSampleResultSchema = z.object({
  subtotal_tokens: int,
  discount_tokens: int,
  discount_percent: z.number(),
  price_tokens: int,
});

export const pricingPreviewSchema = z.object({
  before: pricingSettingsSchema,
  after: pricingSettingsSchema,
  premium_before: premiumSampleResultSchema,
  premium_after: premiumSampleResultSchema,
});

export type PricingPackage = z.infer<typeof pricingPackageSchema>;
export type PremiumTariff = z.infer<typeof premiumTariffSchema>;
export type Allowances = z.infer<typeof allowancesSchema>;
export type PricingSettings = z.infer<typeof pricingSettingsSchema>;
export type PricingPreview = z.infer<typeof pricingPreviewSchema>;

export interface PackageInput {
  id?: string;
  token_amount: number;
  discount_percent: number;
  is_popular: boolean;
  is_active: boolean;
}

export interface PremiumSample {
  member_count: number;
  days: number;
  extra_storage_mib: number;
}

export interface PreviewInput {
  price_toman?: number;
  packages?: PackageInput[];
  premium?: PremiumTariff;
  sample?: PremiumSample;
}

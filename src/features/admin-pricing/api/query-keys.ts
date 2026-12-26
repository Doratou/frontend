import type { PremiumTariff } from './contracts';

export const adminPricingKeys = {
  all: ['admin', 'pricing'] as const,
  settings: () => [...adminPricingKeys.all, 'settings'] as const,
  premiumPreview: (premium: PremiumTariff) =>
    [...adminPricingKeys.all, 'premium-preview', premium] as const,
};

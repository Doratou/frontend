import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import { resolveApiErrorMessage } from '@/lib/api/error';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import {
  getPricingSettings,
  previewPricing,
  saveAllowances,
  savePremiumTariff,
  saveTokenPackages,
  saveTokenPrice,
} from '../api/admin-pricing-api';
import type {
  PremiumTariff,
  PreviewInput,
  PricingSettings,
} from '../api/contracts';
import { adminPricingKeys } from '../api/query-keys';
import { DEFAULT_PREMIUM_SAMPLE, PRICING_ERROR_MESSAGES } from '../utils';

function showPricingError(error: unknown) {
  toast.error('عملیات انجام نشد', {
    description: resolveApiErrorMessage(error, {
      messages: PRICING_ERROR_MESSAGES,
      zodMessage: 'پاسخ سرور قابل خواندن نیست.',
    }),
  });
}

export function usePricingSettings() {
  return useQuery({
    queryKey: adminPricingKeys.settings(),
    queryFn: ({ signal }) => getPricingSettings(signal),
    staleTime: 60_000,
    retry: 1,
  });
}

/** Before/after calculation used by the confirmation dialog. */
export function usePricingPreview() {
  return useMutation({
    mutationFn: (input: PreviewInput) => previewPricing(input),
    onError: showPricingError,
  });
}

/** Live premium example for the values currently typed in the form. */
export function usePremiumPreview(premium: PremiumTariff, enabled: boolean) {
  return useQuery({
    queryKey: adminPricingKeys.premiumPreview(premium),
    queryFn: ({ signal }) =>
      previewPricing({ premium, sample: DEFAULT_PREMIUM_SAMPLE }, signal),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    retry: false,
  });
}

function useSettingsMutation<TInput>(
  save: (input: TInput) => Promise<PricingSettings | void>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: save,
    onSuccess: async (settings) => {
      if (settings) {
        queryClient.setQueryData(adminPricingKeys.settings(), settings);
      } else {
        await queryClient.invalidateQueries({
          queryKey: adminPricingKeys.settings(),
        });
      }
      // Wallet offers and token value depend on these settings.
      void queryClient.invalidateQueries({ queryKey: ROOT_QUERY_KEYS.wallet });
      toast.success('تغییرات ذخیره شد');
    },
    onError: showPricingError,
  });
}

export const useSaveTokenPrice = () => useSettingsMutation(saveTokenPrice);
export const useSaveTokenPackages = () =>
  useSettingsMutation(saveTokenPackages);
export const useSavePremiumTariff = () =>
  useSettingsMutation(savePremiumTariff);
export const useSaveAllowances = () => useSettingsMutation(saveAllowances);

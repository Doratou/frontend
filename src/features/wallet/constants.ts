import type { SegmentedOption } from '@/components/custom/segmented-switch';
import type { TokenPackage, WalletTransactionFilter } from './types';

export const TOKEN_RATE_TOMAN = 5_000;
export const RATE_UPDATED_AT = '۱ آبان ۱۴۰۵';

export const CUSTOM_TOKEN_MIN = 5;
export const CUSTOM_TOKEN_MAX = 500;
export const CUSTOM_TOKEN_DEFAULT = 20;
export const CUSTOM_TOKEN_PRESETS = [10, 20, 50, 100] as const;

export const DEFAULT_PROFILE_COMPLETION = {
  completedSteps: 3,
  totalSteps: 5,
  giftTokens: 3,
} as const;

export const TOKEN_PACKAGES: readonly TokenPackage[] = [
  {
    id: 'pkg-10',
    tokens: 10,
    priceToman: 50_000,
    pricePerTokenToman: 5_000,
  },
  {
    id: 'pkg-25',
    tokens: 25,
    priceToman: 115_000,
    pricePerTokenToman: 4_600,
    badge: '۸٪ تخفیف',
    badgeTone: 'success',
  },
  {
    id: 'pkg-50',
    tokens: 50,
    priceToman: 220_000,
    pricePerTokenToman: 4_400,
    badge: 'پرطرفدار',
    badgeTone: 'accent',
  },
  {
    id: 'pkg-100',
    tokens: 100,
    priceToman: 400_000,
    pricePerTokenToman: 4_000,
    badge: '۲۰٪ تخفیف',
    badgeTone: 'success',
  },
] as const;

export const TRANSACTION_FILTER_OPTIONS: readonly SegmentedOption<WalletTransactionFilter>[] =
  [
    { id: 'all', label: 'همه' },
    { id: 'purchase', label: 'خرید' },
    { id: 'usage', label: 'مصرف' },
    { id: 'gift', label: 'هدیه' },
  ];

export const TRANSACTIONS_PAGE_SIZE = 6;

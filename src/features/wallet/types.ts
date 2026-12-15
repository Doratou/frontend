export type TokenPackageId = string;

export type TopUpSelection = 'custom' | (string & {});

export type TokenPackageBadgeTone = 'success' | 'accent';

export interface TokenPackage {
  id: TokenPackageId;
  tokens: number;
  priceToman: number;
  pricePerTokenToman: number;
  discountPercent: number;
  isPopular: boolean;
  badge?: string;
  badgeTone?: TokenPackageBadgeTone;
}

export interface WalletOffers {
  tokenRateToman: number;
  rateUpdatedAt: string;
  customMinTokens: number;
  customMaxTokens: number;
  packages: TokenPackage[];
}

export type WalletTransactionType = 'purchase' | 'usage' | 'gift';

export type WalletTransactionFilter = 'all' | WalletTransactionType;

export type WalletTransactionStatus = 'success' | 'failed';

export interface WalletTransaction {
  id: string;
  type: WalletTransactionType;
  title: string;
  /** Tracking code for purchases, or description for gifts. */
  subtitle?: string;
  /** Tracking code (LTR) for purchase transactions. */
  trackingCode?: string;
  /** Group name badge for usage transactions (e.g. upgrading a group to premium). */
  groupName?: string;
  dateLabel: string;
  timeLabel: string;
  /** Positive for purchase/gift, negative for usage, 0 for failed purchase. */
  tokenDelta: number;
  status?: WalletTransactionStatus;
  paidAmountToman?: number;
}

export interface WalletProfileCompletion {
  completedSteps: number;
  totalSteps: number;
  rewardTokens: number;
  rewardGranted: boolean;
}

export interface WalletSummary {
  balance: number;
  totalPurchased: number;
  totalSpent: number;
  rewardedTokens: number;
  tokenRateToman: number | null;
  rateUpdatedAt: string | null;
  estimatedValueToman: number | null;
  profileCompletion: WalletProfileCompletion;
}

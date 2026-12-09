export type TokenPackageId = 'pkg-10' | 'pkg-25' | 'pkg-50' | 'pkg-100';

export type TopUpSelection = TokenPackageId | 'custom';

export type TokenPackageBadgeTone = 'success' | 'accent';

export interface TokenPackage {
  id: TokenPackageId;
  tokens: number;
  priceToman: number;
  pricePerTokenToman: number;
  badge?: string;
  badgeTone?: TokenPackageBadgeTone;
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
  /** Group name badge for usage transactions (e.g. upgrading a group to premium). */
  groupName?: string;
  dateLabel: string;
  timeLabel: string;
  /** Positive for purchase/gift, negative for usage. */
  tokenDelta: number;
  status?: WalletTransactionStatus;
  paidAmountToman?: number;
}

export interface WalletSummary {
  balance: number;
  totalPurchased: number;
  totalSpent: number;
  tokenRateToman: number;
  rateUpdatedAt: string;
}

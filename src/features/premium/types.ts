export type GroupPlanType = 'FREE' | 'PREMIUM';

export type GroupLifecycleStatus = 'ACTIVE' | 'SETTLING' | 'CLOSED';

export type PremiumPaymentKind =
  'ACTIVATION' | 'MEMBERS' | 'DURATION' | 'STORAGE' | 'HAMYAR' | 'MIXED';

export type PremiumShareStatus = 'UNSHARED' | 'SHARED' | 'PRICE_UNAVAILABLE';

export type PremiumTopUpKind = 'duration' | 'members' | 'storage' | 'hamyar';

export type DongShareState = 'notAdded' | 'outdated' | 'synced' | 'unavailable';

export interface GroupPlan {
  groupId: number;
  ownerUserId: number;
  status: GroupLifecycleStatus;
  plan: GroupPlanType;
  premiumUntil: string | null;
  premiumStartedAt: string | null;
  premiumTotalDays: number;
  premiumRemainingDays: number;
  settlementDeadlineAt: string | null;
  activeMembers: number;
  memberLimit: number;
  storageLimitBytes: number;
  storageBaseBytes: number;
  storagePurchasedBytes: number;
  storageUsedBytes: number;
  settlementReceiptLimitBytes: number;
  settlementReceiptUsedBytes: number;
  hamyarUsesRemaining: number;
  hamyarUsesTotal: number;
  canUseHamyar: boolean;
  canManage: boolean;
}

export interface PremiumSharePreview {
  memberCount: number;
  minShareToman: number;
  maxShareToman: number;
}

export interface PremiumQuoteRequest {
  member_limit?: number | null;
  extra_days?: number;
  extra_storage_mib?: number;
  extra_hamyar_uses?: number;
}

export interface PremiumQuote {
  quoteId: string;
  expiresAt: string;
  priceTokens: number;
  baseTokens: number;
  capacityTokens: number;
  capacityTenthsOfToken: number;
  storageTokens: number;
  hamyarTokens: number;
  subtotalTokens: number;
  discountTokens: number;
  tokenPriceToman: number;
  amountToman: number;
  walletBalanceTokens: number;
  walletAfterTokens: number | null;
  missingTokens: number;
  sharePreview: PremiumSharePreview;
  resultingPlan: GroupPlan;
}

export interface PremiumPayment {
  id: number;
  kind: PremiumPaymentKind;
  payerUserId: number;
  payerName: string;
  purchasedAt: string;
  paidTokens: number;
  tokenPriceToman: number | null;
  amountToman: number | null;
  addedMembers: number;
  extraDays: number;
  addedStorageBytes: number;
  addedHamyarUses: number;
  shareStatus: PremiumShareStatus;
  expenseId: number | null;
}

export interface PremiumPaymentsSummary {
  totalTokens: number;
  unsharedTokens: number;
  shareableCount: number;
  unpricedCount: number;
  totalPricedToman: number;
  unsharedPricedToman: number;
  expenseIds: number[];
  canShare: boolean;
  sharePreview: PremiumSharePreview;
}

export interface PremiumPaymentsPagination {
  page: number;
  limit: number;
  total: number;
}

export interface PremiumPaymentsResponse {
  items: PremiumPayment[];
  pagination: PremiumPaymentsPagination;
  summary: PremiumPaymentsSummary;
}

export interface PremiumWalletTransaction {
  id: number;
  type: string;
  status: string;
  description: string;
  tokenAmount: number;
  tokenDelta: number;
  balanceAfter: number;
  currency: string;
  groupId: number | null;
  groupTitle: string | null;
  createdAt: string;
}

export interface PremiumPurchaseResponse {
  plan: GroupPlan;
  payment?: PremiumPayment;
  walletTransaction: PremiumWalletTransaction;
}

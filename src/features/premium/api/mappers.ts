import type {
  GroupPlan,
  PremiumPayment,
  PremiumPaymentsResponse,
  PremiumPurchaseResponse,
  PremiumQuote,
} from '../types';
import type {
  GroupPlanDto,
  PremiumPaymentDto,
  PremiumPaymentsResponseDto,
  PremiumPurchaseResponseDto,
  PremiumQuoteDto,
} from './contracts';

export function mapGroupPlanDto(dto: GroupPlanDto): GroupPlan {
  return {
    groupId: dto.group_id,
    ownerUserId: dto.owner_user_id,
    status: dto.status,
    plan: dto.plan,
    premiumUntil: dto.premium_until,
    premiumStartedAt: dto.premium_started_at,
    premiumTotalDays: dto.premium_total_days,
    premiumRemainingDays: dto.premium_remaining_days,
    settlementDeadlineAt: dto.settlement_deadline_at,
    activeMembers: dto.active_members,
    memberLimit: dto.member_limit,
    storageLimitBytes: dto.storage_limit_bytes,
    storageBaseBytes: dto.storage_base_bytes,
    storagePurchasedBytes: dto.storage_purchased_bytes,
    storageUsedBytes: dto.storage_used_bytes,
    settlementReceiptLimitBytes: dto.settlement_receipt_limit_bytes,
    settlementReceiptUsedBytes: dto.settlement_receipt_used_bytes,
    hamyarUsesRemaining: dto.hamyar_uses_remaining,
    hamyarUsesTotal: dto.hamyar_uses_total,
    canUseHamyar: dto.can_use_hamyar,
    canManage: dto.can_manage,
  };
}

export function mapPremiumQuoteDto(dto: PremiumQuoteDto): PremiumQuote {
  return {
    quoteId: dto.quote_id,
    expiresAt: dto.expires_at,
    priceTokens: dto.price_tokens,
    baseTokens: dto.base_tokens,
    capacityTokens: dto.capacity_tokens,
    capacityTenthsOfToken: dto.capacity_tenths_of_token,
    storageTokens: dto.storage_tokens,
    hamyarTokens: dto.hamyar_tokens,
    subtotalTokens: dto.subtotal_tokens,
    discountTokens: dto.discount_tokens,
    tokenPriceToman: dto.token_price_toman,
    amountToman: dto.amount_toman,
    walletBalanceTokens: dto.wallet_balance_tokens,
    walletAfterTokens: dto.wallet_after_tokens,
    missingTokens: dto.missing_tokens,
    sharePreview: {
      memberCount: dto.share_preview.member_count,
      minShareToman: dto.share_preview.min_share_toman,
      maxShareToman: dto.share_preview.max_share_toman,
    },
    resultingPlan: mapGroupPlanDto(dto.resulting_plan),
  };
}

export function mapPremiumPaymentDto(dto: PremiumPaymentDto): PremiumPayment {
  return {
    id: dto.id,
    kind: dto.kind,
    payerUserId: dto.payer_user_id,
    payerName: dto.payer_name,
    purchasedAt: dto.purchased_at,
    paidTokens: dto.paid_tokens,
    tokenPriceToman: dto.token_price_toman,
    amountToman: dto.amount_toman,
    addedMembers: dto.added_members,
    extraDays: dto.extra_days,
    addedStorageBytes: dto.added_storage_bytes,
    addedHamyarUses: dto.added_hamyar_uses,
    shareStatus: dto.share_status,
    expenseId: dto.expense_id,
  };
}

export function mapPremiumPaymentsResponseDto(
  dto: PremiumPaymentsResponseDto,
): PremiumPaymentsResponse {
  return {
    items: dto.items.map(mapPremiumPaymentDto),
    pagination: dto.pagination,
    summary: {
      totalTokens: dto.summary.total_tokens,
      unsharedTokens: dto.summary.unshared_tokens,
      shareableCount: dto.summary.shareable_count,
      unpricedCount: dto.summary.unpriced_count,
      totalPricedToman: dto.summary.total_priced_toman,
      unsharedPricedToman: dto.summary.unshared_priced_toman,
      expenseIds: dto.summary.expense_ids,
      canShare: dto.summary.can_share,
      sharePreview: {
        memberCount: dto.summary.share_preview.member_count,
        minShareToman: dto.summary.share_preview.min_share_toman,
        maxShareToman: dto.summary.share_preview.max_share_toman,
      },
    },
  };
}

export function mapPremiumPurchaseResponseDto(
  dto: PremiumPurchaseResponseDto,
): PremiumPurchaseResponse {
  return {
    plan: mapGroupPlanDto(dto.plan),
    payment: dto.payment ? mapPremiumPaymentDto(dto.payment) : undefined,
    walletTransaction: {
      id: dto.wallet_transaction.id,
      type: dto.wallet_transaction.type,
      status: dto.wallet_transaction.status,
      description: dto.wallet_transaction.description,
      tokenAmount: dto.wallet_transaction.token_amount,
      tokenDelta: dto.wallet_transaction.token_delta,
      balanceAfter: dto.wallet_transaction.balance_after,
      currency: dto.wallet_transaction.currency,
      groupId: dto.wallet_transaction.group_id,
      groupTitle: dto.wallet_transaction.group_title,
      createdAt: dto.wallet_transaction.created_at,
    },
  };
}

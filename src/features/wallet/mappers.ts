import { iranTimeZone } from '@/lib/persian-date';
import { formatDate } from '@/utils/date';
import { formatNumber } from '@/utils/format';
import type {
  WalletOffersDto,
  WalletSummaryDto,
  WalletTransactionDto,
} from './api/contracts';
import type {
  TokenPackage,
  WalletOffers,
  WalletSummary,
  WalletTransaction,
} from './types';

function formatPersianTime(iso: string): string {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return '—';
  return new Intl.DateTimeFormat('fa-IR', {
    timeZone: iranTimeZone,
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatWalletDateLabel(iso: string | null): string | null {
  if (!iso) return null;
  return formatDate(iso, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function mapWalletSummaryDto(dto: WalletSummaryDto): WalletSummary {
  return {
    balance: dto.wallet,
    totalPurchased: dto.purchased_tokens,
    totalSpent: dto.spent_tokens,
    rewardedTokens: dto.rewarded_tokens,
    tokenRateToman: dto.token_price_toman,
    rateUpdatedAt: formatWalletDateLabel(dto.price_updated_at),
    estimatedValueToman: dto.estimated_value_toman,
    profileCompletion: {
      completedSteps: dto.profile_completion.completed_steps,
      totalSteps: dto.profile_completion.total_steps,
      rewardTokens: dto.profile_completion.reward_tokens,
      rewardGranted: dto.profile_completion.reward_granted,
    },
  };
}

export function mapWalletOffersDto(dto: WalletOffersDto): WalletOffers {
  const packages: TokenPackage[] = dto.packages.map((pkg) => {
    const pricePerTokenToman = Math.round(pkg.amount_toman / pkg.token_amount);
    const badge = pkg.is_popular
      ? 'پرطرفدار'
      : pkg.discount_percent > 0
        ? `${formatNumber(pkg.discount_percent)}٪ تخفیف`
        : undefined;
    const badgeTone = pkg.is_popular
      ? 'accent'
      : pkg.discount_percent > 0
        ? 'success'
        : undefined;

    return {
      id: pkg.id,
      tokens: pkg.token_amount,
      priceToman: pkg.amount_toman,
      pricePerTokenToman,
      discountPercent: pkg.discount_percent,
      isPopular: pkg.is_popular,
      badge,
      badgeTone,
    };
  });

  return {
    tokenRateToman: dto.token_price_toman,
    rateUpdatedAt: formatWalletDateLabel(dto.price_updated_at) ?? 'نامشخص',
    customMinTokens: dto.custom_min_tokens,
    customMaxTokens: dto.custom_max_tokens,
    packages,
  };
}

export function mapWalletTransactionDto(
  dto: WalletTransactionDto,
): WalletTransaction {
  const dateLabel = formatDate(dto.created_at, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const timeLabel = formatPersianTime(dto.created_at);

  if (dto.type === 'PURCHASE') {
    return {
      id: String(dto.id),
      type: 'purchase',
      title: `خرید ${formatNumber(dto.token_amount)} توکن`,
      trackingCode: dto.tracking_code ?? undefined,
      dateLabel,
      timeLabel,
      tokenDelta: dto.token_delta,
      status: dto.status === 'SUCCEEDED' ? 'success' : 'failed',
      paidAmountToman: dto.amount_toman ?? undefined,
    };
  }

  if (dto.type === 'SPEND') {
    return {
      id: String(dto.id),
      type: 'usage',
      title: dto.group_title ? 'پرمیوم کردن اکیپ' : dto.description,
      groupName: dto.group_title ?? undefined,
      dateLabel,
      timeLabel,
      tokenDelta: dto.token_delta,
    };
  }

  // REWARD
  const isProfileReward = dto.reward_code === 'PROFILE_COMPLETION';
  return {
    id: String(dto.id),
    type: 'gift',
    title: isProfileReward ? 'هدیه‌ی تکمیل پروفایل' : 'هدیه‌ی توکن',
    subtitle: isProfileReward ? 'پاداش تکمیل مراحل پروفایل' : dto.description,
    dateLabel,
    timeLabel,
    tokenDelta: dto.token_delta,
  };
}

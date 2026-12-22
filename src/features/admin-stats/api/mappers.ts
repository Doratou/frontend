import { formatNumber, toPersianDigits } from '@/utils/format';
import type {
  GroupsOverviewStats,
  RangePerformanceStats,
  StatsTimeRange,
  SystemHealthStats,
  TokenPremiumStats,
  ToolsUsageStats,
  TopListItem,
  TopListsStats,
  UsersOverviewStats,
} from '../types';
import type {
  AdminOverviewDataDto,
  AdminPerformanceDataDto,
  AdminRankingsDataDto,
} from './contracts';

const BYTES_PER_MIB = 1_048_576;

const PERIOD_SUBLABELS: Record<
  StatsTimeRange,
  { usersGroups: string; premium: string }
> = {
  week: { usersGroups: 'در این هفته', premium: 'توکن در این هفته' },
  month: { usersGroups: 'در این ماه', premium: 'توکن در این ماه' },
  year: { usersGroups: 'در این سال', premium: 'توکن در این سال' },
  all: { usersGroups: 'از ابتدا تا کنون', premium: 'توکن از ابتدا' },
};

function computePct(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

function bytesToMib(bytes: number): number {
  return bytes / BYTES_PER_MIB;
}

function formatDecimalFa(value: number, maxFractionDigits = 1): string {
  const factor = 10 ** maxFractionDigits;
  const rounded = Math.round(value * factor) / factor;
  const parts = String(rounded).split('.');
  const intPart = formatNumber(Number(parts[0] ?? 0));
  if (!parts[1] || parts[1] === '0') return intPart;
  return `${intPart}/${toPersianDigits(parts[1])}`;
}

function formatGrowthLabel(
  isoDate: string,
  bucket: 'day' | 'month',
  timezone: string,
): string {
  const parsed = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return toPersianDigits(isoDate);
  }
  const formatter = new Intl.DateTimeFormat(
    'fa-IR',
    bucket === 'day'
      ? { day: 'numeric', month: 'short', timeZone: timezone || 'Asia/Tehran' }
      : {
          month: 'short',
          year: '2-digit',
          timeZone: timezone || 'Asia/Tehran',
        },
  );
  return formatter.format(parsed);
}

export function mapPerformanceDto(
  dto: AdminPerformanceDataDto,
): RangePerformanceStats {
  const { statistics } = dto;
  const sublabels = PERIOD_SUBLABELS[statistics.period];

  return {
    newUsers: statistics.new_users,
    newUsersSublabel: sublabels.usersGroups,
    createdGroups: statistics.new_groups,
    createdGroupsSublabel: sublabels.usersGroups,
    tokensSold: statistics.tokens_sold,
    tokensSoldRevenueToman: statistics.purchase_amount_toman,
    premiumTokenSpent: statistics.premium_tokens_spent,
    premiumTokenSpentSublabel: sublabels.premium,
    growthSeries: statistics.user_growth.map((point) => ({
      label: formatGrowthLabel(
        point.date,
        statistics.bucket,
        statistics.timezone,
      ),
      value: point.count,
    })),
  };
}

export interface MappedOverviewStats {
  users: UsersOverviewStats;
  groups: GroupsOverviewStats;
  tools: ToolsUsageStats;
  tokenPremium: TokenPremiumStats;
  health: SystemHealthStats;
}

export function mapOverviewDto(dto: AdminOverviewDataDto): MappedOverviewStats {
  const { users, groups, tools, wallets, reports } = dto.statistics;

  const avgMembers = Math.round(groups.average_members * 10) / 10;
  const avgLifetimeDays = Math.round(groups.average_lifetime_days * 10) / 10;
  const avgCostToman = Math.round(groups.average_expense_toman);
  const avgStorageMb =
    Math.round(bytesToMib(groups.average_storage_bytes) * 10) / 10;

  const bestPkg = wallets.best_selling_package;
  const bestSellingPackageTitle = bestPkg
    ? `بسته ${toPersianDigits(bestPkg.token_amount)} توکنی`
    : 'ناموجود';
  const bestSellingPackageSublabel = bestPkg
    ? `${formatNumber(bestPkg.sales)} بار فروش`
    : 'بدون فروش ثبت‌شده';

  const avgPremiumPurchaseLabel =
    wallets.average_premium_members !== null &&
    wallets.average_premium_days !== null
      ? `${formatDecimalFa(wallets.average_premium_members)} نفر · ${formatDecimalFa(wallets.average_premium_days)} روز`
      : 'ناموجود';

  const avgPremiumStorageLabel =
    wallets.average_premium_storage_bytes !== null
      ? `${formatDecimalFa(bytesToMib(wallets.average_premium_storage_bytes))} مگابایت فضا`
      : 'ناموجود';

  const avgResponseHoursLabel =
    reports.average_response_hours !== null
      ? `${formatDecimalFa(reports.average_response_hours)} ساعت`
      : 'ناموجود';

  return {
    users: {
      totalUsers: users.total,
      activeUsers: users.logged_in_last_30_days,
      activeUsersPct: computePct(users.logged_in_last_30_days, users.total),
      tokenBuyers: users.token_buyers,
      tokenBuyersPct: computePct(users.token_buyers, users.total),
      usersWithoutGroup: users.without_group,
      usersWithoutGroupPct: computePct(users.without_group, users.total),
      blockedUsers: users.blocked,
      blockedUsersPct: computePct(users.blocked, users.total),
      completeProfiles: users.complete_profiles,
      completeProfilesPct: computePct(users.complete_profiles, users.total),
    },
    groups: {
      totalGroups: groups.total,
      statusSegments: [
        {
          label: 'فعال',
          value: groups.active,
          percentage: computePct(groups.active, groups.total),
          color: '#7771d9',
        },
        {
          label: 'در حال تسویه',
          value: groups.settling,
          percentage: computePct(groups.settling, groups.total),
          color: '#f7b232',
        },
        {
          label: 'آرشیو',
          value: groups.archived,
          percentage: computePct(groups.archived, groups.total),
          color: '#c2c4d6',
        },
      ],
      planSegments: [
        {
          label: 'پرمیوم',
          value: groups.premium,
          percentage: computePct(groups.premium, groups.total),
          color: '#f7b232',
        },
        {
          label: 'عادی',
          value: groups.regular,
          percentage: computePct(groups.regular, groups.total),
          color: '#b5b2fc',
        },
      ],
      avgMembers,
      avgLifetimeDays,
      avgCostToman,
      avgStorageMb,
      inactive7Days: groups.inactive_last_seven_days,
      inactive7DaysPct: computePct(
        groups.inactive_last_seven_days,
        groups.active,
      ),
    },
    tools: {
      dongPerGroup: Math.round(tools.average_expenses * 10) / 10,
      receiptPerGroup: Math.round(tools.average_receipts * 10) / 10,
      pollPerGroup: Math.round(tools.average_polls * 10) / 10,
      lotteryPerGroup: Math.round(tools.average_lucky_draws * 10) / 10,
    },
    tokenPremium: {
      walletBalanceTokens: wallets.remaining_tokens,
      bestSellingPackageTitle,
      bestSellingPackageCount: bestPkg?.sales ?? 0,
      bestSellingPackageSublabel,
      avgPremiumPurchaseLabel,
      avgPremiumStorageLabel,
    },
    health: {
      openReports: reports.open,
      avgResponseHours: reports.average_response_hours ?? 0,
      avgResponseHoursLabel,
    },
  };
}

function mapRankingRows(
  rows: AdminRankingsDataDto['statistics']['token_buyers'],
  formatValue: (value: number) => string,
): TopListItem[] {
  return rows.map((row, index) => ({
    rank: index + 1,
    name: row.name,
    valueLabel: formatValue(row.value),
  }));
}

export function mapRankingsDto(dto: AdminRankingsDataDto): TopListsStats {
  const { statistics } = dto;
  return {
    tokenBuyers: mapRankingRows(
      statistics.token_buyers,
      (val) => `${formatNumber(val)} توکن`,
    ),
    largestGroups: mapRankingRows(
      statistics.group_sizes,
      (val) => `${formatNumber(val)} نفر`,
    ),
    topTokenConsumers: mapRankingRows(
      statistics.premium_spend,
      (val) => `${formatNumber(val)} توکن`,
    ),
    topStorageGroups: mapRankingRows(
      statistics.group_storage,
      (val) => `${formatDecimalFa(bytesToMib(val))} مگابایت`,
    ),
    longestTrips: mapRankingRows(
      statistics.longest_trips,
      (val) => `${formatNumber(val)} روز`,
    ),
  };
}

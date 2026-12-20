export type StatsTimeRange = 'week' | 'month' | 'year' | 'all';

export interface GrowthPoint {
  label: string;
  value: number;
}

export interface RangePerformanceStats {
  newUsers: number;
  newUsersSublabel: string;
  createdGroups: number;
  createdGroupsSublabel: string;
  tokensSold: number;
  tokensSoldRevenueToman: number;
  premiumTokenSpent: number;
  premiumTokenSpentSublabel: string;
  growthSeries: GrowthPoint[];
}

export interface UsersOverviewStats {
  totalUsers: number;
  activeUsers: number;
  activeUsersPct: number;
  tokenBuyers: number;
  tokenBuyersPct: number;
  usersWithoutGroup: number;
  usersWithoutGroupPct: number;
  blockedUsers: number;
  blockedUsersPct: number;
  completeProfiles: number;
  completeProfilesPct: number;
}

export interface DonutSegment {
  label: string;
  value: number;
  percentage: number;
  color: string;
}

export interface GroupsOverviewStats {
  totalGroups: number;
  statusSegments: DonutSegment[];
  planSegments: DonutSegment[];
  avgMembers: number;
  avgLifetimeDays: number;
  avgCostToman: number;
  avgStorageMb: number;
  inactive7Days: number;
  inactive7DaysPct: number;
}

export interface ToolsUsageStats {
  dongPerGroup: number;
  receiptPerGroup: number;
  pollPerGroup: number;
  lotteryPerGroup: number;
}

export interface TokenPremiumStats {
  walletBalanceTokens: number;
  bestSellingPackageTitle: string;
  bestSellingPackageCount: number;
  bestSellingPackageSublabel?: string;
  avgPremiumPurchaseLabel: string;
  avgPremiumStorageLabel: string;
}

export interface TopListItem {
  rank: number;
  name: string;
  valueLabel: string;
}

export interface TopListsStats {
  tokenBuyers: TopListItem[];
  largestGroups: TopListItem[];
  topTokenConsumers: TopListItem[];
  topStorageGroups: TopListItem[];
  longestTrips: TopListItem[];
}

export interface SystemHealthStats {
  openReports: number;
  avgResponseHours: number;
  avgResponseHoursLabel?: string;
}

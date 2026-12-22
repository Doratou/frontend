import { useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  AlertTriangle,
  BarChart2,
  Calculator,
  ChartLine,
  CheckCircle2,
  Clock,
  Coins,
  Crown,
  Flag,
  HardDrive,
  LayoutGrid,
  LoaderPinwheel,
  Lock,
  PauseCircle,
  ReceiptText,
  RefreshCw,
  TrendingUp,
  User,
  Users,
  UsersRound,
  Wallet,
} from 'lucide-react';
import {
  SegmentedSwitch,
  type SegmentedOption,
} from '@/components/custom/segmented-switch';
import { Button } from '@/components/ui/button';
import {
  useAdminOverviewStats,
  useAdminPerformanceStats,
  useAdminRankingsStats,
} from '@/features/admin-stats/api/admin-stats-api';
import { AdminStatsSkeleton } from '@/features/admin-stats/components/AdminStatsSkeleton';
import { GroupDonutChart } from '@/features/admin-stats/components/GroupDonutChart';
import { StatKpiCard } from '@/features/admin-stats/components/StatKpiCard';
import { StatsSectionCard } from '@/features/admin-stats/components/StatsSectionCard';
import { TopListCard } from '@/features/admin-stats/components/TopListCard';
import { UserGrowthChart } from '@/features/admin-stats/components/UserGrowthChart';
import type { StatsTimeRange } from '@/features/admin-stats/types';
import { ApiError } from '@/lib/api/error';
import { formatNumber, toPersianDigits } from '@/utils/format';

const RANGE_OPTIONS: readonly SegmentedOption<StatsTimeRange>[] = [
  { id: 'week', label: 'هفته' },
  { id: 'month', label: 'ماه' },
  { id: 'year', label: 'سال' },
  { id: 'all', label: 'کل' },
];

function formatDecimalPersian(value: number): string {
  return toPersianDigits(String(value).replace('.', '/'));
}

function getStatsErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return 'برای مشاهده‌ی آمار سامانه باید با حساب ادمین وارد شوید.';
    }
    if (error.status === 403) {
      return 'شما دسترسی لازم (نقش ADMIN) برای مشاهده‌ی این بخش را ندارید.';
    }
    if (error.status === 503) {
      return 'سرویس آمار موقتاً در دسترس نیست. لطفاً چند لحظه بعد دوباره تلاش کنید.';
    }
  }
  return 'دریافت آمار سامانه با خطا مواجه شد. لطفاً دوباره تلاش کنید.';
}

export function Component() {
  const [range, setRange] = useState<StatsTimeRange>('month');
  const [searchParams] = useSearchParams();
  const forceLoading = searchParams.get('loading') === '1';

  const performanceQuery = useAdminPerformanceStats(range, !forceLoading);
  const overviewQuery = useAdminOverviewStats(!forceLoading);
  const rankingsQuery = useAdminRankingsStats(!forceLoading);

  const isInitialLoading =
    forceLoading ||
    performanceQuery.isPending ||
    overviewQuery.isPending ||
    rankingsQuery.isPending;

  if (isInitialLoading) {
    return <AdminStatsSkeleton />;
  }

  const firstError =
    performanceQuery.error ?? overviewQuery.error ?? rankingsQuery.error;

  if (
    firstError ||
    !performanceQuery.data ||
    !overviewQuery.data ||
    !rankingsQuery.data
  ) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-center rounded-2xl border border-danger-20 bg-white p-6 text-center shadow-sm">
        <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-danger-10 text-danger-40">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </div>
        <h2 className="text-base font-bold text-primary-80">
          خطا در دریافت آمار سامانه
        </h2>
        <p className="mt-1.5 text-sm font-medium text-neutral-60">
          {getStatsErrorMessage(firstError)}
        </p>
        <Button
          type="button"
          variant="outline"
          size="md"
          className="mt-4 gap-1.5"
          onClick={() => {
            void performanceQuery.refetch();
            void overviewQuery.refetch();
            void rankingsQuery.refetch();
          }}
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          تلاش مجدد
        </Button>
      </div>
    );
  }

  const rangeStats = performanceQuery.data;
  const { users, groups, tools, tokenPremium, health } = overviewQuery.data;
  const topLists = rankingsQuery.data;

  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-3 pb-4 xl:grid-cols-12">
      {/* 1. عملکرد در بازه انتخابی */}
      <StatsSectionCard
        className="xl:col-span-12"
        title="عملکرد در بازه انتخابی"
        subtitle="فیلتر زمان فقط روی همین کادر اثر دارد"
        icon={ChartLine}
        action={
          <SegmentedSwitch
            options={RANGE_OPTIONS}
            value={range}
            onChange={setRange}
            size="sm"
            mobileLayout="fill"
            tone="primary"
            ariaLabel="بازه زمانی آمار"
            className="w-full md:w-auto"
          />
        }
      >
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <StatKpiCard
            label="کاربران جدید"
            value={formatNumber(rangeStats.newUsers)}
            sublabel={rangeStats.newUsersSublabel}
            tone="primary"
            icon={Users}
          />
          <StatKpiCard
            label="اکیپ‌های ساخته‌شده"
            value={formatNumber(rangeStats.createdGroups)}
            sublabel={rangeStats.createdGroupsSublabel}
            tone="primary"
            icon={UsersRound}
          />
          <StatKpiCard
            label="توکن فروخته‌شده"
            value={formatNumber(rangeStats.tokensSold)}
            sublabel={`${formatNumber(rangeStats.tokensSoldRevenueToman)} تومان`}
            tone="accent"
            icon={Coins}
          />
          <StatKpiCard
            label="مصرف برای پرمیوم"
            value={formatNumber(rangeStats.premiumTokenSpent)}
            sublabel={rangeStats.premiumTokenSpentSublabel}
            tone="accent"
            icon={Crown}
          />
        </div>

        <UserGrowthChart data={rangeStats.growthSeries} />
      </StatsSectionCard>

      {/* 2. کاربران */}
      <StatsSectionCard
        className="xl:col-span-12"
        title="کاربران"
        subtitle="وضعیت کنونی"
        icon={Users}
      >
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3">
          <StatKpiCard
            label="کل کاربران"
            value={formatNumber(users.totalUsers)}
            sublabel="از ابتدا"
            icon={User}
          />
          <StatKpiCard
            label="کاربران فعال"
            value={formatNumber(users.activeUsers)}
            sublabel={`${toPersianDigits(users.activeUsersPct)}٪ · ۳۰ روز اخیر`}
            ringPct={users.activeUsersPct}
            ringTone="primary"
          />
          <StatKpiCard
            label="خریداران توکن"
            value={formatNumber(users.tokenBuyers)}
            sublabel={`${toPersianDigits(users.tokenBuyersPct)}٪ کل کاربران`}
            ringPct={users.tokenBuyersPct}
            ringTone="primary"
          />
          <StatKpiCard
            label="پروفایل کامل"
            value={formatNumber(users.completeProfiles)}
            sublabel={`${toPersianDigits(users.completeProfilesPct)}٪ کل کاربران`}
            labelIcon={CheckCircle2}
            ringPct={users.completeProfilesPct}
            ringTone="secondary"
          />
          <StatKpiCard
            label="مسدودشده"
            value={formatNumber(users.blockedUsers)}
            sublabel={`${toPersianDigits(users.blockedUsersPct)}٪ کل کاربران`}
            tone="danger"
            icon={Lock}
          />
          <StatKpiCard
            label="بدون هیچ اکیپ"
            value={formatNumber(users.usersWithoutGroup)}
            sublabel={`${toPersianDigits(users.usersWithoutGroupPct)}٪ کل کاربران`}
            tone="warning"
            icon={AlertTriangle}
          />
        </div>
      </StatsSectionCard>

      {/* 4. استفاده از ابزارها */}
      <StatsSectionCard
        className="xl:col-span-12"
        title="استفاده از ابزارها"
        subtitle="میانگین هر اکیپ"
        icon={LayoutGrid}
      >
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <StatKpiCard
            label="دنگ"
            value={formatDecimalPersian(tools.dongPerGroup)}
            sublabel="هزینه"
            icon={Calculator}
          />
          <StatKpiCard
            label="رسید"
            value={formatDecimalPersian(tools.receiptPerGroup)}
            sublabel="رسید"
            icon={ReceiptText}
          />
          <StatKpiCard
            label="نظرسنجی"
            value={formatDecimalPersian(tools.pollPerGroup)}
            sublabel="نظرسنجی"
            icon={BarChart2}
          />
          <StatKpiCard
            label="قرعه‌کشی"
            value={formatDecimalPersian(tools.lotteryPerGroup)}
            sublabel="قرعه‌کشی"
            icon={LoaderPinwheel}
          />
        </div>
      </StatsSectionCard>

      {/* 3. اکیپ‌ها */}
      <StatsSectionCard
        className="xl:col-span-12"
        title="اکیپ‌ها"
        subtitle="وضعیت کنونی"
        icon={UsersRound}
      >
        <div className="flex flex-col gap-2.5">
          <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
            <GroupDonutChart
              title="وضعیت اکیپ‌ها"
              total={groups.totalGroups}
              segments={groups.statusSegments}
            />
            <GroupDonutChart
              title="پرمیوم در برابر عادی"
              total={groups.totalGroups}
              segments={groups.planSegments}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-5">
            <StatKpiCard
              label="میانگین اعضا"
              value={`${formatDecimalPersian(groups.avgMembers)} نفر`}
              sublabel="در هر اکیپ"
              icon={Users}
            />
            <StatKpiCard
              label="میانگین عمر اکیپ"
              value={`${formatNumber(groups.avgLifetimeDays)} روز`}
              sublabel="از ساخت تا آرشیو"
              icon={Clock}
            />
            <StatKpiCard
              label="میانگین هزینه"
              value={`${formatNumber(groups.avgCostToman)} تومان`}
              sublabel="مجموع هزینه‌ی هر اکیپ"
              icon={Wallet}
            />
            <StatKpiCard
              label="میانگین فضای مصرفی"
              value={`${formatNumber(groups.avgStorageMb)} مگابایت`}
              sublabel="در هر اکیپ"
              icon={HardDrive}
            />
            <StatKpiCard
              className="col-span-2 lg:col-span-1"
              label="بدون فعالیت (۷ روز)"
              value={formatNumber(groups.inactive7Days)}
              sublabel={`${toPersianDigits(groups.inactive7DaysPct)}٪ اکیپ‌های فعال`}
              icon={PauseCircle}
              tone="accent"
            />
          </div>
        </div>
      </StatsSectionCard>

      {/* 5. توکن و پرمیوم */}
      <StatsSectionCard
        className="xl:col-span-7"
        title="توکن و پرمیوم"
        subtitle="وضعیت کنونی"
        icon={Coins}
      >
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <StatKpiCard
            label="مانده در کیف پول‌ها"
            value={formatNumber(tokenPremium.walletBalanceTokens)}
            sublabel="توکن"
            tone="accent"
            icon={Wallet}
          />
          <StatKpiCard
            label="پرفروش‌ترین بسته"
            value={tokenPremium.bestSellingPackageTitle}
            sublabel={
              tokenPremium.bestSellingPackageSublabel ??
              `${formatNumber(tokenPremium.bestSellingPackageCount)} بار فروش`
            }
            tone="accent"
            icon={Coins}
          />
          <StatKpiCard
            className="col-span-2 sm:col-span-1"
            label="میانگین خرید پرمیوم"
            value={tokenPremium.avgPremiumPurchaseLabel}
            sublabel={tokenPremium.avgPremiumStorageLabel}
            tone="accent"
            icon={Crown}
          />
        </div>
      </StatsSectionCard>

      {/* 7. سلامت سامانه */}
      <StatsSectionCard
        className="xl:col-span-5"
        title="سلامت سامانه"
        subtitle="وضعیت کنونی"
        icon={Flag}
      >
        <div className="grid grid-cols-2 gap-2.5">
          <StatKpiCard
            label="گزارش‌های باز"
            value={formatNumber(health.openReports)}
            sublabel="در انتظار پاسخ"
            icon={Flag}
          />
          <StatKpiCard
            label="میانگین زمان پاسخ"
            value={
              health.avgResponseHoursLabel ??
              `${formatNumber(health.avgResponseHours)} ساعت`
            }
            sublabel="به گزارش کاربران"
            icon={Clock}
          />
        </div>
      </StatsSectionCard>

      {/* 6. ترین‌ها */}
      <StatsSectionCard
        className="xl:col-span-12"
        title="ترین‌ها"
        subtitle="از ابتدا تا امروز · ۵ مورد اول"
        icon={TrendingUp}
      >
        <div className="flex flex-col gap-2.5">
          <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-3">
            <TopListCard title="خریداران توکن" items={topLists.tokenBuyers} />
            <TopListCard
              title="پرجمعیت‌ترین اکیپ‌ها"
              items={topLists.largestGroups}
            />
            <TopListCard
              title="بیشترین مصرف توکن"
              items={topLists.topTokenConsumers}
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
            <TopListCard
              title="بیشترین حجم مصرفی (مگابایت)"
              items={topLists.topStorageGroups}
            />
            <TopListCard
              title="طولانی‌ترین سفرها"
              items={topLists.longestTrips}
            />
          </div>
        </div>
      </StatsSectionCard>
    </div>
  );
}

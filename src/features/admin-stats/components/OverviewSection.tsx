import {
  AlertTriangle,
  BarChart2,
  Calculator,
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
  User,
  Users,
  UsersRound,
  Wallet,
} from 'lucide-react';
import { formatNumber, toPersianDigits } from '@/utils/format';
import { useAdminOverviewStats } from '../hooks/use-admin-stats';
import { GroupDonutChart } from './GroupDonutChart';
import { StatKpiCard } from './StatKpiCard';
import { AdminSectionCard } from '@/components/custom/admin-section-card';
import { StatsQueryFallback } from './StatsQueryFallback';

function formatDecimalPersian(value: number): string {
  return toPersianDigits(String(value).replace('.', '/'));
}

export function OverviewSection() {
  const query = useAdminOverviewStats();
  if (!query.data) {
    return (
      <div className="xl:col-span-12">
        <StatsQueryFallback query={query} />
      </div>
    );
  }

  const { users, groups, tools, tokenPremium, health } = query.data;
  return (
    <>
      <AdminSectionCard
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
      </AdminSectionCard>

      <AdminSectionCard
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
      </AdminSectionCard>

      <AdminSectionCard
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
      </AdminSectionCard>

      <AdminSectionCard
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
            sublabel={tokenPremium.bestSellingPackageSublabel}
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
      </AdminSectionCard>

      <AdminSectionCard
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
            value={health.avgResponseHoursLabel}
            sublabel="به گزارش کاربران"
            icon={Clock}
          />
        </div>
      </AdminSectionCard>
    </>
  );
}

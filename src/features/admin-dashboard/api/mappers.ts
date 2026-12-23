import { formatNumber, toPersianDigits } from '@/utils/format';
import type {
  DashboardChartPeriod,
  DashboardChartSeries,
  DashboardKpiItem,
  LatestGroupItem,
  NewUsersBarPoint,
  PendingTicketItem,
} from '../types';
import type {
  AdminGroupsListDto,
  AdminReportsListDto,
  DashboardOverviewDto,
  DashboardPerformanceDto,
} from './contracts';

const TEHRAN_TZ = 'Asia/Tehran';

const WEEKDAY_FORMATTER = new Intl.DateTimeFormat('fa-IR', {
  weekday: 'long',
  timeZone: TEHRAN_TZ,
});

const MONTH_FORMATTER = new Intl.DateTimeFormat('fa-IR', {
  month: 'numeric',
  timeZone: TEHRAN_TZ,
});

const TIME_FORMATTER = new Intl.DateTimeFormat('fa-IR', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: TEHRAN_TZ,
});

const REASON_LABELS: Record<string, string> = {
  SPAM: 'هرزنامه',
  HARASSMENT: 'آزار و اذیت',
  INAPPROPRIATE_CONTENT: 'محتوای نامناسب',
  FRAUD: 'کلاهبرداری',
  PRIVACY_VIOLATION: 'نقض حریم خصوصی',
  OTHER: 'سایر موارد',
};

function parseApiDate(value: string): Date | null {
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T12:00:00Z`
    : value;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatTehranTime(isoDate: string): string {
  const parsed = parseApiDate(isoDate);
  if (!parsed) return '—';
  return TIME_FORMATTER.format(parsed);
}

function formatWeekday(dateStr: string): string {
  const parsed = parseApiDate(dateStr);
  if (!parsed) return toPersianDigits(dateStr);
  return WEEKDAY_FORMATTER.format(parsed);
}

function formatMonth(dateStr: string): string {
  const parsed = parseApiDate(dateStr);
  if (!parsed) return toPersianDigits(dateStr);
  return MONTH_FORMATTER.format(parsed);
}

function truncateText(text: string, maxLength = 42): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength - 1)}…`;
}

export function mapDashboardKpis(params: {
  overview: DashboardOverviewDto;
  monthlyPerformance: DashboardPerformanceDto;
  pendingTicketsCount: number;
}): DashboardKpiItem[] {
  const { overview, monthlyPerformance, pendingTicketsCount } = params;
  const { users, groups } = overview.statistics;
  const { new_users: newUsersMonth, tokens_sold: tokensSoldMonth } =
    monthlyPerformance.statistics;

  return [
    {
      id: 'total-users',
      label: 'کل کاربران',
      value: users.total,
      sublabel: `${formatNumber(newUsersMonth)} کاربر جدید در این ماه`,
      tone: 'primary',
    },
    {
      id: 'active-groups',
      label: 'اکیپ‌های فعال',
      value: groups.active,
      sublabel: `از ${formatNumber(groups.total)} اکیپ`,
      tone: 'primary',
    },
    {
      id: 'pending-tickets',
      label: 'تیکت‌های در انتظار',
      value: pendingTicketsCount,
      sublabel: 'منتظر پاسخ شما',
      tone: 'accent',
    },
    {
      id: 'tokens-sold',
      label: 'توکن فروخته‌شده',
      value: tokensSoldMonth,
      sublabel: 'در این ماه',
      tone: 'accent',
    },
  ];
}

export function mapPendingTickets(
  dto: AdminReportsListDto,
): PendingTicketItem[] {
  return dto.items.map((item) => {
    const reasonText =
      item.report_type === 'TECHNICAL'
        ? 'باگ سامانه'
        : (REASON_LABELS[item.reason] ?? 'گزارش');

    const reporterName = item.reporter_user?.name?.trim() || 'کاربر';
    let subtitle: string;

    if (item.report_type === 'USER' && item.reported_user?.name?.trim()) {
      subtitle = `${reporterName} ← ${item.reported_user.name.trim()}`;
    } else if (
      item.report_type === 'GROUP' &&
      item.reported_group?.title?.trim()
    ) {
      subtitle = `${reporterName} ← اکیپ ${item.reported_group.title.trim()}`;
    } else if (item.description?.trim()) {
      subtitle = `${reporterName} · ${truncateText(item.description)}`;
    } else {
      subtitle = reporterName;
    }

    return {
      id: item.id,
      title: `تیکت ${toPersianDigits(item.id)} · ${reasonText}`,
      subtitle,
      time: formatTehranTime(item.created_at),
      statusLabel: 'در انتظار بررسی',
    };
  });
}

export function mapLatestGroups(dto: AdminGroupsListDto): LatestGroupItem[] {
  return dto.items.map((item) => ({
    id: item.id,
    name: item.title,
    ownerName: item.owner_name?.trim() || 'کاربر',
    memberCount: item.member_count,
  }));
}

export function mapPerformanceToBarSeries(
  period: DashboardChartPeriod,
  dto: DashboardPerformanceDto,
): DashboardChartSeries {
  const series = dto.statistics.user_growth;

  if (period === 'weekly') {
    const points: NewUsersBarPoint[] = series
      .slice(-7)
      .reverse()
      .map((point, index) => ({
        label: formatWeekday(point.date),
        value: point.count,
        highlighted: index === 0,
      }));
    return {
      subtitle: 'هر ستون یک روز · ۷ روز اخیر',
      tooltipUnit: 'کاربر جدید',
      points,
    };
  }

  if (period === 'yearly') {
    const points: NewUsersBarPoint[] = series
      .slice(-12)
      .reverse()
      .map((point, index) => ({
        label: formatMonth(point.date),
        value: point.count,
        highlighted: index === 0,
      }));
    return {
      subtitle: 'هر ستون یک ماه · سال اخیر',
      tooltipUnit: 'کاربر جدید',
      points,
    };
  }

  // Monthly: group the latest 28 daily points into exactly 4 weekly buckets (newest week first -> index 0 on the right).
  const chronological = series.slice(-28);
  const weekBuckets: number[] = [];
  for (let i = chronological.length; i > 0; i -= 7) {
    const slice = chronological.slice(Math.max(0, i - 7), i);
    const sum = slice.reduce((acc, pt) => acc + pt.count, 0);
    weekBuckets.push(sum);
  }
  const totalWeeks = weekBuckets.length;
  const points: NewUsersBarPoint[] = weekBuckets.map((value, index) => ({
    label: `هفته ${toPersianDigits(totalWeeks - index)}`,
    value,
    highlighted: index === 0,
  }));

  return {
    subtitle: 'هر ستون یک هفته · ماه جاری',
    tooltipUnit: 'کاربر جدید',
    points,
  };
}

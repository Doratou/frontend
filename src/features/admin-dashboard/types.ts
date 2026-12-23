export type DashboardChartPeriod = 'weekly' | 'monthly' | 'yearly';

export interface DashboardKpiItem {
  id: string;
  label: string;
  value: number;
  sublabel: string;
  tone: 'primary' | 'accent';
}

export interface PendingTicketItem {
  id: number;
  title: string;
  subtitle: string;
  time: string;
  statusLabel: string;
}

export interface NewUsersBarPoint {
  label: string;
  value: number;
  highlighted?: boolean;
}

export interface DashboardChartSeries {
  subtitle: string;
  tooltipUnit: string;
  points: NewUsersBarPoint[];
}

export interface LatestGroupItem {
  id: number;
  name: string;
  ownerName: string;
  memberCount: number;
}

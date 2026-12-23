import { z } from 'zod';

export const dashboardOverviewSchema = z.object({
  calculated_at: z.string(),
  statistics: z.object({
    users: z.object({
      total: z.number().int().nonnegative(),
    }),
    groups: z.object({
      total: z.number().int().nonnegative(),
      active: z.number().int().nonnegative(),
    }),
    reports: z.object({
      open: z.number().int().nonnegative(),
    }),
  }),
});

export const dashboardPerformancePeriodSchema = z.enum([
  'week',
  'month',
  'year',
]);

export const dashboardPerformanceSchema = z.object({
  calculated_at: z.string(),
  statistics: z.object({
    period: dashboardPerformancePeriodSchema,
    bucket: z.enum(['day', 'month']),
    new_users: z.number().int().nonnegative(),
    tokens_sold: z.number().int().nonnegative(),
    user_growth: z.array(
      z.object({
        date: z.string(),
        count: z.number().int().nonnegative(),
      }),
    ),
  }),
});

export const adminReportStatsSchema = z.object({
  total_reports: z.number().int().nonnegative(),
  by_status: z.object({
    PENDING: z.number().int().nonnegative(),
    RESOLVED: z.number().int().nonnegative(),
  }),
});

const reportActorSchema = z.object({
  id: z.number().int(),
  name: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
});

const reportGroupSchema = z.object({
  id: z.number().int(),
  title: z.string().nullable().optional(),
  status: z.string().nullable().optional(),
});

export const adminReportItemDtoSchema = z.object({
  id: z.number().int(),
  report_type: z.enum(['USER', 'GROUP', 'TECHNICAL']).nullable().optional(),
  reason: z.string(),
  description: z.string().nullable().optional(),
  status: z.string(),
  created_at: z.string(),
  reporter_user: reportActorSchema.nullable().optional(),
  reported_user: reportActorSchema.nullable().optional(),
  reported_group: reportGroupSchema.nullable().optional(),
});

export const adminReportsListSchema = z.object({
  items: z.array(adminReportItemDtoSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().nonnegative(),
  limit: z.number().int().nonnegative(),
  total_pages: z.number().int().nonnegative(),
});

export const adminGroupListItemDtoSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  owner_name: z.string().nullable().optional(),
  member_count: z.number().int().nonnegative(),
  status: z.string(),
  created_at: z.string(),
});

export const adminGroupsListSchema = z.object({
  items: z.array(adminGroupListItemDtoSchema),
  counts: z.object({
    all: z.number().int().nonnegative(),
    active: z.number().int().nonnegative(),
    settling: z.number().int().nonnegative(),
    closed: z.number().int().nonnegative(),
  }),
  pagination: z.object({
    page: z.number().int().nonnegative(),
    limit: z.number().int().nonnegative(),
    total: z.number().int().nonnegative(),
  }),
});

export type DashboardOverviewDto = z.output<typeof dashboardOverviewSchema>;
export type DashboardPerformanceDto = z.output<
  typeof dashboardPerformanceSchema
>;
export type AdminReportStatsDto = z.output<typeof adminReportStatsSchema>;
export type AdminReportsListDto = z.output<typeof adminReportsListSchema>;
export type AdminGroupsListDto = z.output<typeof adminGroupsListSchema>;

import { useEffect, useMemo, useRef, useState } from 'react';
import * as echarts from 'echarts/core';
import { BarChart, type BarSeriesOption } from 'echarts/charts';
import {
  GridComponent,
  TooltipComponent,
  type GridComponentOption,
  type TooltipComponentOption,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { ChartLine } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import {
  SegmentedSwitch,
  type SegmentedOption,
} from '@/components/custom/segmented-switch';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { DashboardChartPeriod, DashboardChartSeries } from '../types';
import { AdminSectionCard } from '@/components/custom/admin-section-card';

echarts.use([BarChart, GridComponent, TooltipComponent, CanvasRenderer]);

type ChartOption = echarts.ComposeOption<
  BarSeriesOption | GridComponentOption | TooltipComponentOption
>;

const PERIOD_OPTIONS: readonly SegmentedOption<DashboardChartPeriod>[] = [
  { id: 'weekly', label: 'هفتگی' },
  { id: 'monthly', label: 'ماهانه' },
  { id: 'yearly', label: 'سالانه' },
];

function extractNumericValue(raw: unknown): number {
  if (typeof raw === 'number') return raw;
  if (typeof raw === 'object' && raw !== null && 'value' in raw) {
    const val = (raw as { value?: unknown }).value;
    if (typeof val === 'number') return val;
  }
  return 0;
}

export interface NewUsersBarChartCardProps {
  period: DashboardChartPeriod;
  onPeriodChange: (period: DashboardChartPeriod) => void;
  series: DashboardChartSeries;
  isFetching?: boolean;
  className?: string;
}

export function NewUsersBarChartCard({
  period,
  onPeriodChange,
  series,
  isFetching = false,
  className,
}: NewUsersBarChartCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [isNarrow, setIsNarrow] = useState(false);

  const total = useMemo(
    () => series.points.reduce((sum, pt) => sum + pt.value, 0),
    [series],
  );

  const option = useMemo<ChartOption>(() => {
    const labels = series.points.map((point) => point.label);
    const barCount = series.points.length;
    const barMaxWidth = barCount <= 4 ? 42 : barCount <= 7 ? 28 : 18;
    const maxVal = Math.max(...series.points.map((pt) => pt.value), 1);
    const yAxisMax = Math.max(5, Math.ceil((maxVal * 1.2) / 5) * 5);
    const shouldRotateLabels = period === 'weekly' && isNarrow;

    const seriesData = series.points.map((point) => ({
      value: point.value,
      itemStyle: {
        color: point.highlighted
          ? new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#5650b0' },
              { offset: 1, color: '#8a84e2' },
            ])
          : new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#9e97ea' },
              { offset: 1, color: '#d7d3fa' },
            ]),
        borderRadius: [8, 8, 2, 2],
      },
      emphasis: {
        itemStyle: {
          color: '#463f9e',
        },
      },
    }));

    return {
      animation: !shouldReduceMotion,
      animationDuration: 420,
      grid: {
        top: 28,
        right: 10,
        bottom: shouldRotateLabels ? 48 : 30,
        left: 34,
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
          shadowStyle: {
            color: 'rgba(119, 113, 217, 0.08)',
          },
        },
        backgroundColor: '#231f5e',
        borderColor: '#5650b0',
        borderWidth: 1,
        padding: [8, 12],
        textStyle: {
          color: '#fcfcff',
          fontFamily: 'IRANYekan, Vazirmatn, Tahoma, sans-serif',
          fontSize: 12,
        },
        formatter: (params) => {
          const item = Array.isArray(params) ? params[0] : params;
          if (!item) return '';
          const val = extractNumericValue(item.value);
          const sharePct = total > 0 ? Math.round((val / total) * 100) : 0;
          return `<div dir="rtl" style="text-align:right;line-height:1.6">
            <div style="font-weight:700;margin-bottom:2px">${String(item.name ?? '')}</div>
            <div>${formatNumber(val)} ${series.tooltipUnit}</div>
            <div style="color:#c8c5f2;font-size:11px">سهم از بازه: ${toPersianDigits(sharePct)}٪</div>
          </div>`;
        },
      },
      xAxis: {
        type: 'category',
        inverse: true,
        data: labels,
        axisLine: {
          show: true,
          lineStyle: { color: '#dcd9f5', width: 1 },
        },
        axisTick: { show: false },
        axisLabel: {
          color: '#6b6d8a',
          fontSize: shouldRotateLabels ? 10 : 11,
          interval: 0,
          rotate: shouldRotateLabels ? 35 : 0,
          fontFamily: 'IRANYekan, Vazirmatn, Tahoma, sans-serif',
          margin: 10,
        },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: yAxisMax,
        splitNumber: 4,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: {
          show: true,
          lineStyle: {
            color: '#ebe9fa',
            type: 'dashed',
          },
        },
        axisLabel: {
          color: '#8587a4',
          fontSize: 11,
          fontFamily: 'IRANYekan, Vazirmatn, Tahoma, sans-serif',
          formatter: (value: number) => toPersianDigits(value),
        },
      },
      series: [
        {
          name: 'کاربران جدید',
          type: 'bar',
          data: seriesData,
          barMaxWidth,
          label: {
            show: barCount <= 12,
            position: 'top',
            distance: 5,
            color: '#231f5e',
            fontWeight: 700,
            fontSize: barCount > 7 ? 10 : 11,
            fontFamily: 'IRANYekan, Vazirmatn, Tahoma, sans-serif',
            formatter: (params) =>
              toPersianDigits(extractNumericValue(params.value)),
          },
        },
      ],
    };
  }, [isNarrow, period, series, shouldReduceMotion, total]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    setIsNarrow(el.clientWidth > 0 && el.clientWidth < 460);

    const instance = echarts.init(el, undefined, { renderer: 'canvas' });
    chartRef.current = instance;
    instance.setOption(option, true);

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? el.clientWidth;
      if (width > 0) {
        setIsNarrow(width < 460);
      }
      instance.resize();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      instance.dispose();
      chartRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [series.points.length === 0]);

  useEffect(() => {
    const instance = chartRef.current;
    if (!instance || series.points.length === 0) return;
    instance.setOption(option, true);
    instance.resize();
  }, [option, series.points.length]);

  return (
    <AdminSectionCard
      title="کاربران جدید"
      subtitle={series.subtitle}
      icon={ChartLine}
      className={className}
      action={
        <SegmentedSwitch
          options={PERIOD_OPTIONS}
          value={period}
          onChange={onPeriodChange}
          size="sm"
          mobileLayout="fill"
          tone="primary"
          ariaLabel="بازه زمانی نمودار کاربران جدید"
          className="w-full md:w-auto"
        />
      }
    >
      {series.points.length === 0 ? (
        <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-primary-20 bg-primary-10/30 text-sm font-medium text-neutral-50 md:h-64">
          داده‌ای برای نمایش در این بازه وجود ندارد.
        </div>
      ) : (
        <div
          ref={containerRef}
          role="img"
          aria-label={`نمودار ستونی کاربران جدید (${series.subtitle})`}
          className={`h-60 w-full min-w-0 transition-opacity duration-200 md:h-68 ${isFetching ? 'opacity-65' : 'opacity-100'}`}
        />
      )}
    </AdminSectionCard>
  );
}

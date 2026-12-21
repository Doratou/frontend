import { useEffect, useMemo, useRef } from 'react';
import * as echarts from 'echarts/core';
import { LineChart, type LineSeriesOption } from 'echarts/charts';
import {
  GridComponent,
  TooltipComponent,
  type GridComponentOption,
  type TooltipComponentOption,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { TrendingUp } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { GrowthPoint } from '../types';

echarts.use([LineChart, GridComponent, TooltipComponent, CanvasRenderer]);

type ChartOption = echarts.ComposeOption<
  LineSeriesOption | GridComponentOption | TooltipComponentOption
>;

export interface UserGrowthChartProps {
  data: GrowthPoint[];
}

export function UserGrowthChart({ data }: UserGrowthChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const instance = echarts.init(el, undefined, { renderer: 'canvas' });
    chartRef.current = instance;

    const observer = new ResizeObserver(() => {
      instance.resize();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      instance.dispose();
      chartRef.current = null;
    };
  }, []);

  const option = useMemo<ChartOption>(() => {
    const labels = data.map((point) => point.label);
    const values = data.map((point) => point.value);

    return {
      animation: !shouldReduceMotion,
      animationDuration: 420,
      grid: {
        top: 16,
        right: 16,
        bottom: 28,
        left: 36,
      },
      tooltip: {
        trigger: 'axis',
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
          const val = typeof item.value === 'number' ? item.value : 0;
          return `<div dir="rtl" style="text-align:right">
            <div style="font-weight:700;margin-bottom:2px">${String(item.name ?? '')}</div>
            <div>${formatNumber(val)} کاربر جدید</div>
          </div>`;
        },
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: labels,
        axisLine: {
          lineStyle: { color: '#e6e4fb' },
        },
        axisTick: { show: false },
        axisLabel: {
          color: '#8587a4',
          fontSize: 11,
          fontFamily: 'IRANYekan, Vazirmatn, Tahoma, sans-serif',
          margin: 10,
        },
      },
      yAxis: {
        type: 'value',
        min: 0,
        splitNumber: 5,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: {
          lineStyle: {
            color: '#efedfc',
            type: 'solid',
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
          type: 'line',
          data: values,
          smooth: false,
          symbol: 'circle',
          symbolSize: 7,
          showAllSymbol: true,
          itemStyle: {
            color: '#ffffff',
            borderColor: '#7771d9',
            borderWidth: 2,
          },
          emphasis: {
            scale: 1.3,
            itemStyle: {
              color: '#7771d9',
              borderColor: '#ffffff',
              borderWidth: 2,
            },
          },
          lineStyle: {
            color: '#7771d9',
            width: 2.2,
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(119, 113, 217, 0.22)' },
              { offset: 1, color: 'rgba(119, 113, 217, 0.02)' },
            ]),
          },
        },
      ],
    };
  }, [data, shouldReduceMotion]);

  useEffect(() => {
    chartRef.current?.setOption(option, true);
  }, [option]);

  return (
    <div className="mt-3 rounded-2xl border border-primary-20/70 bg-primary-10/25 p-3.5 sm:p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary-20/70 text-primary-60">
            <TrendingUp className="size-4" aria-hidden="true" />
          </div>
          <h3 className="text-right text-sm font-bold text-primary-80 md:text-base">
            رشد کاربران جدید
          </h3>
        </div>
        <span className="shrink-0 rounded-full border border-primary-20/70 bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-neutral-50">
          بر حسب نفر
        </span>
      </div>
      <div
        ref={containerRef}
        role="img"
        aria-label="نمودار رشد کاربران جدید"
        className="h-44 w-full md:h-48"
      />
    </div>
  );
}

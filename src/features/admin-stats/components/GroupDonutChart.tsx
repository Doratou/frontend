import { useEffect, useMemo, useRef } from 'react';
import * as echarts from 'echarts/core';
import { PieChart, type PieSeriesOption } from 'echarts/charts';
import {
  TooltipComponent,
  type TooltipComponentOption,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { useReducedMotion } from 'motion/react';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { DonutSegment } from '../types';

echarts.use([PieChart, TooltipComponent, CanvasRenderer]);

type DonutOption = echarts.ComposeOption<
  PieSeriesOption | TooltipComponentOption
>;

export interface GroupDonutChartProps {
  title: string;
  total: number;
  totalLabel?: string;
  segments: DonutSegment[];
}

export function GroupDonutChart({
  title,
  total,
  totalLabel = 'کل اکیپ‌ها',
  segments,
}: GroupDonutChartProps) {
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

  const option = useMemo<DonutOption>(
    () => ({
      animation: !shouldReduceMotion,
      animationDuration: 420,
      tooltip: {
        trigger: 'item',
        backgroundColor: '#231f5e',
        borderColor: '#5650b0',
        borderWidth: 1,
        padding: [6, 10],
        textStyle: {
          color: '#fcfcff',
          fontFamily: 'IRANYekan, Vazirmatn, Tahoma, sans-serif',
          fontSize: 12,
        },
        formatter: (params) => {
          const item = Array.isArray(params) ? params[0] : params;
          if (!item) return '';
          const value = typeof item.value === 'number' ? item.value : 0;
          const percent = typeof item.percent === 'number' ? item.percent : 0;
          return `<div dir="rtl" style="text-align:right">
            <span style="font-weight:700">${String(item.name ?? '')}:</span>
            <span>${formatNumber(value)} (${toPersianDigits(Math.round(percent))}٪)</span>
          </div>`;
        },
      },
      series: [
        {
          name: title,
          type: 'pie',
          radius: ['64%', '88%'],
          center: ['50%', '50%'],
          avoidLabelOverlap: false,
          label: { show: false },
          labelLine: { show: false },
          itemStyle: {
            borderColor: '#ffffff',
            borderWidth: 2,
          },
          data: segments.map((seg) => ({
            name: seg.label,
            value: seg.value,
            itemStyle: { color: seg.color },
          })),
        },
      ],
    }),
    [segments, shouldReduceMotion, title],
  );

  useEffect(() => {
    chartRef.current?.setOption(option, true);
  }, [option]);

  return (
    <div className="flex flex-row items-center justify-between gap-3 rounded-2xl border border-primary-20/70 bg-primary-10/40 p-3.5">
      <div className="min-w-0 flex-1">
        <h3 className="mb-2 text-right text-sm font-bold text-primary-80">
          {title}
        </h3>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {segments.map((seg) => (
            <li
              key={seg.label}
              className="flex items-center justify-between gap-2.5 rounded-xl bg-white/75 px-2.5 py-1 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="truncate font-semibold text-neutral-70">
                  {seg.label}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 tabular-nums">
                <span className="font-bold text-primary-80">
                  {formatNumber(seg.value)}
                </span>
                <span className="rounded-md bg-primary-10 px-1.5 py-0.5 text-[11px] font-semibold text-primary-60">
                  {toPersianDigits(seg.percentage)}٪
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative size-26 shrink-0">
        <div
          ref={containerRef}
          role="img"
          aria-label={`نمودار ${title}`}
          className="size-full"
        />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-extrabold text-primary-80 tabular-nums">
            {formatNumber(total)}
          </span>
          <span className="text-[10px] font-medium text-neutral-50">
            {totalLabel}
          </span>
        </div>
      </div>
    </div>
  );
}

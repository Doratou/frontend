import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import {
  GridComponent,
  MarkLineComponent,
  TooltipComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { Users } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useMediaQuery } from '@/hooks/use-media-query';
import type { DongMember } from '../types';
import { MobileDivergingBalances } from './balances-chart/MobileDivergingBalances';
import {
  buildMemberBalancesChartOption,
  type ChartOption,
} from './balances-chart/balance-chart-option';

echarts.use([
  BarChart,
  GridComponent,
  TooltipComponent,
  MarkLineComponent,
  CanvasRenderer,
]);

interface MemberBalancesChartProps {
  members: DongMember[];
  onViewReports: () => void;
}

export const MemberBalancesChart: React.FC<MemberBalancesChartProps> = ({
  members,
  onViewReports,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const [containerWidth, setContainerWidth] = useState(520);
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const isDesktop = useMediaQuery('(min-width: 640px)');
  const shouldReduceMotion = Boolean(useReducedMotion());

  const orderedMembers = useMemo(
    () =>
      [...members].sort((a, b) => {
        if (a.isCurrentUser !== b.isCurrentUser) {
          return a.isCurrentUser ? -1 : 1;
        }
        return b.balance - a.balance;
      }),
    [members],
  );

  const chartMembers = useMemo(
    () => [...orderedMembers].reverse(),
    [orderedMembers],
  );

  const chartHeight = Math.max(220, chartMembers.length * 46 + 38);

  useEffect(() => {
    if (!isDesktop) return;
    const el = containerRef.current;
    if (!el) return;

    const instance = echarts.init(el, undefined, {
      renderer: 'canvas',
    });
    chartRef.current = instance;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        setContainerWidth(entry.contentRect.width);
      }
      instance.resize();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      instance.dispose();
      chartRef.current = null;
    };
  }, [isDesktop, members.length]);

  const option = useMemo<ChartOption>(
    () =>
      buildMemberBalancesChartOption(
        chartMembers,
        containerWidth,
        shouldReduceMotion,
      ),
    [chartMembers, containerWidth, shouldReduceMotion],
  );

  useEffect(() => {
    const instance = chartRef.current;
    if (!instance) return;
    instance.setOption(option, true);
  }, [option]);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-secondary-20/70 bg-card p-3.5 shadow-xs sm:p-5 @4xl/overview:col-span-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
            <Users className="size-4" />
          </div>
          <h2 className="text-sm font-bold text-primary-80 sm:text-heading-6">
            تراز اعضا
          </h2>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2 text-[11px] font-medium text-neutral-60 sm:gap-2.5">
            <span className="inline-flex items-center gap-1">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-secondary-70"
              />
              طلبکار
            </span>
            <span className="inline-flex items-center gap-1">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-danger-40"
              />
              بدهکار
            </span>
          </div>

          <button
            type="button"
            onClick={onViewReports}
            className="cursor-pointer rounded-md px-1 py-0.5 text-xs font-bold text-secondary-80 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-caption sm:font-medium"
          >
            مشاهده گزارش
          </button>
        </div>
      </div>

      {members.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-10 text-caption text-neutral-60">
          هنوز عضوی در محاسبات تراز وجود ندارد.
        </div>
      ) : (
        <>
          {!isDesktop && (
            <MobileDivergingBalances
              members={orderedMembers}
              inspectedId={inspectedId}
              onToggleInspect={(id) =>
                setInspectedId((prev) => (prev === id ? null : id))
              }
              onViewReports={onViewReports}
            />
          )}

          {isDesktop && (
            <div
              ref={containerRef}
              style={{ height: `${chartHeight}px` }}
              className="w-full min-w-0"
              aria-label="نمودار تراز اعضای اکیپ"
            />
          )}
        </>
      )}
    </div>
  );
};

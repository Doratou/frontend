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
import { UserAvatar } from '@/components/custom/user-avatar';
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
  const [rowYById, setRowYById] = useState<Record<string, number>>({});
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

  const avatarSize = containerWidth < 400 ? 22 : 24;

  useEffect(() => {
    const instance = chartRef.current;
    if (!isDesktop || !instance) return;
    instance.setOption(option, true);

    const syncRowY = () => {
      const next: Record<string, number> = {};
      const isUnknownArray = (value: unknown): value is readonly unknown[] =>
        Array.isArray(value);
      for (let i = 0; i < chartMembers.length; i++) {
        const member = chartMembers[i];
        if (!member) continue;
        const px: unknown = instance.convertToPixel({ yAxisIndex: 0 }, i);
        const y = isUnknownArray(px) ? px[0] : px;
        if (typeof y === 'number' && Number.isFinite(y)) {
          next[member.id] = y;
        }
      }
      setRowYById(next);
    };

    const rafId = requestAnimationFrame(syncRowY);
    instance.on('finished', syncRowY);

    return () => {
      cancelAnimationFrame(rafId);
      instance.off('finished', syncRowY);
    };
  }, [isDesktop, option, chartMembers]);

  return (
    <div className="flex flex-col rounded-2xl border border-secondary-20/70 bg-card p-3.5 shadow-xs sm:max-h-[26rem] sm:p-5 @4xl/overview:col-span-6">
      <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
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
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pe-1">
              <div className="relative w-full min-w-0">
                <div
                  ref={containerRef}
                  style={{ height: `${chartHeight}px` }}
                  className="w-full min-w-0"
                  aria-label="نمودار تراز اعضای اکیپ"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                >
                  {chartMembers.map((member) => {
                    const y = rowYById[member.id];
                    if (y == null) return null;
                    return (
                      <div
                        key={member.id}
                        style={{
                          top: `${y}px`,
                          right: '6px',
                          width: `${avatarSize}px`,
                          height: `${avatarSize}px`,
                          transform: 'translateY(-50%)',
                        }}
                        className="absolute flex items-center justify-center"
                      >
                        <UserAvatar
                          name={member.name}
                          avatarUrl={member.avatarUrl}
                          fallbackAvatarUrl={member.fallbackAvatarUrl}
                          size="xs"
                          className={`size-full text-[10px] ${
                            member.isCurrentUser
                              ? 'ring-2 ring-secondary-60/50'
                              : 'ring-1 ring-primary-20/80'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

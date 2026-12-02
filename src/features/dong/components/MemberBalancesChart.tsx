import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as echarts from 'echarts/core';
import { BarChart, type BarSeriesOption } from 'echarts/charts';
import {
  GridComponent,
  type GridComponentOption,
  MarkLineComponent,
  type MarkLineComponentOption,
  TooltipComponent,
  type TooltipComponentOption,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { Users } from 'lucide-react';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { DongMember } from '../types';

echarts.use([
  BarChart,
  GridComponent,
  TooltipComponent,
  MarkLineComponent,
  CanvasRenderer,
]);

type ChartOption = echarts.ComposeOption<
  | BarSeriesOption
  | GridComponentOption
  | TooltipComponentOption
  | MarkLineComponentOption
>;

interface MemberBalancesChartProps {
  members: DongMember[];
  onViewReports: () => void;
}

const FONT_FAMILY = 'Vazirmatn Variable, Vazirmatn, IRANYekan, sans-serif';

function measureLongestNameWidth(
  members: DongMember[],
  fontSize: number,
  maxWidth: number,
): number {
  if (typeof document === 'undefined' || members.length === 0) {
    return Math.min(maxWidth, 120);
  }
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return Math.min(maxWidth, 120);

  let widest = 64;
  for (const member of members) {
    const weight = member.isCurrentUser ? 700 : 600;
    ctx.font = `${weight} ${fontSize}px ${FONT_FAMILY}`;
    const measured = ctx.measureText(member.name).width;
    if (measured > widest) widest = measured;
  }
  return Math.min(maxWidth, Math.ceil(widest + 6));
}

function computeAxisBound(maxAbs: number, headroomFactor: number): number {
  if (maxAbs <= 0) return 100000;
  const target = maxAbs * headroomFactor;
  const magnitude = 10 ** Math.floor(Math.log10(target));
  const normalized = target / magnitude;
  const step =
    normalized <= 1.2
      ? 1.2
      : normalized <= 1.5
        ? 1.5
        : normalized <= 2
          ? 2
          : normalized <= 2.5
            ? 2.5
            : normalized <= 3
              ? 3
              : normalized <= 4
                ? 4
                : normalized <= 5
                  ? 5
                  : normalized <= 6
                    ? 6
                    : normalized <= 8
                      ? 8
                      : 10;
  return Math.ceil(step * magnitude);
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function formatCompactAxisTick(value: number): string {
  const abs = Math.abs(value);
  if (abs === 0) return '۰';
  const sign = value < 0 ? '-' : '+';
  if (abs >= 1_000_000) {
    const millions = Math.round((abs / 1_000_000) * 10) / 10;
    return `\u200E${sign}${formatNumber(millions)} م`;
  }
  if (abs >= 1_000) {
    return `\u200E${sign}${formatNumber(Math.round(abs / 1_000))} هـ`;
  }
  return `\u200E${sign}${formatNumber(abs)}`;
}

export const MemberBalancesChart: React.FC<MemberBalancesChartProps> = ({
  members,
  onViewReports,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const [containerWidth, setContainerWidth] = useState(520);
  const [inspectedId, setInspectedId] = useState<string | null>(null);

  // Order rows top-to-bottom: current user first, then descending balance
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

  // Reverse for ECharts horizontal Y-axis (index 0 renders at bottom)
  const chartMembers = useMemo(
    () => [...orderedMembers].reverse(),
    [orderedMembers],
  );

  const chartHeight = Math.max(220, chartMembers.length * 46 + 38);

  useEffect(() => {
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
  }, []);

  const option = useMemo<ChartOption>(() => {
    const isNarrow = containerWidth < 400;
    const isWide = containerWidth >= 580;

    const maxAbs = Math.max(
      ...chartMembers.map((m) => Math.abs(m.balance)),
      0,
    );
    const headroomFactor = isNarrow ? 1.55 : isWide ? 1.32 : 1.4;
    const axisBound = computeAxisBound(maxAbs, headroomFactor);

    const axisFontSize = isNarrow ? 11 : 12;
    const maxNameCap = isNarrow
      ? Math.max(88, Math.round(containerWidth * 0.28))
      : isWide
        ? Math.min(200, Math.round(containerWidth * 0.28))
        : Math.min(156, Math.round(containerWidth * 0.3));
    const nameColumnWidth = measureLongestNameWidth(
      chartMembers,
      axisFontSize,
      maxNameCap,
    );

    const barWidth = isNarrow ? 12 : isWide ? 16 : 14;
    const valueLabelSize = isNarrow ? 10 : 11;

    return {
      animationDuration: 550,
      animationEasing: 'cubicOut',
      grid: {
        top: 8,
        bottom: 6,
        left: isNarrow ? 8 : 14,
        right: 6,
        containLabel: true,
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
          shadowStyle: {
            color: 'rgba(20, 184, 166, 0.06)',
          },
        },
        renderMode: 'html',
        confine: true,
        backgroundColor: 'rgba(255, 255, 255, 0.98)',
        borderColor: '#befff8',
        borderWidth: 1,
        padding: [10, 12],
        extraCssText:
          'border-radius: 14px; box-shadow: 0 10px 28px rgba(35, 31, 94, 0.12); direction: rtl; font-family: ' +
          FONT_FAMILY +
          ';',
        formatter: (params) => {
          const item = Array.isArray(params) ? params[0] : params;
          const idx = item?.dataIndex ?? 0;
          const member = chartMembers[idx];
          if (!member) return '';

          const isPositive = member.balance > 0;
          const isNegative = member.balance < 0;
          const absVal = Math.abs(member.balance);
          const statusLabel = isPositive
            ? 'طلبکار'
            : isNegative
              ? 'بدهکار'
              : 'تسویه';
          const statusColor = isPositive
            ? '#018576'
            : isNegative
              ? '#d93a3f'
              : '#6a6c87';
          const badgeBg = isPositive
            ? '#ebfffd'
            : isNegative
              ? '#ffeeef'
              : '#f5f4ff';
          const signedText = isPositive
            ? `+${formatNumber(absVal)} تومان`
            : isNegative
              ? `-${formatNumber(absVal)} تومان`
              : '۰ تومان (تسویه)';

          return `
            <div style="min-width: 155px; font-family: ${FONT_FAMILY}; text-align: right;">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:6px;">
                <span style="font-weight:700; font-size:12px; color:#231f5e;">${escapeHtml(member.name)}</span>
                <span style="font-size:10px; font-weight:700; color:${statusColor}; background:${badgeBg}; padding:2px 7px; border-radius:999px;">${statusLabel}</span>
              </div>
              <div style="font-size:13px; font-weight:800; color:${statusColor}; font-variant-numeric: tabular-nums;">
                ${signedText}
              </div>
            </div>
          `;
        },
      },
      xAxis: {
        type: 'value',
        min: -axisBound,
        max: axisBound,
        splitNumber: 4,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: {
          show: true,
          lineStyle: {
            color: 'rgba(190, 192, 222, 0.35)',
            type: 'dashed',
          },
        },
        axisLabel: {
          color: '#8587a4',
          fontSize: 10,
          fontFamily: FONT_FAMILY,
          formatter: (val: number) => formatCompactAxisTick(val),
        },
      },
      yAxis: {
        type: 'category',
        position: 'right',
        data: chartMembers.map((m) => m.id),
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: {
          margin: 10,
          align: 'left',
          formatter: (memberId: string) => {
            const member = chartMembers.find((m) => m.id === memberId);
            if (!member) return memberId;
            const initial = member.name.trim()[0] ?? 'ک';
            const styleKey = member.isCurrentUser ? 'me' : 'name';
            const avatarKey = member.isCurrentUser ? 'avatarMe' : 'avatar';
            return `{${styleKey}|${member.name}} {${avatarKey}|${initial}}`;
          },
          rich: {
            name: {
              width: nameColumnWidth,
              align: 'right',
              overflow: 'truncate',
              ellipsis: '…',
              color: '#393a4d',
              fontSize: axisFontSize,
              fontWeight: 600,
              fontFamily: FONT_FAMILY,
              padding: [0, 0, 0, 5],
            },
            me: {
              width: nameColumnWidth,
              align: 'right',
              overflow: 'truncate',
              ellipsis: '…',
              color: '#018576',
              fontSize: axisFontSize,
              fontWeight: 700,
              fontFamily: FONT_FAMILY,
              padding: [0, 0, 0, 5],
            },
            avatar: {
              width: isNarrow ? 22 : 24,
              height: isNarrow ? 22 : 24,
              align: 'center',
              verticalAlign: 'middle',
              borderRadius: 999,
              backgroundColor: '#d7d4ff',
              color: '#231f5e',
              fontSize: isNarrow ? 10 : 11,
              fontWeight: 700,
              fontFamily: FONT_FAMILY,
            },
            avatarMe: {
              width: isNarrow ? 22 : 24,
              height: isNarrow ? 22 : 24,
              align: 'center',
              verticalAlign: 'middle',
              borderRadius: 999,
              backgroundColor: '#befff8',
              color: '#005249',
              fontSize: isNarrow ? 10 : 11,
              fontWeight: 800,
              fontFamily: FONT_FAMILY,
            },
          },
        },
      },
      series: [
        {
          name: 'تراز عضو',
          type: 'bar',
          barWidth,
          barMinHeight: 4,
          data: chartMembers.map((member) => {
            const isPositive = member.balance > 0;
            const isNegative = member.balance < 0;
            const absVal = Math.abs(member.balance);

            return {
              value: member.balance,
              itemStyle: {
                borderRadius: isPositive
                  ? [0, 7, 7, 0]
                  : isNegative
                    ? [7, 0, 0, 7]
                    : 4,
                color: isPositive
                  ? new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                      { offset: 0, color: '#14b8a6' },
                      { offset: 1, color: '#018576' },
                    ])
                  : isNegative
                    ? new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                        { offset: 0, color: '#d93a3f' },
                        { offset: 1, color: '#ff585d' },
                      ])
                    : '#bec0de',
                shadowBlur: isPositive || isNegative ? 6 : 0,
                shadowColor: isPositive
                  ? 'rgba(1, 133, 118, 0.18)'
                  : isNegative
                    ? 'rgba(217, 58, 63, 0.18)'
                    : 'transparent',
                shadowOffsetY: 2,
              },
              label: {
                show: true,
                position: isNegative ? 'left' : 'right',
                distance: 6,
                fontFamily: FONT_FAMILY,
                fontSize: valueLabelSize,
                fontWeight: 700,
                color: isPositive
                  ? '#018576'
                  : isNegative
                    ? '#d93a3f'
                    : '#8587a4',
                formatter: () => {
                  if (member.balance === 0) return 'تسویه';
                  if (isNarrow && absVal >= 1_000_000) {
                    return formatCompactAxisTick(member.balance);
                  }
                  return isPositive
                    ? `\u200E+${formatNumber(absVal)}`
                    : `\u200E-${formatNumber(absVal)}`;
                },
              },
            };
          }),
          emphasis: {
            focus: 'self',
            itemStyle: {
              shadowBlur: 12,
              shadowColor: 'rgba(35, 31, 94, 0.2)',
            },
          },
          markLine: {
            symbol: ['none', 'none'],
            silent: true,
            animation: false,
            lineStyle: {
              color: '#bec0de',
              width: 1.5,
              type: 'solid',
            },
            label: { show: false },
            data: [{ xAxis: 0 }],
          },
        },
      ],
    };
  }, [chartMembers, containerWidth]);

  useEffect(() => {
    const instance = chartRef.current;
    if (!instance) return;
    instance.setOption(option, true);
  }, [option]);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-secondary-20/70 bg-white p-3.5 shadow-xs sm:p-5 @4xl/overview:col-span-6">
      {/* Header + Inline Legend */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
            <Users className="size-4" />
          </div>
          <h3 className="text-sm font-bold text-primary-80 sm:text-heading-6">
            تراز اعضا
          </h3>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2 text-[10.5px] font-medium text-neutral-60 sm:gap-2.5 sm:text-[11px]">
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
            className="cursor-pointer text-xs font-bold text-secondary-70 hover:underline sm:text-caption sm:font-medium"
          >
            مشاهده گزارش
          </button>
        </div>
      </div>

      {/* Empty State */}
      {members.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-10 text-caption text-neutral-50">
          هنوز عضوی در محاسبات تراز وجود ندارد.
        </div>
      ) : (
        <>
          {/* Mobile-First Interactive Diverging Balance Bars (< sm) */}
          <MobileDivergingBalances
            members={orderedMembers}
            inspectedId={inspectedId}
            onToggleInspect={(id) =>
              setInspectedId((prev) => (prev === id ? null : id))
            }
            onViewReports={onViewReports}
          />

          {/* Desktop ECharts Canvas (>= sm) */}
          <div
            ref={containerRef}
            style={{ height: `${chartHeight}px` }}
            className="hidden w-full min-w-0 sm:block"
            aria-label="نمودار تراز اعضای اکیپ"
          />
        </>
      )}
    </div>
  );
};

interface MobileDivergingBalancesProps {
  members: DongMember[];
  inspectedId: string | null;
  onToggleInspect: (id: string) => void;
  onViewReports: () => void;
}

const MobileDivergingBalances: React.FC<MobileDivergingBalancesProps> = ({
  members,
  inspectedId,
  onToggleInspect,
  onViewReports,
}) => {
  const maxAbs = Math.max(1, ...members.map((m) => Math.abs(m.balance)));
  const totalPositive = members.reduce(
    (sum, m) => (m.balance > 0 ? sum + m.balance : sum),
    0,
  );
  const totalNegative = members.reduce(
    (sum, m) => (m.balance < 0 ? sum + Math.abs(m.balance) : sum),
    0,
  );

  return (
    <div className="flex flex-col gap-2 sm:hidden">
      {/* Zero-Axis Scale Guide (Tricount/SplitPro mobile pattern) */}
      <div className="flex items-center justify-between px-1 text-[10px] font-medium text-neutral-40 tabular-nums">
        <span>طلبکار (+)</span>
        <span>خط صفر</span>
        <span>بدهکار (-)</span>
      </div>

      <div className="flex flex-col gap-2">
        {members.map((member) => {
          const isPositive = member.balance > 0;
          const isNegative = member.balance < 0;
          const absVal = Math.abs(member.balance);
          const pct =
            member.balance === 0
              ? 0
              : Math.max(10, Math.round((absVal / maxAbs) * 100));
          const sharePct = isPositive
            ? totalPositive > 0
              ? Math.round((absVal / totalPositive) * 100)
              : 0
            : isNegative && totalNegative > 0
              ? Math.round((absVal / totalNegative) * 100)
              : 0;
          const isInspected = inspectedId === member.id;

          return (
            <div
              key={member.id}
              className={`flex w-full flex-col gap-2 rounded-xl border p-2.5 transition-colors ${
                isInspected
                  ? 'border-secondary-50/80 bg-secondary-10/40'
                  : member.isCurrentUser
                    ? 'border-secondary-30/70 bg-secondary-10/20'
                    : 'border-neutral-20/70 bg-neutral-10/30'
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleInspect(member.id)}
                aria-expanded={isInspected}
                className="flex w-full cursor-pointer flex-col gap-2 text-start"
              >
                {/* Top Row: Avatar + Name + Full Crisp Amount */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[10.5px] font-bold ${
                        member.isCurrentUser
                          ? 'bg-secondary-20 text-secondary-80'
                          : 'bg-primary-20/80 text-primary-80'
                      }`}
                    >
                      {member.name.trim()[0] ?? 'ک'}
                    </span>
                    <span
                      className={`truncate text-xs font-bold ${
                        member.isCurrentUser
                          ? 'text-secondary-70'
                          : 'text-primary-80'
                      }`}
                    >
                      {member.name}
                    </span>
                  </div>

                  <span
                    dir="ltr"
                    className={`shrink-0 text-xs font-extrabold tabular-nums ${
                      isPositive
                        ? 'text-secondary-70'
                        : isNegative
                          ? 'text-danger-50'
                          : 'text-neutral-50'
                    }`}
                  >
                    {member.balance === 0
                      ? 'تسویه'
                      : `${isPositive ? '+' : '-'}${formatNumber(absVal)} ت`}
                  </span>
                </div>

                {/* Diverging Center-Zero Dual-Track Bar */}
                <div className="relative flex h-2.5 w-full items-center overflow-hidden rounded-full bg-white ring-1 ring-neutral-20/70">
                  {/* RTL Start (Right half = Positive / Creditor) */}
                  <div className="flex h-full flex-1 justify-end overflow-hidden">
                    {isPositive && (
                      <span
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-r-full bg-gradient-to-l from-[#14b8a6] to-[#018576] transition-all duration-300"
                      />
                    )}
                  </div>

                  {/* Center Zero Baseline */}
                  <span
                    aria-hidden="true"
                    className="z-10 h-full w-0.5 shrink-0 bg-primary-20"
                  />

                  {/* RTL End (Left half = Negative / Debtor) */}
                  <div className="flex h-full flex-1 justify-start overflow-hidden">
                    {isNegative && (
                      <span
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-l-full bg-gradient-to-r from-[#ff585d] to-[#d93a3f] transition-all duration-300"
                      />
                    )}
                  </div>
                </div>
              </button>

              {/* Tap-to-Inspect Drilldown Insight */}
              {isInspected && (
                <div className="flex items-center justify-between gap-2 border-t border-secondary-20/60 pt-1.5 text-[11px]">
                  <span
                    className={`font-semibold ${
                      isPositive
                        ? 'text-secondary-80'
                        : isNegative
                          ? 'text-danger-50'
                          : 'text-neutral-60'
                    }`}
                  >
                    {member.balance === 0
                      ? 'حساب این عضو کاملاً تسویه است'
                      : isPositive
                        ? `طلبکار (${toPersianDigits(sharePct)}٪ از کل طلب اکیپ)`
                        : `بدهکار (${toPersianDigits(sharePct)}٪ از کل بدهی اکیپ)`}
                  </span>
                  <button
                    type="button"
                    onClick={onViewReports}
                    className="cursor-pointer font-bold text-secondary-70 hover:underline"
                  >
                    جزئیات گزارش
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

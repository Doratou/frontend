import * as echarts from 'echarts/core';
import type { BarSeriesOption } from 'echarts/charts';
import type {
  GridComponentOption,
  MarkLineComponentOption,
  TooltipComponentOption,
} from 'echarts/components';
import { formatNumber } from '@/utils/format';
import type { DongMember } from '../../types';

export type ChartOption = echarts.ComposeOption<
  | BarSeriesOption
  | GridComponentOption
  | TooltipComponentOption
  | MarkLineComponentOption
>;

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
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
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

export function buildMemberBalancesChartOption(
  chartMembers: DongMember[],
  containerWidth: number,
  shouldReduceMotion: boolean,
): ChartOption {
  const isNarrow = containerWidth < 400;
  const isWide = containerWidth >= 580;

  const maxAbs = Math.max(...chartMembers.map((m) => Math.abs(m.balance)), 0);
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
  const positiveColor = '#018576';
  const negativeColor = '#a61f23';
  const mutedColor = '#51536a';
  const axisLabelColor = '#51536a';
  const tooltipBg = 'rgba(255, 255, 255, 0.98)';
  const tooltipBorder = '#befff8';
  const tooltipTitleColor = '#231f5e';

  return {
    animation: !shouldReduceMotion,
    animationDuration: shouldReduceMotion ? 0 : 550,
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
      backgroundColor: tooltipBg,
      borderColor: tooltipBorder,
      borderWidth: 1,
      padding: [10, 12],
      extraCssText:
        'border-radius: 14px; box-shadow: 0 10px 28px rgba(35, 31, 94, 0.16); direction: rtl; font-family: ' +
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
          ? positiveColor
          : isNegative
            ? negativeColor
            : mutedColor;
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
              <span style="font-weight:700; font-size:12px; color:${tooltipTitleColor};">${escapeHtml(member.name)}</span>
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
        color: axisLabelColor,
        fontSize: 11,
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
            color: positiveColor,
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
                ? positiveColor
                : isNegative
                  ? negativeColor
                  : mutedColor,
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
}

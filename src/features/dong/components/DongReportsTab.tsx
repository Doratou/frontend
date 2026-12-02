import React, { useState } from 'react';
import {
  GitGraph,
  Info,
  ArrowLeft,
  ArrowLeftRight,
  ArrowDown,
  ArrowUp,
  Check,
  Coins,
  Wallet,
  FileCheck,
  Maximize2,
  X,
} from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { GraphLink, GraphNode } from '../types';
import { DebtFlowGraph } from './DebtFlowGraph';
import { DongSegmentedSwitch } from './DongSegmentedSwitch';

const GRAPH_TYPE_OPTIONS = [
  { id: 'simplified', label: 'ساده‌شده' },
  { id: 'full', label: 'همه‌ی هزینه‌ها' },
] as const;

interface ReportMetricCardProps {
  title: string;
  value: string;
  unit: string;
  icon: React.ReactNode;
  badge?: React.ReactNode;
  tone: 'teal' | 'purple' | 'danger' | 'success';
}

const METRIC_TONE_STYLES: Record<
  ReportMetricCardProps['tone'],
  {
    cardBorder: string;
    waveFill: string;
    glowBg: string;
    medallionRing: string;
    iconColor: string;
    valueColor: string;
    sparkColor: string;
  }
> = {
  teal: {
    cardBorder: 'border-secondary-20/90 hover:border-secondary-50/70',
    waveFill: '#c9f8ee',
    glowBg: 'bg-secondary-20/40',
    medallionRing: 'ring-secondary-20/70',
    iconColor: 'text-secondary-70',
    valueColor: 'text-primary-80',
    sparkColor: 'bg-secondary-60/60',
  },
  purple: {
    cardBorder: 'border-primary-20/90 hover:border-primary-40/70',
    waveFill: '#e1ddff',
    glowBg: 'bg-primary-20/40',
    medallionRing: 'ring-primary-20/70',
    iconColor: 'text-primary-60',
    valueColor: 'text-primary-80',
    sparkColor: 'bg-primary-50/60',
  },
  danger: {
    cardBorder: 'border-danger-20/90 hover:border-danger-30/80',
    waveFill: '#ffdbe0',
    glowBg: 'bg-danger-20/35',
    medallionRing: 'ring-danger-20/70',
    iconColor: 'text-danger-40',
    valueColor: 'text-danger-50',
    sparkColor: 'bg-danger-30/70',
  },
  success: {
    cardBorder: 'border-success-20/90 hover:border-success-40/70',
    waveFill: '#ccf7d3',
    glowBg: 'bg-success-20/35',
    medallionRing: 'ring-success-20/70',
    iconColor: 'text-success-60',
    valueColor: 'text-success-60',
    sparkColor: 'bg-success-40/70',
  },
};

function ReportMetricCard({
  title,
  value,
  unit,
  icon,
  badge,
  tone,
}: ReportMetricCardProps) {
  const styles = METRIC_TONE_STYLES[tone];

  return (
    <div
      className={`relative flex min-h-[124px] items-center justify-between gap-3 overflow-hidden rounded-3xl border bg-white p-5 shadow-xs transition-all ${styles.cardBorder}`}
    >
      {/* Decorative soft corner wave on RTL End (Left side) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 180 140"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-y-0 left-0 h-full w-[58%] select-none"
      >
        <path
          d="M0 0 H112 C96 42 152 72 128 140 H0 Z"
          fill={styles.waveFill}
          fillOpacity="0.52"
        />
      </svg>

      {/* Right Content (RTL Start): Title, Big Value, Optional Pill */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <span className="text-caption font-medium text-neutral-50">
          {title}
        </span>

        <div className="flex flex-wrap items-baseline gap-1.5">
          <span
            className={`text-2xl leading-none font-extrabold tracking-tight tabular-nums sm:text-[26px] ${styles.valueColor}`}
          >
            {value}
          </span>
          <span className="text-caption font-bold text-neutral-60">
            {unit}
          </span>
        </div>

        {badge && <div className="pt-0.5">{badge}</div>}
      </div>

      {/* Left Glossy Icon Medallion (RTL End) */}
      <div className="relative z-10 flex size-16 shrink-0 items-center justify-center">
        {/* Subtle outer aura */}
        <span
          aria-hidden="true"
          className={`absolute inset-0 rounded-full blur-md ${styles.glowBg}`}
        />
        {/* Tiny decorative spark lines */}
        <span
          aria-hidden="true"
          className={`absolute -top-0.5 right-1 h-2 w-0.5 rotate-25 rounded-full ${styles.sparkColor}`}
        />
        <span
          aria-hidden="true"
          className={`absolute top-1.5 -right-1 h-0.5 w-2 -rotate-12 rounded-full ${styles.sparkColor}`}
        />
        <div
          className={`relative flex size-14 items-center justify-center rounded-full bg-white/95 shadow-[0_8px_20px_rgba(35,31,94,0.08)] ring-4 backdrop-blur-xs ${styles.medallionRing} ${styles.iconColor}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

interface DongReportsTabProps {
  nodes: GraphNode[];
  fullLinks: GraphLink[];
  simplifiedLinks: GraphLink[];
  myNetBalance: number;
}

export const DongReportsTab: React.FC<DongReportsTabProps> = ({
  nodes,
  fullLinks,
  simplifiedLinks,
  myNetBalance,
}) => {
  const [graphType, setGraphType] = useState<'full' | 'simplified'>('full');
  const [mobileGraphOpen, setMobileGraphOpen] = useState(false);
  const [selectedMobileMemberId, setSelectedMobileMemberId] = useState<
    string | null
  >(null);

  const formerMemberIds = new Set(
    nodes.filter((n) => n.isFormerMember).map((n) => n.id),
  );
  const hasFormerMembers = formerMemberIds.size > 0;

  const visibleNodes =
    graphType === 'simplified'
      ? nodes.filter((n) => !n.isFormerMember)
      : nodes;
  const links: GraphLink[] =
    graphType === 'full'
      ? fullLinks
      : simplifiedLinks.filter(
          (l) => !formerMemberIds.has(l.from) && !formerMemberIds.has(l.to),
        );

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const totalTransferAmount = links.reduce((acc, l) => acc + l.amount, 0);
  const absNet = Math.abs(myNetBalance);
  const isDebtor = myNetBalance < 0;
  const isCreditor = myNetBalance > 0;

  const rankedMobileNodes = [...visibleNodes].sort((a, b) => {
    if (a.isCurrentUser !== b.isCurrentUser) return a.isCurrentUser ? -1 : 1;
    return b.balance - a.balance;
  });
  const maxAbsNodeBalance = Math.max(
    1,
    ...rankedMobileNodes.map((n) => Math.abs(n.balance)),
  );

  const activeSelectedNode = selectedMobileMemberId
    ? (visibleNodes.find((n) => n.id === selectedMobileMemberId) ?? null)
    : null;
  const filteredMobileLinks = activeSelectedNode
    ? links.filter(
        (l) => l.from === activeSelectedNode.id || l.to === activeSelectedNode.id,
      )
    : links;

  return (
    <div className="flex flex-col gap-6">
      {/* Top Controls: Switcher Full vs Simplified */}
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="flex items-center gap-2">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
            <GitGraph className="size-4" />
          </div>
          <span className="text-sm font-bold text-primary-80 sm:text-base">
            گزارش بدهی و بستانکاری اعضا
          </span>
        </div>

        <DongSegmentedSwitch
          options={GRAPH_TYPE_OPTIONS}
          value={graphType}
          onChange={setGraphType}
          ariaLabel="حالت نمایش گراف بدهی"
        />
      </div>

      {/* ==================== MOBILE REPORTS VIEW (< lg) ==================== */}
      <div className="flex flex-col gap-3.5 lg:hidden">
        {/* Compact 3-Metric Summary Strip */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-secondary-20/80 bg-white p-3">
            <span className="block text-[10.5px] font-medium text-neutral-50">
              وضعیت شما
            </span>
            <span
              className={`mt-1 block truncate text-sm font-extrabold tabular-nums ${
                isDebtor
                  ? 'text-danger-50'
                  : isCreditor
                    ? 'text-secondary-70'
                    : 'text-primary-80'
              }`}
            >
              {myNetBalance === 0
                ? 'تسویه'
                : `${isCreditor ? '+' : '-'}${formatNumber(absNet)} ت`}
            </span>
          </div>

          <div className="rounded-2xl border border-primary-20/80 bg-white p-3">
            <span className="block text-[10.5px] font-medium text-neutral-50">
              تعداد پرداخت
            </span>
            <span className="mt-1 block text-sm font-extrabold text-primary-80 tabular-nums">
              {toPersianDigits(links.length)}{' '}
              <span className="text-[10.5px] font-medium text-neutral-50">
                مورد
              </span>
            </span>
          </div>

          <div className="rounded-2xl border border-primary-20/80 bg-white p-3">
            <span className="block text-[10.5px] font-medium text-neutral-50">
              کل جابه‌جایی
            </span>
            <span className="mt-1 block truncate text-sm font-extrabold text-primary-80 tabular-nums">
              {formatNumber(totalTransferAmount)}{' '}
              <span className="text-[10.5px] font-medium text-neutral-50">
                ت
              </span>
            </span>
          </div>
        </div>

        {/* Interactive Diverging Member Balances (Tap to Filter Flows) */}
        <section
          aria-label="تراز رتبه‌بندی‌شده اعضا"
          className="rounded-2xl border border-secondary-20/70 bg-white p-3.5"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-primary-80">
                تراز مالی اعضا
              </h3>
              <span className="block text-[11px] text-neutral-50">
                برای فیلتر پرداخت‌ها، هر عضو را لمس کنید
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMobileGraphOpen(true)}
              className="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-secondary-70 px-3 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-secondary-80 active:scale-97"
            >
              <Maximize2 className="size-3.5" />
              <span>نمایش گراف</span>
            </button>
          </div>

          {/* Center-Zero Legend */}
          <div className="mb-2 flex items-center justify-between px-1 text-[10px] font-medium text-neutral-40">
            <span className="text-secondary-70">طلبکار (+)</span>
            <span>خط صفر</span>
            <span className="text-danger-50">بدهکار (-)</span>
          </div>

          <div className="flex flex-col gap-2">
            {rankedMobileNodes.map((node) => {
              const isPos = node.balance > 0;
              const isNeg = node.balance < 0;
              const isFormer = Boolean(node.isFormerMember);
              const isSelected = activeSelectedNode?.id === node.id;
              const pct =
                node.balance === 0
                  ? 0
                  : Math.max(
                      10,
                      Math.round((Math.abs(node.balance) / maxAbsNodeBalance) * 100),
                    );

              const incomingSum = isSelected
                ? links
                    .filter((l) => l.to === node.id)
                    .reduce((acc, l) => acc + l.amount, 0)
                : 0;
              const outgoingSum = isSelected
                ? links
                    .filter((l) => l.from === node.id)
                    .reduce((acc, l) => acc + l.amount, 0)
                : 0;

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() =>
                    setSelectedMobileMemberId((prev) =>
                      prev === node.id ? null : node.id,
                    )
                  }
                  className={`flex w-full cursor-pointer flex-col gap-2 rounded-xl border p-2.5 text-start transition-colors ${
                    isSelected
                      ? 'border-secondary-60 bg-secondary-10/45 shadow-2xs'
                      : node.isCurrentUser
                        ? 'border-secondary-30/70 bg-secondary-10/15'
                        : 'border-neutral-20/70 bg-neutral-10/30 active:bg-neutral-10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={`flex size-6.5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          isFormer
                            ? 'bg-[#e5e7eb] text-[#6b7280]'
                            : node.isCurrentUser
                              ? 'bg-secondary-70 text-white'
                              : 'bg-primary-10 text-primary-80'
                        }`}
                      >
                        {node.name[0]}
                      </span>
                      <span
                        className={`truncate font-bold ${
                          isFormer ? 'text-[#6b7280]' : 'text-primary-80'
                        }`}
                      >
                        {node.name}
                      </span>
                      {isFormer && (
                        <span className="rounded-full bg-[#f3f4f6] px-2 py-0.5 text-[10px] font-medium text-[#6b7280]">
                          خارج‌شده
                        </span>
                      )}
                    </div>

                    <span
                      dir="ltr"
                      className={`shrink-0 font-extrabold tabular-nums ${
                        isFormer
                          ? 'text-[#6b7280]'
                          : isPos
                            ? 'text-secondary-70'
                            : isNeg
                              ? 'text-danger-50'
                              : 'text-neutral-50'
                      }`}
                    >
                      {node.balance === 0
                        ? 'تسویه'
                        : `${isPos ? '+' : '-'}${formatNumber(Math.abs(node.balance))} ت`}
                    </span>
                  </div>

                  {/* Diverging Zero-Axis Proportion Bar */}
                  <div className="relative flex h-2.5 w-full items-center overflow-hidden rounded-full bg-white ring-1 ring-neutral-20/70">
                    {/* Positive Right Half (RTL start) */}
                    <div className="flex h-full flex-1 justify-end overflow-hidden">
                      {isPos && (
                        <span
                          style={{ width: `${pct}%` }}
                          className={`h-full rounded-r-full transition-all duration-300 ${
                            isFormer
                              ? 'bg-[#9ca3af]'
                              : 'bg-gradient-to-l from-[#14b8a6] to-[#018576]'
                          }`}
                        />
                      )}
                    </div>
                    <span
                      aria-hidden="true"
                      className="z-10 h-full w-0.5 shrink-0 bg-primary-20"
                    />
                    {/* Negative Left Half (RTL end) */}
                    <div className="flex h-full flex-1 justify-start overflow-hidden">
                      {isNeg && (
                        <span
                          style={{ width: `${pct}%` }}
                          className={`h-full rounded-l-full transition-all duration-300 ${
                            isFormer
                              ? 'bg-[#9ca3af]'
                              : 'bg-gradient-to-r from-[#ff585d] to-[#d93a3f]'
                          }`}
                        />
                      )}
                    </div>
                  </div>

                  {/* Selected Member Cashflow Summary */}
                  {isSelected && (
                    <div className="flex items-center justify-between gap-2 border-t border-secondary-20/60 pt-1.5 text-[11px] font-semibold">
                      <span className="text-secondary-80 tabular-nums">
                        دریافتی: {formatNumber(incomingSum)} ت
                      </span>
                      <span className="text-danger-50 tabular-nums">
                        پرداختی: {formatNumber(outgoingSum)} ت
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Mobile Payments Breakdown (Filtered by Selected Member) */}
        <section
          aria-label="لیست پرداخت‌ها"
          className="rounded-2xl border border-secondary-20/70 bg-white p-3.5"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <h3 className="truncate text-sm font-bold text-primary-80">
                {activeSelectedNode
                  ? `پرداخت‌های ${activeSelectedNode.name}`
                  : graphType === 'full'
                    ? 'تمام بدهی‌های ثبت‌شده'
                    : 'پرداخت‌های ساده‌شده'}
              </h3>
              <span className="shrink-0 rounded-full bg-secondary-10 px-2 py-0.5 text-[11px] font-bold text-secondary-70 tabular-nums">
                {toPersianDigits(filteredMobileLinks.length)} مورد
              </span>
            </div>

            {activeSelectedNode && (
              <button
                type="button"
                onClick={() => setSelectedMobileMemberId(null)}
                className="flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-neutral-20 bg-neutral-10 px-2.5 py-1 text-[11px] font-bold text-neutral-70"
              >
                <span>نمایش همه</span>
                <X className="size-3" />
              </button>
            )}
          </div>

          {filteredMobileLinks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-secondary-20 bg-secondary-10/25 py-8 text-center text-caption text-neutral-50">
              تراکنشی برای نمایش وجود ندارد.
            </div>
          ) : (
            <div className="divide-y divide-neutral-20/70">
              {filteredMobileLinks.map((link) => {
                const fromNode = nodeMap.get(link.from);
                const toNode = nodeMap.get(link.to);
                const isFormerLink = Boolean(
                  fromNode?.isFormerMember || toNode?.isFormerMember,
                );
                return (
                  <div
                    key={link.id}
                    className="flex items-center justify-between gap-2 py-2.5 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span
                        className={`truncate ${
                          isFormerLink
                            ? 'font-medium text-[#6b7280]'
                            : link.isMyPayment
                              ? 'font-bold text-danger-60'
                              : 'font-semibold text-primary-80'
                        }`}
                      >
                        {fromNode?.name}
                      </span>
                      <ArrowLeft
                        className={`size-3.5 shrink-0 ${
                          isFormerLink
                            ? 'text-[#9ca3af]'
                            : link.isMyPayment
                              ? 'text-danger-40'
                              : 'text-secondary-60'
                        }`}
                      />
                      <span
                        className={`truncate font-bold ${
                          isFormerLink ? 'text-[#6b7280]' : 'text-primary-80'
                        }`}
                      >
                        {toNode?.name}
                      </span>
                    </div>

                    <span
                      className={`shrink-0 font-bold tabular-nums ${
                        isFormerLink
                          ? 'text-[#6b7280]'
                          : link.isMyPayment
                            ? 'text-danger-50'
                            : 'text-primary-80'
                      }`}
                    >
                      {formatNumber(link.amount)} ت
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Mobile Fullscreen Interactive Graph Modal */}
      <Dialog open={mobileGraphOpen} onOpenChange={setMobileGraphOpen}>
        <DialogContent className="fixed inset-0 flex h-dvh max-h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col overflow-hidden rounded-none p-0">
          <div className="flex shrink-0 flex-col gap-2.5 border-b border-secondary-20/80 bg-secondary-10 px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-xl bg-secondary-70 text-white">
                  <GitGraph className="size-4" />
                </span>
                <DialogTitle className="text-sm font-bold text-primary-80">
                  گراف تعاملی بدهی‌ها
                </DialogTitle>
              </div>
              <button
                type="button"
                onClick={() => setMobileGraphOpen(false)}
                aria-label="بستن گراف"
                className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-secondary-20 bg-white text-neutral-70 hover:bg-neutral-10"
              >
                <X className="size-4" />
              </button>
            </div>

            <DongSegmentedSwitch
              options={GRAPH_TYPE_OPTIONS}
              value={graphType}
              onChange={setGraphType}
              equalGrid
              ariaLabel="حالت نمایش گراف بدهی در موبایل"
            />
          </div>

          <div className="min-h-0 flex-1">
            <DebtFlowGraph
              nodes={visibleNodes}
              links={links}
              graphKey={`mobile-${graphType}-${String(mobileGraphOpen)}`}
              selectedMemberId={selectedMobileMemberId}
              onSelectMemberId={setSelectedMobileMemberId}
              className="h-full min-h-0 rounded-none border-0"
            />
          </div>

          {/* Mobile Fullscreen Legend Footer */}
          <div className="flex shrink-0 flex-wrap items-center justify-center gap-4 border-t border-neutral-20/80 bg-white px-4 py-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] text-[11px] font-medium text-neutral-60">
            <div className="flex items-center gap-1.5">
              <span className="h-0.5 w-5 rounded bg-danger-50" />
              <span>پرداخت‌های شما</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-0.5 w-5 rounded bg-secondary-70" />
              <span>پرداخت بین اعضا</span>
            </div>
            {graphType === 'full' &&
              links.some((l) => l.kind === 'confirmed_settlement') && (
                <div className="flex items-center gap-1.5">
                  <span className="w-5 border-t-2 border-dashed border-[#16a34a]" />
                  <span>تسویه‌های تأییدشده</span>
                </div>
              )}
            {graphType === 'full' && hasFormerMembers && (
              <div className="flex items-center gap-1.5">
                <span className="h-0.5 w-5 rounded bg-[#9ca3af]" />
                <span>اعضای خارج‌شده</span>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* ==================== DESKTOP REPORTS VIEW (>= lg) ==================== */}
      {/* Top 3 Summary Cards (Desktop) */}
      <div className="hidden grid-cols-1 gap-4 sm:grid-cols-3 lg:grid">
        <ReportMetricCard
          title="تعداد پرداخت‌ها"
          value={toPersianDigits(links.length)}
          unit="پرداخت"
          tone="teal"
          icon={<FileCheck className="size-7 stroke-[2]" />}
        />

        <ReportMetricCard
          title="جمع مبلغ جابه‌جایی"
          value={formatNumber(totalTransferAmount)}
          unit="تومان"
          tone="purple"
          icon={<Coins className="size-7 stroke-[2]" />}
          badge={
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-10 px-2.5 py-0.5 text-[11px] font-bold text-primary-70">
              <ArrowLeftRight className="size-3" />
              تومان
            </span>
          }
        />

        <ReportMetricCard
          title="وضعیت تراز شما"
          value={formatNumber(absNet)}
          unit="تومان"
          tone={isDebtor ? 'danger' : isCreditor ? 'success' : 'teal'}
          icon={<Wallet className="size-7 stroke-[2]" />}
          badge={
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                isDebtor
                  ? 'bg-danger-10 text-danger-50'
                  : isCreditor
                    ? 'bg-success-10 text-success-60'
                    : 'bg-secondary-10 text-secondary-70'
              }`}
            >
              {isDebtor ? (
                <ArrowDown className="size-3" />
              ) : isCreditor ? (
                <ArrowUp className="size-3" />
              ) : (
                <Check className="size-3" />
              )}
              {isDebtor ? 'بدهکار' : isCreditor ? 'طلبکار' : 'تسویه'}
            </span>
          }
        />
      </div>

      {/* Main Grid: Graph Canvas (Right) + Side Information (Left) */}
      <div className="hidden grid-cols-1 gap-5 lg:grid lg:grid-cols-12">
        {/* Left Column: Explanations & Transactions List */}
        <div className="order-2 flex flex-col gap-4 lg:order-1 lg:col-span-4">
          {/* Info Callout */}
          <div className="rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-2 text-primary-80 font-bold text-caption">
              <Info className="size-4 text-secondary-60" />
              <span>
                {graphType === 'full'
                  ? 'گراف کامل پرداخت‌ها'
                  : 'گراف ساده‌شده تسویه'}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-neutral-60">
              {graphType === 'full'
                ? 'همه‌ی بدهی‌های ثبت‌شده بین اعضا؛ دقیقاً همان‌طور که هزینه‌ها تقسیم شده‌اند. ممکن است بین دو نفر رفت‌وبرگشت وجود داشته باشد.'
                : 'الگوریتم بهینه‌سازی بدهی، کمترین تراکنش‌های ممکن را برای تسویه کامل حساب‌های اکیپ پیشنهاد می‌دهد.'}
            </p>
          </div>

          {/* Transactions List */}
          <div className="flex flex-1 flex-col rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs">
            <div className="mb-3.5 flex items-center justify-between border-b border-neutral-20/70 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                  <Coins className="size-4" />
                </div>
                <span className="text-caption font-bold text-primary-80">
                  پرداخت‌ها
                </span>
              </div>
              <span className="rounded-full bg-secondary-10 px-2.5 py-0.5 text-[11px] font-bold text-secondary-70">
                {toPersianDigits(links.length)} مورد
              </span>
            </div>

            {links.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-secondary-20 bg-secondary-10/25 py-10 text-center text-caption text-neutral-50">
                تراکنشی برای نمایش وجود ندارد.
              </div>
            ) : (
              <div className="flex max-h-[445px] flex-col gap-2.5 overflow-y-auto [scrollbar-color:rgba(190,192,222,0.7)_transparent] [scrollbar-width:thin] pe-1">
                {links.map((link) => {
                  const fromNode = nodeMap.get(link.from);
                  const toNode = nodeMap.get(link.to);
                  const isFormerLink = Boolean(
                    fromNode?.isFormerMember || toNode?.isFormerMember,
                  );
                  return (
                    <div
                      key={link.id}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 text-caption transition-all ${
                        isFormerLink
                          ? 'border-[#d1d5db]/85 bg-[#f3f4f6]/80 text-[#6b7280]'
                          : link.isMyPayment
                            ? 'border-danger-30 bg-[#fff5f6] shadow-2xs'
                            : 'border-neutral-20/80 bg-neutral-10/40 hover:border-secondary-20 hover:bg-white'
                      }`}
                    >
                      {/* Direction (RTL Start -> End: From <- To) */}
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <div
                            className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                              isFormerLink
                                ? 'bg-[#e5e7eb] text-[#6b7280]'
                                : link.isMyPayment
                                  ? 'bg-danger-20 text-danger-60'
                                  : 'bg-primary-20/70 text-primary-80'
                            }`}
                          >
                            {fromNode?.name[0]}
                          </div>
                          <span
                            className={`truncate text-[11px] ${
                              isFormerLink
                                ? 'font-semibold text-[#6b7280]'
                                : link.isMyPayment
                                  ? 'font-bold text-danger-60'
                                  : 'font-semibold text-neutral-80'
                            }`}
                          >
                            {fromNode?.name}
                          </span>
                        </div>

                        <ArrowLeft
                          className={`size-3.5 shrink-0 ${
                            isFormerLink
                              ? 'text-[#9ca3af]'
                              : link.isMyPayment
                                ? 'text-danger-40'
                                : 'text-secondary-60'
                          }`}
                        />

                        <div className="flex min-w-0 items-center gap-1.5">
                          <div
                            className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                              isFormerLink
                                ? 'bg-[#e5e7eb] text-[#6b7280]'
                                : 'bg-secondary-10 text-secondary-80'
                            }`}
                          >
                            {toNode?.name[0]}
                          </div>
                          <span
                            className={`truncate text-[11px] font-bold ${
                              isFormerLink
                                ? 'text-[#6b7280]'
                                : 'text-primary-80'
                            }`}
                          >
                            {toNode?.name}
                          </span>
                        </div>
                      </div>

                      {/* Amount Pill (RTL End / Left) */}
                      <span
                        className={`ms-auto shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap tabular-nums ${
                          isFormerLink
                            ? 'border-[#d1d5db] bg-white text-[#6b7280]'
                            : link.isMyPayment
                              ? 'border-danger-30 bg-white text-danger-50'
                              : 'border-neutral-20 bg-white text-primary-80'
                        }`}
                      >
                        {formatNumber(link.amount)} تومان
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Interactive React Flow Graph */}
        <div className="order-1 flex flex-col justify-between rounded-3xl border border-secondary-20/70 bg-white p-4 shadow-xs sm:p-6 lg:order-2 lg:col-span-8">
          <div className="mb-3 flex items-center justify-between border-b border-neutral-20/60 pb-3">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                <GitGraph className="size-4" />
              </div>
              <h3 className="text-caption font-bold text-primary-80">
                گراف بدهی‌ها
              </h3>
            </div>
          </div>

          <DebtFlowGraph
            nodes={visibleNodes}
            links={links}
            graphKey={graphType}
          />

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-3 text-[11px] text-neutral-60">
            <div className="flex items-center gap-2">
              <span className="h-0.5 w-6 rounded bg-danger-50" />
              <span>پرداخت‌های شما</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-0.5 w-6 rounded bg-secondary-70" />
              <span>پرداخت بین اعضا</span>
            </div>
            {graphType === 'full' &&
              links.some((l) => l.kind === 'confirmed_settlement') && (
                <div className="flex items-center gap-2">
                  <span className="w-6 border-t-2 border-dashed border-[#16a34a]" />
                  <span>تسویه‌های تأییدشده</span>
                </div>
              )}
            {graphType === 'full' && hasFormerMembers && (
              <div className="flex items-center gap-2">
                <span className="h-0.5 w-6 rounded bg-[#9ca3af]" />
                <span>اعضای خارج‌شده</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

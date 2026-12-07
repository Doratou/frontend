import React from 'react';
import { ArrowLeft, GitGraph, Maximize2, X } from 'lucide-react';
import { SegmentedSwitch } from '@/components/custom/segmented-switch';
import { UserAvatar } from '@/components/custom/user-avatar';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { GraphLink, GraphNode } from '../../types';
import { DebtFlowGraph } from '../DebtFlowGraph';
import { GraphDisplayControls } from '../debt-flow/GraphDisplayControls';
import {
  DEFAULT_VISIBLE_CATEGORIES,
  countGraphLinksByCategory,
  filterGraphData,
  type EdgeCategory,
  type GraphDisplayOptions,
} from '../debt-flow/graph-display-options';
import { DivergingBalanceBar } from '../DivergingBalanceBar';
import { GraphLegend } from './GraphLegend';

const GRAPH_TYPE_OPTIONS = [
  { id: 'simplified', label: 'ساده‌شده' },
  { id: 'full', label: 'همه‌ی هزینه‌ها' },
] as const;

interface MobileReportsSectionProps {
  graphType: 'full' | 'simplified';
  visibleNodes: GraphNode[];
  links: GraphLink[];
  nodeMap: Map<string, GraphNode>;
  myNetBalance: number;
  absNet: number;
  isDebtor: boolean;
  isCreditor: boolean;
  primaryCount: number;
  totalTransferAmount: number;
  confirmedSettlementsCount: number;
  confirmedSettlementsTotal: number;
  hasFormerMembers: boolean;
  hasConfirmedSettlements: boolean;
  displayOptions: GraphDisplayOptions;
  onDisplayOptionsChange: React.Dispatch<
    React.SetStateAction<GraphDisplayOptions>
  >;
  selectedMemberId: string | null;
  mobileGraphOpen: boolean;
  onGraphTypeChange: (type: 'full' | 'simplified') => void;
  onSelectMemberId: React.Dispatch<React.SetStateAction<string | null>>;
  onMobileGraphOpenChange: (open: boolean) => void;
}

export const MobileReportsSection: React.FC<MobileReportsSectionProps> = ({
  graphType,
  visibleNodes,
  links,
  nodeMap,
  myNetBalance,
  absNet,
  isDebtor,
  isCreditor,
  primaryCount,
  totalTransferAmount,
  confirmedSettlementsCount,
  confirmedSettlementsTotal,
  hasFormerMembers,
  hasConfirmedSettlements,
  displayOptions,
  onDisplayOptionsChange,
  selectedMemberId,
  mobileGraphOpen,
  onGraphTypeChange,
  onSelectMemberId,
  onMobileGraphOpenChange,
}) => {
  const categoryCounts = countGraphLinksByCategory(visibleNodes, links);
  const {
    filteredNodes: filteredGraphNodes,
    filteredLinks: filteredGraphLinks,
  } = filterGraphData(visibleNodes, links, displayOptions, graphType);

  const toggleCategory = (category: EdgeCategory) => {
    onDisplayOptionsChange((prev) => ({
      ...prev,
      visibleCategories: {
        ...prev.visibleCategories,
        [category]: !prev.visibleCategories[category],
      },
    }));
  };

  const resetCategories = () => {
    onDisplayOptionsChange((prev) => ({
      ...prev,
      visibleCategories: DEFAULT_VISIBLE_CATEGORIES,
    }));
  };
  const rankedMobileNodes = [...visibleNodes].sort((a, b) => {
    if (a.isCurrentUser !== b.isCurrentUser) return a.isCurrentUser ? -1 : 1;
    return b.balance - a.balance;
  });
  const maxAbsNodeBalance = Math.max(
    1,
    ...rankedMobileNodes.map((n) => Math.abs(n.balance)),
  );
  const activeSelectedNode = selectedMemberId
    ? (visibleNodes.find((n) => n.id === selectedMemberId) ?? null)
    : null;
  const filteredMobileLinks = activeSelectedNode
    ? links.filter(
        (l) =>
          l.from === activeSelectedNode.id || l.to === activeSelectedNode.id,
      )
    : links;

  const selectedSums = (() => {
    if (!activeSelectedNode) return { incoming: 0, outgoing: 0 };
    let incoming = 0;
    let outgoing = 0;
    for (const l of links) {
      if (l.to === activeSelectedNode.id) incoming += l.amount;
      if (l.from === activeSelectedNode.id) outgoing += l.amount;
    }
    return { incoming, outgoing };
  })();

  return (
    <>
      <div className="flex flex-col gap-3.5 lg:hidden">
        {/* Compact 3-Metric Summary Strip */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-secondary-20/80 bg-white p-3">
            <span className="block text-[11px] font-medium text-neutral-60">
              وضعیت شما
            </span>
            <span
              dir="ltr"
              className={`mt-1 block truncate text-start text-sm font-extrabold tabular-nums ${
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
            <span className="block text-[11px] font-medium text-neutral-60">
              {graphType === 'full' ? 'سهم هزینه‌ها' : 'تعداد پرداخت'}
            </span>
            <span className="mt-1 block text-sm font-extrabold text-primary-80 tabular-nums">
              {toPersianDigits(primaryCount)}{' '}
              <span className="text-[11px] font-medium text-neutral-60">
                مورد
              </span>
            </span>
          </div>

          <div className="rounded-2xl border border-primary-20/80 bg-white p-3">
            <span className="block text-[11px] font-medium text-neutral-60">
              {graphType === 'full' ? 'جمع سهم هزینه‌ها' : 'کل جابه‌جایی'}
            </span>
            <span className="mt-1 block truncate text-sm font-extrabold text-primary-80 tabular-nums">
              {formatNumber(totalTransferAmount)}{' '}
              <span className="text-[11px] font-medium text-neutral-60">ت</span>
            </span>
          </div>
        </div>

        {graphType === 'full' && confirmedSettlementsCount > 0 && (
          <div className="flex items-center justify-between rounded-2xl border border-success-30/60 bg-success-10/45 px-3.5 py-2 text-xs">
            <span className="font-semibold text-success-60">
              تسویه‌های تأییدشده ({toPersianDigits(confirmedSettlementsCount)}{' '}
              مورد)
            </span>
            <span className="font-extrabold text-success-60 tabular-nums">
              {formatNumber(confirmedSettlementsTotal)} تومان
            </span>
          </div>
        )}

        {/* Interactive Diverging Member Balances (Tap to Filter Flows) */}
        <section
          aria-label="تراز رتبه‌بندی‌شده اعضا"
          className="rounded-2xl border border-secondary-20/70 bg-white p-3.5"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-primary-80">
                تراز مالی اعضا
              </h2>
              <span className="block text-[11px] text-neutral-60">
                برای فیلتر پرداخت‌ها، هر عضو را لمس کنید
              </span>
            </div>
            <button
              type="button"
              onClick={() => onMobileGraphOpenChange(true)}
              className="flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-secondary-70 px-3 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-secondary-80 focus-visible:outline-2 focus-visible:outline-ring active:scale-97"
            >
              <Maximize2 className="size-3.5" />
              <span>نمایش گراف</span>
            </button>
          </div>

          <div className="mb-2 flex items-center justify-between px-1 text-[11px] font-medium text-neutral-60">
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

              const incomingSum = isSelected ? selectedSums.incoming : 0;
              const outgoingSum = isSelected ? selectedSums.outgoing : 0;

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() =>
                    onSelectMemberId((prev) =>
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
                      <UserAvatar
                        name={node.name}
                        avatarUrl={node.avatarUrl}
                        fallbackAvatarUrl={node.fallbackAvatarUrl}
                        size="xs"
                        className={`size-6.5 ring-1 ${
                          isFormer
                            ? 'ring-neutral-30/80'
                            : node.isCurrentUser
                              ? 'ring-secondary-60/50'
                              : 'ring-primary-20/80'
                        }`}
                      />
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

                  <DivergingBalanceBar
                    balance={node.balance}
                    maxAbs={maxAbsNodeBalance}
                    isFormer={isFormer}
                  />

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

        {/* Mobile Payments Breakdown */}
        <section
          aria-label="لیست پرداخت‌ها"
          className="rounded-2xl border border-secondary-20/70 bg-white p-3.5"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <h2 className="truncate text-sm font-bold text-primary-80">
                {activeSelectedNode
                  ? `پرداخت‌های ${activeSelectedNode.name}`
                  : graphType === 'full'
                    ? 'تمام بدهی‌های ثبت‌شده'
                    : 'پرداخت‌های ساده‌شده'}
              </h2>
              <span className="shrink-0 rounded-full bg-secondary-10 px-2 py-0.5 text-[11px] font-bold text-secondary-80 tabular-nums">
                {toPersianDigits(filteredMobileLinks.length)} مورد
              </span>
            </div>

            {activeSelectedNode && (
              <button
                type="button"
                onClick={() => onSelectMemberId(null)}
                className="flex min-h-10 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-neutral-20 bg-neutral-10 px-3 py-1 text-[11px] font-bold text-neutral-70 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span>نمایش همه</span>
                <X className="size-3" />
              </button>
            )}
          </div>

          {filteredMobileLinks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-secondary-20 bg-secondary-10/25 py-8 text-center text-caption text-neutral-60">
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
      <Dialog open={mobileGraphOpen} onOpenChange={onMobileGraphOpenChange}>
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
              <div className="flex items-center gap-2">
                <GraphDisplayControls
                  options={displayOptions}
                  onChange={onDisplayOptionsChange}
                  graphType={graphType}
                  variant="mobile"
                />
                <button
                  type="button"
                  onClick={() => onMobileGraphOpenChange(false)}
                  aria-label="بستن گراف"
                  className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-secondary-20 bg-white text-neutral-70 hover:bg-neutral-10 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <X className="size-4.5" />
                </button>
              </div>
            </div>

            <SegmentedSwitch
              options={GRAPH_TYPE_OPTIONS}
              value={graphType}
              onChange={onGraphTypeChange}
              equalGrid
              ariaLabel="حالت نمایش گراف بدهی در موبایل"
            />
          </div>

          <div className="min-h-0 flex-1">
            <DebtFlowGraph
              nodes={filteredGraphNodes}
              links={filteredGraphLinks}
              graphKey={`mobile-${graphType}-${String(mobileGraphOpen)}`}
              aggregateEdges={displayOptions.aggregateEdges}
              labelMode={displayOptions.labelMode}
              selectedMemberId={selectedMemberId}
              onSelectMemberId={(id) => onSelectMemberId(id)}
              className="h-full min-h-0 rounded-none border-0"
            />
          </div>

          <GraphLegend
            variant="mobile"
            graphType={graphType}
            hasConfirmedSettlements={hasConfirmedSettlements}
            hasFormerMembers={hasFormerMembers}
            visibleCategories={displayOptions.visibleCategories}
            categoryCounts={categoryCounts}
            onToggleCategory={toggleCategory}
            onResetCategories={resetCategories}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

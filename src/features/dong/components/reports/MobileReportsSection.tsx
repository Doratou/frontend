import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import React, { useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  ChevronLeft,
  Coins,
  FileText,
  GitGraph,
  X,
} from 'lucide-react';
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
import { GraphLegend } from './GraphLegend';

type BalanceFilter = 'all' | 'creditor' | 'debtor';

const MOBILE_PREVIEW_LIMIT = 5;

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
  const admin = useGroupAdminMode();
  const [balanceFilter, setBalanceFilter] = useState<BalanceFilter>('all');
  const [allMembersOpen, setAllMembersOpen] = useState(false);
  const [showAllPayments, setShowAllPayments] = useState(false);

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
  const creditorCount = rankedMobileNodes.filter((n) => n.balance > 0).length;
  const debtorCount = rankedMobileNodes.filter((n) => n.balance < 0).length;
  const filteredMobileNodes = rankedMobileNodes.filter((node) => {
    if (balanceFilter === 'creditor') return node.balance > 0;
    if (balanceFilter === 'debtor') return node.balance < 0;
    return true;
  });
  const visibleMobileNodes = filteredMobileNodes.slice(0, MOBILE_PREVIEW_LIMIT);
  const hasMoreMembers = filteredMobileNodes.length > MOBILE_PREVIEW_LIMIT;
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
  const visibleMobileLinks =
    showAllPayments || activeSelectedNode
      ? filteredMobileLinks
      : filteredMobileLinks.slice(0, MOBILE_PREVIEW_LIMIT);
  const hasMorePayments =
    !activeSelectedNode && filteredMobileLinks.length > MOBILE_PREVIEW_LIMIT;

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

  const renderBalanceFilters = () => (
    <div
      role="group"
      aria-label="فیلتر وضعیت تراز اعضا"
      className="grid grid-cols-3 gap-2"
    >
      <button
        type="button"
        aria-pressed={balanceFilter === 'all'}
        onClick={() => setBalanceFilter('all')}
        className={`inline-flex min-h-8.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-secondary-60 ${
          balanceFilter === 'all'
            ? 'border-secondary-70 bg-secondary-10/50 text-neutral-80'
            : 'border-neutral-20 bg-white text-neutral-70 hover:bg-neutral-10'
        }`}
      >
        <span>همه</span>
        <span
          className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold tabular-nums ${
            balanceFilter === 'all'
              ? 'bg-secondary-70 text-white'
              : 'bg-neutral-10 text-neutral-60'
          }`}
        >
          {toPersianDigits(rankedMobileNodes.length)}
        </span>
      </button>

      <button
        type="button"
        aria-pressed={balanceFilter === 'creditor'}
        onClick={() => setBalanceFilter('creditor')}
        className={`inline-flex min-h-8.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-bold whitespace-nowrap tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-secondary-60 ${
          balanceFilter === 'creditor'
            ? 'border-secondary-70 bg-secondary-70 text-white'
            : 'border-secondary-70/25 bg-secondary-10/45 text-secondary-80 hover:bg-secondary-10/75'
        }`}
      >
        <span
          aria-hidden="true"
          className={`size-1.5 rounded-full ${
            balanceFilter === 'creditor' ? 'bg-white' : 'bg-secondary-60'
          }`}
        />
        <span>طلبکاران ({toPersianDigits(creditorCount)})</span>
      </button>

      <button
        type="button"
        aria-pressed={balanceFilter === 'debtor'}
        onClick={() => setBalanceFilter('debtor')}
        className={`inline-flex min-h-8.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-bold whitespace-nowrap tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-secondary-60 ${
          balanceFilter === 'debtor'
            ? 'border-danger-40 bg-danger-40 text-white'
            : 'border-danger-20/70 bg-danger-10/60 text-danger-50 hover:bg-danger-10'
        }`}
      >
        <span
          aria-hidden="true"
          className={`size-1.5 rounded-full ${
            balanceFilter === 'debtor' ? 'bg-white' : 'bg-danger-40'
          }`}
        />
        <span>بدهکاران ({toPersianDigits(debtorCount)})</span>
      </button>
    </div>
  );

  const renderMemberRow = (node: GraphNode) => {
    const isPos = node.balance > 0;
    const isNeg = node.balance < 0;
    const isFormer = Boolean(node.isFormerMember);
    const isSelected = activeSelectedNode?.id === node.id;
    const pct =
      node.balance === 0
        ? 0
        : Math.max(
            12,
            Math.round((Math.abs(node.balance) / maxAbsNodeBalance) * 100),
          );

    const incomingSum = isSelected ? selectedSums.incoming : 0;
    const outgoingSum = isSelected ? selectedSums.outgoing : 0;

    return (
      <button
        key={node.id}
        type="button"
        aria-pressed={isSelected}
        onClick={() =>
          onSelectMemberId((prev) => (prev === node.id ? null : node.id))
        }
        className={`flex w-full cursor-pointer flex-col gap-1.5 px-1 py-2.5 text-start transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
          isSelected
            ? 'rounded-xl bg-secondary-10/35 px-2'
            : 'hover:bg-neutral-10/40'
        }`}
      >
        <div className="grid w-full grid-cols-[minmax(0,1fr)_4.75rem_5.5rem] items-center gap-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <UserAvatar
              name={node.name}
              avatarUrl={node.avatarUrl}
              fallbackAvatarUrl={node.fallbackAvatarUrl}
              size="sm"
              className={`size-8 shrink-0 ring-1 ${
                isFormer
                  ? 'ring-neutral-30/80'
                  : node.isCurrentUser
                    ? 'ring-secondary-60/60'
                    : 'ring-neutral-20/80'
              }`}
            />
            <div className="min-w-0">
              <span
                className={`block truncate text-xs font-bold ${
                  isFormer ? 'text-[#6b7280]' : 'text-neutral-80'
                }`}
              >
                {node.name}
              </span>
              {isFormer && (
                <span className="inline-block rounded-full bg-[#f3f4f6] px-1.5 py-0.5 text-[10px] font-medium text-[#6b7280]">
                  خارج‌شده
                </span>
              )}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="relative flex h-6 w-full items-center"
          >
            <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-neutral-20" />
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-neutral-10">
              <div
                className={`flex h-full flex-1 justify-end overflow-hidden ${
                  isPos && !isFormer ? 'bg-secondary-10/65' : ''
                }`}
              >
                {isPos && (
                  <span
                    style={{ width: `${pct}%` }}
                    className={`h-full rounded-r-full transition-all duration-300 ${
                      isFormer ? 'bg-[#9ca3af]' : 'bg-secondary-60'
                    }`}
                  />
                )}
              </div>
              <div
                className={`flex h-full flex-1 justify-start overflow-hidden ${
                  isNeg && !isFormer ? 'bg-danger-10/65' : ''
                }`}
              >
                {isNeg && (
                  <span
                    style={{ width: `${pct}%` }}
                    className={`h-full rounded-l-full transition-all duration-300 ${
                      isFormer ? 'bg-[#9ca3af]' : 'bg-danger-40'
                    }`}
                  />
                )}
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-col items-end gap-1 text-end">
            <span
              dir="ltr"
              className={`inline-block text-[11px] font-extrabold whitespace-nowrap tabular-nums ${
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
                ? '۰ تومان'
                : `${isPos ? '+' : '-'}${formatNumber(Math.abs(node.balance))} ت`}
            </span>

            <span
              className={`inline-flex rounded-md px-1.5 py-0.5 text-[9px] leading-none font-bold ${
                isFormer
                  ? 'bg-neutral-20/70 text-[#6b7280]'
                  : isPos
                    ? 'bg-secondary-10 text-secondary-70'
                    : isNeg
                      ? 'bg-danger-10 text-danger-50'
                      : 'bg-neutral-20/70 text-neutral-60'
              }`}
            >
              {node.balance === 0 ? 'تسویه' : isPos ? 'طلبکار' : 'بدهکار'}
            </span>
          </div>
        </div>

        {isSelected && (
          <div className="flex w-full items-center justify-between gap-2 border-t border-secondary-20/60 pt-1.5 text-[11px] font-semibold">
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
  };

  return (
    <>
      <div className="flex flex-col gap-3.5 lg:hidden">
        {/* Unified 2-Column Mobile Summary Card */}
        <section
          aria-label="خلاصه وضعیت مالی شما در گزارش"
          className="grid grid-cols-2 overflow-hidden rounded-2xl border border-neutral-20/80 bg-white shadow-2xs"
        >
          <div className="flex min-w-0 flex-col divide-y divide-neutral-20/80 border-e border-neutral-20/80">
            <div className="flex items-center gap-2 px-2.5 py-2.5">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-neutral-10 text-neutral-70"
              >
                <FileText className="size-4" strokeWidth={1.8} />
              </span>
              <div className="min-w-0">
                <span className="block truncate text-[10px] font-medium text-neutral-60">
                  {graphType === 'full' ? 'سهم هزینه‌ها' : 'تعداد پرداخت'}
                </span>
                <span className="mt-0.5 block truncate text-xs font-extrabold text-neutral-80 tabular-nums">
                  {toPersianDigits(primaryCount)} مورد
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 px-2.5 py-2.5">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-neutral-10 text-neutral-70"
              >
                <Coins className="size-4" strokeWidth={1.8} />
              </span>
              <div className="min-w-0">
                <span className="block truncate text-[10px] font-medium text-neutral-60">
                  {graphType === 'full' ? 'جمع سهم هزینه‌ها' : 'کل جابه‌جایی'}
                </span>
                <span className="mt-0.5 block truncate text-[11px] font-extrabold text-neutral-80 tabular-nums min-[390px]:text-xs">
                  {formatNumber(totalTransferAmount)} تومان
                </span>
              </div>
            </div>
          </div>

          {!admin && <div className="flex min-w-0 flex-col items-center justify-center gap-1 px-2 py-2.5 text-center">
            <span className="text-[10px] font-medium text-neutral-60">
              وضعیت شما
            </span>
            <span
              className={`inline-flex rounded-full px-2 py-0.5 text-[9px] leading-none font-bold ${
                isDebtor
                  ? 'bg-danger-40 text-white'
                  : isCreditor
                    ? 'bg-secondary-70 text-white'
                    : 'bg-neutral-20 text-primary-80'
              }`}
            >
              {isDebtor ? 'بدهکار' : isCreditor ? 'طلبکار' : 'تسویه'}
            </span>
            <div className="mt-0.5 flex max-w-full items-baseline justify-center gap-1 whitespace-nowrap text-neutral-80">
              {myNetBalance === 0 ? (
                <span className="text-sm font-extrabold tabular-nums">
                  ۰ تومان
                </span>
              ) : (
                <>
                  <span
                    dir="ltr"
                    className={`leading-tight font-extrabold tabular-nums ${
                      absNet >= 10_000_000
                        ? 'text-[13px] min-[390px]:text-sm'
                        : 'text-sm min-[390px]:text-[15px]'
                    }`}
                  >
                    {`${isCreditor ? '+' : '-'}${formatNumber(absNet)}`}
                  </span>
                  <span className="text-[10px] font-bold min-[390px]:text-[11px]">
                    تومان
                  </span>
                </>
              )}
            </div>
          </div>}
        </section>

        {/* Member Financial Balances Card */}
        <section
          aria-label="تراز مالی اعضا"
          className="rounded-2xl border border-neutral-20/80 bg-white p-3.5 shadow-2xs"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <h2 className="truncate text-sm font-bold text-neutral-80">
                تراز مالی اعضا
              </h2>
              <span className="shrink-0 rounded-full bg-neutral-10 px-2 py-0.5 text-[11px] font-medium text-neutral-60 tabular-nums">
                {toPersianDigits(rankedMobileNodes.length)} عضو
              </span>
            </div>

            <button
              type="button"
              onClick={() => onMobileGraphOpenChange(true)}
              className="flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-neutral-20 bg-white px-3 text-xs font-bold text-secondary-70 transition-colors hover:bg-neutral-10/60 focus-visible:outline-2 focus-visible:outline-secondary-60 active:scale-97"
            >
              <BarChart3 className="size-3.5" aria-hidden="true" />
              <span>نمایش گراف</span>
            </button>
          </div>

          <div className="mb-3">{renderBalanceFilters()}</div>

          {visibleMobileNodes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-20 py-6 text-center text-caption text-neutral-60">
              عضوی در این دسته وجود ندارد.
            </div>
          ) : (
            <div className="divide-y divide-neutral-20/60">
              {visibleMobileNodes.map((node) => renderMemberRow(node))}
            </div>
          )}

          {hasMoreMembers && (
            <button
              type="button"
              onClick={() => setAllMembersOpen(true)}
              className="mt-1 flex min-h-10 w-full cursor-pointer items-center justify-center gap-1 border-t border-neutral-20/70 pt-2.5 text-xs font-bold text-neutral-80 transition-colors hover:text-secondary-70 focus-visible:outline-2 focus-visible:outline-secondary-60"
            >
              <span>
                مشاهده همه {toPersianDigits(filteredMobileNodes.length)} عضو
              </span>
              <ChevronLeft aria-hidden="true" className="size-3.5" />
            </button>
          )}
        </section>

        {/* Mobile Payments Breakdown */}
        <section
          aria-label="لیست پرداخت‌ها"
          className="rounded-2xl border border-neutral-20/80 bg-white p-3.5 shadow-2xs"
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
              <span className="shrink-0 rounded-full bg-neutral-10 px-2 py-0.5 text-[11px] font-bold text-neutral-70 tabular-nums">
                {toPersianDigits(filteredMobileLinks.length)} مورد
              </span>
            </div>

            {activeSelectedNode ? (
              <button
                type="button"
                onClick={() => onSelectMemberId(null)}
                className="flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-neutral-20 bg-neutral-10 px-2.5 py-1 text-[11px] font-bold text-neutral-70 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span>نمایش همه</span>
                <X className="size-3" />
              </button>
            ) : hasMorePayments ? (
              <button
                type="button"
                onClick={() => setShowAllPayments((prev) => !prev)}
                className="shrink-0 cursor-pointer rounded-lg px-1.5 py-1 text-xs font-bold text-secondary-70 transition-colors hover:bg-secondary-10/50 focus-visible:outline-2 focus-visible:outline-ring"
              >
                {showAllPayments ? 'نمایش کمتر' : 'مشاهده همه'}
              </button>
            ) : null}
          </div>

          {filteredMobileLinks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-secondary-20 bg-secondary-10/25 py-8 text-center text-caption text-neutral-60">
              تراکنشی برای نمایش وجود ندارد.
            </div>
          ) : (
            <div className="divide-y divide-neutral-20/70">
              {visibleMobileLinks.map((link) => {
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
                      <UserAvatar
                        name={fromNode?.name ?? 'عضو'}
                        avatarUrl={fromNode?.avatarUrl}
                        fallbackAvatarUrl={fromNode?.fallbackAvatarUrl}
                        size="xs"
                        className="size-6 shrink-0 ring-1 ring-neutral-20"
                      />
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
                      <UserAvatar
                        name={toNode?.name ?? 'عضو'}
                        avatarUrl={toNode?.avatarUrl}
                        fallbackAvatarUrl={toNode?.fallbackAvatarUrl}
                        size="xs"
                        className="size-6 shrink-0 ring-1 ring-neutral-20"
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
                      {formatNumber(link.amount)} تومان
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Mobile Fullscreen All Member Balances Page */}
      <Dialog open={allMembersOpen} onOpenChange={setAllMembersOpen}>
        <DialogContent className="fixed inset-0 flex h-dvh max-h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col overflow-hidden rounded-none bg-white p-0">
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-20 bg-white px-4 py-3.5">
            <div className="flex min-w-0 items-center gap-2">
              <DialogTitle className="truncate text-sm font-bold text-neutral-80">
                تراز مالی اعضا
              </DialogTitle>
              <span className="shrink-0 rounded-full bg-neutral-10 px-2 py-0.5 text-[11px] font-medium text-neutral-60 tabular-nums">
                {toPersianDigits(rankedMobileNodes.length)} عضو
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAllMembersOpen(false)}
              aria-label="بستن"
              className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-neutral-20 bg-white text-neutral-60 transition-colors hover:bg-neutral-10 focus-visible:outline-2 focus-visible:outline-secondary-60"
            >
              <X className="size-4.5" />
            </button>
          </header>

          <div className="shrink-0 border-b border-neutral-10 bg-white px-4 py-3">
            {renderBalanceFilters()}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-2">
            {filteredMobileNodes.length === 0 ? (
              <div className="my-6 rounded-xl border border-dashed border-neutral-20 py-8 text-center text-caption text-neutral-60">
                عضوی در این دسته وجود ندارد.
              </div>
            ) : (
              <div className="divide-y divide-neutral-20/60">
                {filteredMobileNodes.map((node) => renderMemberRow(node))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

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

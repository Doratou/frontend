import { ShareCard } from '@/components/custom/share-card';
import React, { Suspense, lazy, useState } from 'react';
import { Check, ChevronDown, GitGraph, Info, ListFilter } from 'lucide-react';
import { SegmentedSwitch } from '@/components/custom/segmented-switch';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useMediaQuery } from '@/hooks/use-media-query';
import type { ApiGraphSummary, ApiRawExpenseGraph } from '../api/dong-api';
import type { GraphLink, GraphNode } from '../types';
import {
  DEFAULT_GRAPH_DISPLAY_OPTIONS,
  type GraphDisplayOptions,
} from './debt-flow/graph-display-options';
import { MobileReportsSection } from './reports/MobileReportsSection';

const DesktopReportsSection = lazy(() =>
  import('./reports/DesktopReportsSection').then((m) => ({
    default: m.DesktopReportsSection,
  })),
);

const GRAPH_TYPE_OPTIONS = [
  { id: 'simplified', label: 'ساده‌شده' },
  { id: 'full', label: 'همه‌ی هزینه‌ها' },
] as const;

interface DongReportsTabProps {
  nodes: GraphNode[];
  fullLinks: GraphLink[];
  simplifiedLinks: GraphLink[];
  myNetBalance: number;
  rawSummary?: ApiRawExpenseGraph['summary'];
  settlementSummary?: ApiGraphSummary;
  isOptimal?: boolean;
  isFinal?: boolean;
}

export const DongReportsTab: React.FC<DongReportsTabProps> = ({
  nodes,
  fullLinks,
  simplifiedLinks,
  myNetBalance,
  rawSummary,
  settlementSummary,
  isOptimal,
  isFinal,
}) => {
  const [graphType, setGraphType] = useState<'full' | 'simplified'>('full');
  const [displayOptions, setDisplayOptions] = useState<GraphDisplayOptions>(
    DEFAULT_GRAPH_DISPLAY_OPTIONS,
  );
  const [mobileGraphOpen, setMobileGraphOpen] = useState(false);
  const [selectedMobileMemberId, setSelectedMobileMemberId] = useState<
    string | null
  >(null);
  const isDesktopReports = useMediaQuery('(min-width: 64rem)');

  const formerMemberIds = new Set(
    nodes.filter((n) => n.isFormerMember).map((n) => n.id),
  );
  const hasFormerMembers = formerMemberIds.size > 0;

  const visibleNodes =
    graphType === 'simplified' ? nodes.filter((n) => !n.isFormerMember) : nodes;
  const links: GraphLink[] =
    graphType === 'full'
      ? fullLinks
      : simplifiedLinks.filter(
          (l) => !formerMemberIds.has(l.from) && !formerMemberIds.has(l.to),
        );

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const absNet = Math.abs(myNetBalance);
  const isDebtor = myNetBalance < 0;
  const isCreditor = myNetBalance > 0;
  const hasConfirmedSettlements = links.some(
    (l) => l.kind === 'confirmed_settlement',
  );

  // Per API docs, expense shares and confirmed settlements describe different events
  // and must be displayed separately rather than summed together.
  const fullShareLinks = fullLinks.filter(
    (l) => l.kind !== 'confirmed_settlement',
  );
  const fullSettlementLinks = fullLinks.filter(
    (l) => l.kind === 'confirmed_settlement',
  );
  const expenseSharesCount =
    rawSummary?.expense_shares.count ?? fullShareLinks.length;
  const expenseSharesTotal =
    rawSummary?.expense_shares.total_amount_toman ??
    fullShareLinks.reduce((acc, l) => acc + l.amount, 0);
  const confirmedSettlementsCount =
    rawSummary?.confirmed_settlements.count ?? fullSettlementLinks.length;
  const confirmedSettlementsTotal =
    rawSummary?.confirmed_settlements.total_amount_toman ??
    fullSettlementLinks.reduce((acc, l) => acc + l.amount, 0);

  const simplifiedCount = settlementSummary?.count ?? links.length;
  const simplifiedTotal =
    settlementSummary?.total_amount_toman ??
    links.reduce((acc, l) => acc + l.amount, 0);

  const primaryCount =
    graphType === 'full' ? expenseSharesCount : simplifiedCount;
  const totalTransferAmount =
    graphType === 'full' ? expenseSharesTotal : simplifiedTotal;

  const activeGraphTypeLabel =
    GRAPH_TYPE_OPTIONS.find((opt) => opt.id === graphType)?.label ??
    'همه‌ی هزینه‌ها';

  return (
    <div className="flex flex-col gap-3.5 sm:gap-6">
      {/* Mobile Graph Mode Dropdown (< sm) */}
      <div className="flex items-center justify-between gap-2 sm:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="حالت نمایش گزارش بدهی"
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg! border border-secondary-60 bg-secondary-10/35 px-3 text-button-sm font-bold text-secondary-80 shadow-2xs transition-colors hover:bg-secondary-10/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ListFilter
              className="size-4 shrink-0 text-secondary-70"
              aria-hidden="true"
            />
            <span className="whitespace-nowrap">{activeGraphTypeLabel}</span>
            <ChevronDown
              className="size-4 shrink-0 text-secondary-70"
              aria-hidden="true"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-52 rounded-2xl border-secondary-30/80 p-1.5 shadow-xl">
            {GRAPH_TYPE_OPTIONS.map((option) => {
              const isSelected = option.id === graphType;
              return (
                <DropdownMenuItem
                  key={option.id}
                  onClick={() => setGraphType(option.id)}
                  className={
                    isSelected
                      ? 'min-h-11 justify-between rounded-xl bg-secondary-10 px-3.5 py-2.5 text-sm font-bold text-secondary-80'
                      : 'min-h-11 justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-neutral-70'
                  }
                >
                  <span>{option.label}</span>
                  {isSelected ? (
                    <Check
                      className="size-4 shrink-0 text-secondary-70"
                      aria-hidden="true"
                    />
                  ) : null}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        {graphType === 'simplified' && isFinal && (
          <span className="rounded-full border border-neutral-30 bg-neutral-10 px-2.5 py-1 text-[11px] font-bold text-neutral-70">
            برنامه نهایی‌شده
          </span>
        )}
      </div>

      {/* Desktop Top Controls: Title & Switcher Full vs Simplified (>= sm) */}
      <div className="hidden items-center justify-between gap-3 sm:flex">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
            <GitGraph className="size-4" />
          </div>
          <span className="text-base font-bold text-primary-80">
            گزارش بدهی و بستانکاری اعضا
          </span>
          {graphType === 'simplified' && isFinal && (
            <span className="rounded-full border border-neutral-30 bg-neutral-10 px-2.5 py-0.5 text-[11px] font-bold text-neutral-70">
              برنامه نهایی‌شده
            </span>
          )}
        </div>

        <SegmentedSwitch
          options={GRAPH_TYPE_OPTIONS}
          value={graphType}
          onChange={setGraphType}
          ariaLabel="حالت نمایش گراف بدهی"
        />
      </div>

      {graphType === 'simplified' && isOptimal === false && (
        <div className="flex items-center gap-2 rounded-2xl border border-warning-30/80 bg-warning-10/60 px-3.5 py-2.5 text-xs font-medium text-warning-60">
          <Info className="size-4 shrink-0" />
          <span>
            با توجه به پیچیدگی گراف، یک برنامه تسویه معتبر (نزدیک به بهینه)
            نمایش داده شده است.
          </span>
        </div>
      )}

      {nodes.length > 0 && (
        <ShareCard
          title={graphType === 'full' ? 'خلاصهٔ دنگ' : 'خلاصهٔ برنامهٔ تسویه'}
          lines={
            graphType === 'full'
              ? [
                  'جمع سهم‌های هزینه (' +
                    expenseSharesCount.toLocaleString('fa-IR') +
                    ' مورد)',
                  expenseSharesTotal.toLocaleString('fa-IR') + ' تومان',
                  'تسویه‌های تأییدشده (' +
                    confirmedSettlementsCount.toLocaleString('fa-IR') +
                    ' مورد)',
                  confirmedSettlementsTotal.toLocaleString('fa-IR') + ' تومان',
                ]
              : [
                  simplifiedCount.toLocaleString('fa-IR') + ' انتقال',
                  simplifiedTotal.toLocaleString('fa-IR') + ' تومان',
                  isFinal ? 'نهایی' : 'پیشنهادی',
                ]
          }
        />
      )}
      {isDesktopReports ? (
        <Suspense
          fallback={
            <div className="hidden h-96 animate-pulse rounded-2xl border border-secondary-20/70 bg-card lg:block" />
          }
        >
          <DesktopReportsSection
            graphType={graphType}
            visibleNodes={visibleNodes}
            links={links}
            nodeMap={nodeMap}
            absNet={absNet}
            isDebtor={isDebtor}
            isCreditor={isCreditor}
            primaryCount={primaryCount}
            totalTransferAmount={totalTransferAmount}
            confirmedSettlementsCount={confirmedSettlementsCount}
            confirmedSettlementsTotal={confirmedSettlementsTotal}
            hasFormerMembers={hasFormerMembers}
            hasConfirmedSettlements={hasConfirmedSettlements}
            displayOptions={displayOptions}
            onDisplayOptionsChange={setDisplayOptions}
          />
        </Suspense>
      ) : (
        <MobileReportsSection
          graphType={graphType}
          visibleNodes={visibleNodes}
          links={links}
          nodeMap={nodeMap}
          myNetBalance={myNetBalance}
          absNet={absNet}
          isDebtor={isDebtor}
          isCreditor={isCreditor}
          primaryCount={primaryCount}
          totalTransferAmount={totalTransferAmount}
          hasFormerMembers={hasFormerMembers}
          hasConfirmedSettlements={hasConfirmedSettlements}
          displayOptions={displayOptions}
          onDisplayOptionsChange={setDisplayOptions}
          selectedMemberId={selectedMobileMemberId}
          mobileGraphOpen={mobileGraphOpen}
          onGraphTypeChange={setGraphType}
          onSelectMemberId={setSelectedMobileMemberId}
          onMobileGraphOpenChange={setMobileGraphOpen}
        />
      )}
    </div>
  );
};

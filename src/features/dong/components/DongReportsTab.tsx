import React, { useState } from 'react';
import { GitGraph } from 'lucide-react';
import type { GraphLink, GraphNode } from '../types';
import { DongSegmentedSwitch } from './DongSegmentedSwitch';
import { DesktopReportsSection } from './reports/DesktopReportsSection';
import { MobileReportsSection } from './reports/MobileReportsSection';

const GRAPH_TYPE_OPTIONS = [
  { id: 'simplified', label: 'ساده‌شده' },
  { id: 'full', label: 'همه‌ی هزینه‌ها' },
] as const;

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
    graphType === 'simplified' ? nodes.filter((n) => !n.isFormerMember) : nodes;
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
  const hasConfirmedSettlements = links.some(
    (l) => l.kind === 'confirmed_settlement',
  );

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

      <MobileReportsSection
        graphType={graphType}
        visibleNodes={visibleNodes}
        links={links}
        nodeMap={nodeMap}
        myNetBalance={myNetBalance}
        absNet={absNet}
        isDebtor={isDebtor}
        isCreditor={isCreditor}
        totalTransferAmount={totalTransferAmount}
        hasFormerMembers={hasFormerMembers}
        hasConfirmedSettlements={hasConfirmedSettlements}
        selectedMemberId={selectedMobileMemberId}
        mobileGraphOpen={mobileGraphOpen}
        onGraphTypeChange={setGraphType}
        onSelectMemberId={setSelectedMobileMemberId}
        onMobileGraphOpenChange={setMobileGraphOpen}
      />

      <DesktopReportsSection
        graphType={graphType}
        visibleNodes={visibleNodes}
        links={links}
        nodeMap={nodeMap}
        absNet={absNet}
        isDebtor={isDebtor}
        isCreditor={isCreditor}
        totalTransferAmount={totalTransferAmount}
        hasFormerMembers={hasFormerMembers}
        hasConfirmedSettlements={hasConfirmedSettlements}
      />
    </div>
  );
};

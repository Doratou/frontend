import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import React from 'react';
import { formatNumber } from '@/utils/format';
import type { ApiGroupStatus } from '../api/dong-api';
import type {
  DongMember,
  Expense,
  ExpenseFilter,
  Receipt,
  SettlementSuggestion,
} from '../types';
import { DesktopOverviewActivity } from './overview/DesktopOverviewActivity';
import { DesktopOverviewHero } from './overview/DesktopOverviewHero';
import type { MobileFullscreenSection } from './overview/MobileOverviewFullscreen';
import { MobileOverviewSection } from './overview/MobileOverviewSection';

interface DongOverviewTabProps {
  groupName?: string;
  groupStatus?: ApiGroupStatus;
  settlementDeadlineAt?: string | null;
  members: DongMember[];
  settlements: SettlementSuggestion[];
  recentExpenses: Expense[];
  pendingReceipts: Receipt[];
  pendingReceiptsCount?: number;
  totalGroupExpenses: number;
  myShareTotal: number;
  myPaidTotal: number;
  myNetBalance: number;
  canCreateExpenses?: boolean;
  canRegisterPayments?: boolean;
  settlementInstruction?: string;
  busyReceiptIds?: Set<string>;
  onOpenRegisterReceipt: (receiverId?: string, amount?: number) => void;
  onRegisterNewExpense?: () => void;
  onOpenExpenseDetails: (expense: Expense) => void;
  onOpenReceiptDetails?: (receipt: Receipt) => void;
  onViewReports: () => void;
  onViewAllExpenses: () => void;
  onOpenExpenses?: (filter: ExpenseFilter) => void;
  onOpenPendingReceipts?: () => void;
  onApproveReceipt: (receipt: Receipt) => void;
  onRejectReceipt: (receipt: Receipt) => void;
  mobileDetailSection?: MobileFullscreenSection;
  onMobileDetailSectionChange?: (section: MobileFullscreenSection) => void;
}

export const DongOverviewTab: React.FC<DongOverviewTabProps> = ({
  groupName = 'اکیپ',
  groupStatus,
  settlementDeadlineAt,
  members,
  settlements,
  recentExpenses,
  pendingReceipts,
  pendingReceiptsCount,
  totalGroupExpenses,
  myShareTotal,
  myPaidTotal,
  myNetBalance,
  canCreateExpenses = true,
  canRegisterPayments = true,
  settlementInstruction,
  busyReceiptIds,
  onOpenRegisterReceipt,
  onRegisterNewExpense,
  onOpenExpenseDetails,
  onOpenReceiptDetails,
  onViewReports,
  onViewAllExpenses,
  onOpenExpenses,
  onOpenPendingReceipts,
  onApproveReceipt,
  onRejectReceipt,
  mobileDetailSection,
  onMobileDetailSectionChange,
}) => {
  const admin = useGroupAdminMode();
  const absNet = Math.abs(myNetBalance);
  const isDebtor = myNetBalance < 0;
  const isCreditor = myNetBalance > 0;
  const resolvedPendingCount = pendingReceiptsCount ?? pendingReceipts.length;
  const myFirstOutgoing = settlements.find((s) => s.fromMember.isCurrentUser);

  const sortedMembersByAbs = [...members].sort(
    (a, b) => Math.abs(b.balance) - Math.abs(a.balance),
  );
  const topBalancePreview = sortedMembersByAbs
    .slice(0, 2)
    .map(
      (m) =>
        `${m.name} ${m.balance > 0 ? '+' : m.balance < 0 ? '-' : ''}${formatNumber(Math.abs(m.balance))}`,
    )
    .join(' • ');

  return (
    <div className="@container/overview flex flex-col gap-5 sm:gap-6">
      {!admin && <MobileOverviewSection
        groupName={groupName}
        groupStatus={groupStatus}
        settlementDeadlineAt={settlementDeadlineAt}
        members={members}
        settlements={settlements}
        recentExpenses={recentExpenses}
        pendingReceipts={pendingReceipts}
        resolvedPendingCount={resolvedPendingCount}
        totalGroupExpenses={totalGroupExpenses}
        myShareTotal={myShareTotal}
        myPaidTotal={myPaidTotal}
        myNetBalance={myNetBalance}
        absNet={absNet}
        isDebtor={isDebtor}
        canCreateExpenses={canCreateExpenses}
        canRegisterPayments={canRegisterPayments}
        settlementInstruction={settlementInstruction}
        myFirstOutgoing={myFirstOutgoing}
        topBalancePreview={topBalancePreview}
        busyReceiptIds={busyReceiptIds}
        onOpenRegisterReceipt={onOpenRegisterReceipt}
        onRegisterNewExpense={onRegisterNewExpense}
        onOpenExpenseDetails={onOpenExpenseDetails}
        onOpenReceiptDetails={onOpenReceiptDetails}
        onViewReports={onViewReports}
        onViewAllExpenses={onViewAllExpenses}
        onOpenExpenses={onOpenExpenses}
        onOpenPendingReceipts={onOpenPendingReceipts}
        onApproveReceipt={onApproveReceipt}
        onRejectReceipt={onRejectReceipt}
        mobileDetailSection={mobileDetailSection}
        onMobileDetailSectionChange={onMobileDetailSectionChange}
      />}

      <DesktopOverviewHero
        groupName={groupName}
        groupStatus={groupStatus}
        settlementDeadlineAt={settlementDeadlineAt}
        absNet={absNet}
        isDebtor={isDebtor}
        isCreditor={isCreditor}
        totalGroupExpenses={totalGroupExpenses}
        myShareTotal={myShareTotal}
        myPaidTotal={myPaidTotal}
        resolvedPendingCount={resolvedPendingCount}
        canCreateExpenses={canCreateExpenses}
        canRegisterPayments={canRegisterPayments}
        settlementInstruction={settlementInstruction}
        myFirstOutgoing={myFirstOutgoing}
        onRegisterNewExpense={onRegisterNewExpense}
        onOpenRegisterReceipt={onOpenRegisterReceipt}
        onViewReports={onViewReports}
      />

      <DesktopOverviewActivity
        members={members}
        settlements={settlements}
        recentExpenses={recentExpenses}
        pendingReceipts={pendingReceipts}
        canRegisterPayments={canRegisterPayments}
        busyReceiptIds={busyReceiptIds}
        onOpenRegisterReceipt={onOpenRegisterReceipt}
        onOpenExpenseDetails={onOpenExpenseDetails}
        onOpenReceiptDetails={onOpenReceiptDetails}
        onViewReports={onViewReports}
        onViewAllExpenses={onViewAllExpenses}
        onApproveReceipt={onApproveReceipt}
        onRejectReceipt={onRejectReceipt}
      />
    </div>
  );
};

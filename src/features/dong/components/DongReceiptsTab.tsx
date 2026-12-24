import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { useState } from 'react';
import type { ApiSettlementDirectionCounts } from '../api/dong-api';
import { RECEIPTS_PAGE_SIZE } from '../constants';
import type { Receipt, ReceiptTabFilter } from '../types';
import { DesktopReceiptsSection } from './receipts/DesktopReceiptsSection';
import { MobileReceiptsSection } from './receipts/MobileReceiptsSection';
import { computeReceiptCounts } from './receipts/receipt-filters';

interface DongReceiptsTabProps {
  receivedReceipts: Receipt[];
  sentReceipts: Receipt[];
  isReceivedFetching?: boolean;
  isSentFetching?: boolean;
  receivedTotalCount: number;
  sentTotalCount: number;
  receivedCounts?: ApiSettlementDirectionCounts;
  sentCounts?: ApiSettlementDirectionCounts;
  receivedFilter: ReceiptTabFilter;
  sentFilter: ReceiptTabFilter;
  receivedPage: number;
  sentPage: number;
  canRegisterPayments?: boolean;
  busyReceiptIds?: Set<string>;
  onReceivedFilterChange: (filter: ReceiptTabFilter) => void;
  onSentFilterChange: (filter: ReceiptTabFilter) => void;
  onReceivedPageChange: (page: number) => void;
  onSentPageChange: (page: number) => void;
  onRegisterNewReceipt: () => void;
  onOpenReceiptDetails: (receipt: Receipt) => void;
  onApproveReceipt: (receipt: Receipt) => void;
  onRejectReceipt: (receipt: Receipt) => void;
  onDeleteReceipt?: (receipt: Receipt) => Promise<boolean | void> | void;
}

export function DongReceiptsTab({
  receivedReceipts,
  sentReceipts,
  isReceivedFetching = false,
  isSentFetching = false,
  receivedTotalCount,
  sentTotalCount,
  receivedCounts,
  sentCounts,
  receivedFilter,
  sentFilter,
  receivedPage,
  sentPage,
  canRegisterPayments = true,
  busyReceiptIds,
  onReceivedFilterChange,
  onSentFilterChange,
  onReceivedPageChange,
  onSentPageChange,
  onRegisterNewReceipt,
  onOpenReceiptDetails,
  onApproveReceipt,
  onRejectReceipt,
  onDeleteReceipt,
}: DongReceiptsTabProps) {
  'use memo';

  const [mobileDirection, setMobileDirection] = useState<'received' | 'sent'>(
    'received',
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const receivedTotalPages = Math.max(
    1,
    Math.ceil(receivedTotalCount / RECEIPTS_PAGE_SIZE),
  );
  const safeReceivedPage = Math.min(receivedPage, receivedTotalPages);

  const sentTotalPages = Math.max(
    1,
    Math.ceil(sentTotalCount / RECEIPTS_PAGE_SIZE),
  );
  const safeSentPage = Math.min(sentPage, sentTotalPages);

  const resolvedReceivedCounts = computeReceiptCounts(
    receivedReceipts,
    receivedCounts,
  );
  const resolvedSentCounts = computeReceiptCounts(sentReceipts, sentCounts);

  const activeMobileFilter =
    mobileDirection === 'received' ? receivedFilter : sentFilter;
  const setActiveMobileFilter =
    mobileDirection === 'received'
      ? onReceivedFilterChange
      : onSentFilterChange;
  const activeMobileFilteredTotal =
    mobileDirection === 'received' ? receivedTotalCount : sentTotalCount;
  const activeMobilePaginated =
    mobileDirection === 'received' ? receivedReceipts : sentReceipts;
  const activeMobilePage =
    mobileDirection === 'received' ? safeReceivedPage : safeSentPage;
  const setActiveMobilePage =
    mobileDirection === 'received' ? onReceivedPageChange : onSentPageChange;

  const mobileCounts =
    mobileDirection === 'received'
      ? resolvedReceivedCounts
      : resolvedSentCounts;
  const activeMobileFetching =
    mobileDirection === 'received' ? isReceivedFetching : isSentFetching;

  const admin = useGroupAdminMode();
  const pendingReceivedCount = resolvedReceivedCounts.pending;

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {!admin && <MobileReceiptsSection
        mobileDirection={mobileDirection}
        receivedCount={resolvedReceivedCounts.all}
        sentCount={resolvedSentCounts.all}
        pendingReceivedCount={pendingReceivedCount}
        activeFilter={activeMobileFilter}
        filteredCount={activeMobileFilteredTotal}
        paginatedReceipts={activeMobilePaginated}
        activePage={activeMobilePage}
        isFetching={activeMobileFetching}
        countsByFilter={mobileCounts}
        canRegisterPayments={canRegisterPayments}
        busyReceiptIds={busyReceiptIds}
        confirmDeleteId={confirmDeleteId}
        onDirectionChange={setMobileDirection}
        onFilterChange={setActiveMobileFilter}
        onPageChange={setActiveMobilePage}
        onConfirmDeleteIdChange={setConfirmDeleteId}
        onRegisterNewReceipt={onRegisterNewReceipt}
        onOpenReceiptDetails={onOpenReceiptDetails}
        onApproveReceipt={onApproveReceipt}
        onRejectReceipt={onRejectReceipt}
        onDeleteReceipt={onDeleteReceipt}
      />}

      <DesktopReceiptsSection
        receivedReceipts={receivedReceipts}
        sentReceipts={sentReceipts}
        isReceivedFetching={isReceivedFetching}
        isSentFetching={isSentFetching}
        receivedCounts={receivedCounts}
        sentCounts={sentCounts}
        filteredReceivedCount={receivedTotalCount}
        filteredSentCount={sentTotalCount}
        paginatedReceived={receivedReceipts}
        paginatedSent={sentReceipts}
        receivedFilter={receivedFilter}
        sentFilter={sentFilter}
        receivedPage={safeReceivedPage}
        sentPage={safeSentPage}
        canRegisterPayments={canRegisterPayments}
        busyReceiptIds={busyReceiptIds}
        confirmDeleteId={confirmDeleteId}
        onReceivedFilterChange={onReceivedFilterChange}
        onSentFilterChange={onSentFilterChange}
        onReceivedPageChange={onReceivedPageChange}
        onSentPageChange={onSentPageChange}
        onConfirmDeleteIdChange={setConfirmDeleteId}
        onRegisterNewReceipt={onRegisterNewReceipt}
        onOpenReceiptDetails={onOpenReceiptDetails}
        onApproveReceipt={onApproveReceipt}
        onRejectReceipt={onRejectReceipt}
        onDeleteReceipt={onDeleteReceipt}
      />
    </div>
  );
}

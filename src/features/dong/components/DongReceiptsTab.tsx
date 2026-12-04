import React, { useState } from 'react';
import type { ApiSettlementDirectionCounts } from '../api/dong-api';
import type { Receipt } from '../types';
import { DesktopReceiptsSection } from './receipts/DesktopReceiptsSection';
import { MobileReceiptsSection } from './receipts/MobileReceiptsSection';
import {
  RECEIPTS_PAGE_SIZE,
  computeReceiptCounts,
  sortPendingFirst,
  type ReceiptTabFilter,
} from './receipts/receipt-filters';

interface DongReceiptsTabProps {
  receivedReceipts: Receipt[];
  sentReceipts: Receipt[];
  isReceivedFetching?: boolean;
  isSentFetching?: boolean;
  receivedTotalCount?: number;
  sentTotalCount?: number;
  receivedCounts?: ApiSettlementDirectionCounts;
  sentCounts?: ApiSettlementDirectionCounts;
  receivedFilter?: ReceiptTabFilter;
  sentFilter?: ReceiptTabFilter;
  receivedPage?: number;
  sentPage?: number;
  canRegisterPayments?: boolean;
  busyReceiptIds?: Set<string>;
  onReceivedFilterChange?: (filter: ReceiptTabFilter) => void;
  onSentFilterChange?: (filter: ReceiptTabFilter) => void;
  onReceivedPageChange?: (page: number) => void;
  onSentPageChange?: (page: number) => void;
  onRegisterNewReceipt: () => void;
  onOpenReceiptDetails: (receipt: Receipt) => void;
  onApproveReceipt: (receipt: Receipt) => void;
  onRejectReceipt: (receipt: Receipt) => void;
  onDeleteReceipt?: (receipt: Receipt) => void;
}

function matchesReceiptFilter(
  receipt: Receipt,
  filter: ReceiptTabFilter,
): boolean {
  if (filter === 'all') return true;
  if (filter === 'canceled') return receipt.rawStatus === 'CANCELED';
  if (filter === 'rejected') {
    return receipt.status === 'rejected' && receipt.rawStatus !== 'CANCELED';
  }
  return receipt.status === filter;
}

export const DongReceiptsTab: React.FC<DongReceiptsTabProps> = ({
  receivedReceipts,
  sentReceipts,
  isReceivedFetching = false,
  isSentFetching = false,
  receivedTotalCount,
  sentTotalCount,
  receivedCounts,
  sentCounts,
  receivedFilter: controlledReceivedFilter,
  sentFilter: controlledSentFilter,
  receivedPage: controlledReceivedPage,
  sentPage: controlledSentPage,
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
}) => {
  const [mobileDirection, setMobileDirection] = useState<'received' | 'sent'>(
    'received',
  );
  const [localReceivedFilter, setLocalReceivedFilter] =
    useState<ReceiptTabFilter>('all');
  const [localSentFilter, setLocalSentFilter] =
    useState<ReceiptTabFilter>('all');
  const [localReceivedPage, setLocalReceivedPage] = useState(1);
  const [localSentPage, setLocalSentPage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isServerDriven = Boolean(
    onReceivedFilterChange &&
    onSentFilterChange &&
    onReceivedPageChange &&
    onSentPageChange,
  );

  const receivedFilter = controlledReceivedFilter ?? localReceivedFilter;
  const sentFilter = controlledSentFilter ?? localSentFilter;
  const receivedPage = controlledReceivedPage ?? localReceivedPage;
  const sentPage = controlledSentPage ?? localSentPage;

  const handleReceivedFilterChange = (filter: ReceiptTabFilter) => {
    if (onReceivedFilterChange) {
      onReceivedFilterChange(filter);
    } else {
      setLocalReceivedFilter(filter);
      setLocalReceivedPage(1);
    }
  };

  const handleSentFilterChange = (filter: ReceiptTabFilter) => {
    if (onSentFilterChange) {
      onSentFilterChange(filter);
    } else {
      setLocalSentFilter(filter);
      setLocalSentPage(1);
    }
  };

  const handleReceivedPageChange = (page: number) => {
    if (onReceivedPageChange) {
      onReceivedPageChange(page);
    } else {
      setLocalReceivedPage(page);
    }
  };

  const handleSentPageChange = (page: number) => {
    if (onSentPageChange) {
      onSentPageChange(page);
    } else {
      setLocalSentPage(page);
    }
  };

  const filteredReceived = isServerDriven
    ? receivedReceipts
    : sortPendingFirst(
        receivedReceipts.filter((r) => matchesReceiptFilter(r, receivedFilter)),
      );

  const filteredSent = isServerDriven
    ? sentReceipts
    : sortPendingFirst(
        sentReceipts.filter((r) => matchesReceiptFilter(r, sentFilter)),
      );

  const effectiveReceivedTotal = isServerDriven
    ? (receivedTotalCount ?? filteredReceived.length)
    : filteredReceived.length;
  const effectiveSentTotal = isServerDriven
    ? (sentTotalCount ?? filteredSent.length)
    : filteredSent.length;

  const receivedTotalPages = Math.max(
    1,
    Math.ceil(effectiveReceivedTotal / RECEIPTS_PAGE_SIZE),
  );
  const safeReceivedPage = Math.min(receivedPage, receivedTotalPages);
  const paginatedReceived = isServerDriven
    ? filteredReceived
    : filteredReceived.slice(
        (safeReceivedPage - 1) * RECEIPTS_PAGE_SIZE,
        safeReceivedPage * RECEIPTS_PAGE_SIZE,
      );

  const sentTotalPages = Math.max(
    1,
    Math.ceil(effectiveSentTotal / RECEIPTS_PAGE_SIZE),
  );
  const safeSentPage = Math.min(sentPage, sentTotalPages);
  const paginatedSent = isServerDriven
    ? filteredSent
    : filteredSent.slice(
        (safeSentPage - 1) * RECEIPTS_PAGE_SIZE,
        safeSentPage * RECEIPTS_PAGE_SIZE,
      );

  const resolvedReceivedCounts = computeReceiptCounts(
    receivedReceipts,
    receivedCounts,
  );
  const resolvedSentCounts = computeReceiptCounts(sentReceipts, sentCounts);

  const activeMobileFilter =
    mobileDirection === 'received' ? receivedFilter : sentFilter;
  const setActiveMobileFilter =
    mobileDirection === 'received'
      ? handleReceivedFilterChange
      : handleSentFilterChange;
  const activeMobileFilteredTotal =
    mobileDirection === 'received'
      ? effectiveReceivedTotal
      : effectiveSentTotal;
  const activeMobilePaginated =
    mobileDirection === 'received' ? paginatedReceived : paginatedSent;
  const activeMobilePage =
    mobileDirection === 'received' ? safeReceivedPage : safeSentPage;
  const setActiveMobilePage =
    mobileDirection === 'received'
      ? handleReceivedPageChange
      : handleSentPageChange;

  const mobileCounts =
    mobileDirection === 'received'
      ? resolvedReceivedCounts
      : resolvedSentCounts;
  const activeMobileFetching =
    mobileDirection === 'received' ? isReceivedFetching : isSentFetching;

  const pendingReceivedCount = resolvedReceivedCounts.pending;

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <MobileReceiptsSection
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
      />

      <DesktopReceiptsSection
        receivedReceipts={receivedReceipts}
        sentReceipts={sentReceipts}
        isReceivedFetching={isReceivedFetching}
        isSentFetching={isSentFetching}
        receivedCounts={receivedCounts}
        sentCounts={sentCounts}
        filteredReceivedCount={effectiveReceivedTotal}
        filteredSentCount={effectiveSentTotal}
        paginatedReceived={paginatedReceived}
        paginatedSent={paginatedSent}
        receivedFilter={receivedFilter}
        sentFilter={sentFilter}
        receivedPage={safeReceivedPage}
        sentPage={safeSentPage}
        canRegisterPayments={canRegisterPayments}
        busyReceiptIds={busyReceiptIds}
        confirmDeleteId={confirmDeleteId}
        onReceivedFilterChange={handleReceivedFilterChange}
        onSentFilterChange={handleSentFilterChange}
        onReceivedPageChange={handleReceivedPageChange}
        onSentPageChange={handleSentPageChange}
        onConfirmDeleteIdChange={setConfirmDeleteId}
        onRegisterNewReceipt={onRegisterNewReceipt}
        onOpenReceiptDetails={onOpenReceiptDetails}
        onApproveReceipt={onApproveReceipt}
        onRejectReceipt={onRejectReceipt}
        onDeleteReceipt={onDeleteReceipt}
      />
    </div>
  );
};

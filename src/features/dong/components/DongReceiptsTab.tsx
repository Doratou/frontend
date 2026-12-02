import React, { useState } from 'react';
import type { Receipt } from '../types';
import { DesktopReceiptsSection } from './receipts/DesktopReceiptsSection';
import { MobileReceiptsSection } from './receipts/MobileReceiptsSection';
import {
  RECEIPTS_PAGE_SIZE,
  sortPendingFirst,
  type ReceiptTabFilter,
} from './receipts/ReceiptSummaryGroup';

interface DongReceiptsTabProps {
  receivedReceipts: Receipt[];
  sentReceipts: Receipt[];
  canRegisterPayments?: boolean;
  busyReceiptIds?: Set<string>;
  onRegisterNewReceipt: () => void;
  onOpenReceiptDetails: (receipt: Receipt) => void;
  onApproveReceipt: (receipt: Receipt) => void;
  onRejectReceipt: (receipt: Receipt) => void;
  onDeleteReceipt?: (receipt: Receipt) => void;
}

export const DongReceiptsTab: React.FC<DongReceiptsTabProps> = ({
  receivedReceipts,
  sentReceipts,
  canRegisterPayments = true,
  busyReceiptIds,
  onRegisterNewReceipt,
  onOpenReceiptDetails,
  onApproveReceipt,
  onRejectReceipt,
  onDeleteReceipt,
}) => {
  const [mobileDirection, setMobileDirection] = useState<'received' | 'sent'>(
    'received',
  );
  const [receivedFilter, setReceivedFilter] = useState<ReceiptTabFilter>('all');
  const [sentFilter, setSentFilter] = useState<ReceiptTabFilter>('all');
  const [receivedPage, setReceivedPage] = useState(1);
  const [sentPage, setSentPage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleReceivedFilterChange = (filter: ReceiptTabFilter) => {
    setReceivedFilter(filter);
    setReceivedPage(1);
  };

  const handleSentFilterChange = (filter: ReceiptTabFilter) => {
    setSentFilter(filter);
    setSentPage(1);
  };

  const filteredReceived = sortPendingFirst(
    receivedReceipts.filter((r) =>
      receivedFilter === 'all' ? true : r.status === receivedFilter,
    ),
  );

  const filteredSent = sortPendingFirst(
    sentReceipts.filter((r) =>
      sentFilter === 'all' ? true : r.status === sentFilter,
    ),
  );

  const receivedTotalPages = Math.max(
    1,
    Math.ceil(filteredReceived.length / RECEIPTS_PAGE_SIZE),
  );
  const safeReceivedPage = Math.min(receivedPage, receivedTotalPages);
  const paginatedReceived = filteredReceived.slice(
    (safeReceivedPage - 1) * RECEIPTS_PAGE_SIZE,
    safeReceivedPage * RECEIPTS_PAGE_SIZE,
  );

  const sentTotalPages = Math.max(
    1,
    Math.ceil(filteredSent.length / RECEIPTS_PAGE_SIZE),
  );
  const safeSentPage = Math.min(sentPage, sentTotalPages);
  const paginatedSent = filteredSent.slice(
    (safeSentPage - 1) * RECEIPTS_PAGE_SIZE,
    safeSentPage * RECEIPTS_PAGE_SIZE,
  );

  const activeMobileReceipts =
    mobileDirection === 'received' ? receivedReceipts : sentReceipts;
  const activeMobileFilter =
    mobileDirection === 'received' ? receivedFilter : sentFilter;
  const setActiveMobileFilter =
    mobileDirection === 'received'
      ? handleReceivedFilterChange
      : handleSentFilterChange;
  const activeMobileFiltered =
    mobileDirection === 'received' ? filteredReceived : filteredSent;
  const activeMobilePaginated =
    mobileDirection === 'received' ? paginatedReceived : paginatedSent;
  const activeMobilePage =
    mobileDirection === 'received' ? safeReceivedPage : safeSentPage;
  const setActiveMobilePage =
    mobileDirection === 'received' ? setReceivedPage : setSentPage;

  const mobileCounts: Record<ReceiptTabFilter, number> = {
    all: activeMobileReceipts.length,
    pending: activeMobileReceipts.filter((r) => r.status === 'pending').length,
    approved: activeMobileReceipts.filter((r) => r.status === 'approved')
      .length,
    rejected: activeMobileReceipts.filter((r) => r.status === 'rejected')
      .length,
  };

  const pendingReceivedCount = receivedReceipts.filter(
    (r) => r.status === 'pending',
  ).length;

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <MobileReceiptsSection
        mobileDirection={mobileDirection}
        receivedCount={receivedReceipts.length}
        sentCount={sentReceipts.length}
        pendingReceivedCount={pendingReceivedCount}
        activeFilter={activeMobileFilter}
        filteredCount={activeMobileFiltered.length}
        paginatedReceipts={activeMobilePaginated}
        activePage={activeMobilePage}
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
        filteredReceivedCount={filteredReceived.length}
        filteredSentCount={filteredSent.length}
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
        onReceivedPageChange={setReceivedPage}
        onSentPageChange={setSentPage}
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

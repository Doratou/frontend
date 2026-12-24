import { useEffect, useState } from 'react';
import type { ApiExpenseScope, ApiSettlementStatus } from '../api/dong-api';
import { EXPENSES_PAGE_SIZE, RECEIPTS_PAGE_SIZE } from '../constants';
import type { DongTab, ExpenseFilter, ReceiptTabFilter } from '../types';
import { useExpenses, useSettlements } from './use-dong';

function mapExpenseFilterToScope(filter: ExpenseFilter): ApiExpenseScope {
  switch (filter) {
    case 'created_by_me':
      return 'created_by_me';
    case 'my_presence':
      return 'participated_by_me';
    case 'all':
    default:
      return 'all';
  }
}

function mapReceiptFilterToStatus(
  filter: ReceiptTabFilter,
): ApiSettlementStatus | undefined {
  switch (filter) {
    case 'pending':
      return 'PENDING';
    case 'approved':
      return 'SUCCESS';
    case 'rejected':
      return 'REJECT';
    case 'canceled':
      return 'CANCELED';
    case 'all':
    default:
      return undefined;
  }
}

function useClampQueryPage<T extends { pagination: { total: number } }>(
  page: number,
  setPage: (next: number) => void,
  query: { data?: T; isPlaceholderData: boolean },
  pageSize: number,
) {
  useEffect(() => {
    if (query.isPlaceholderData || !query.data) return;
    const totalPages = Math.max(
      1,
      Math.ceil(query.data.pagination.total / pageSize),
    );
    if (page > totalPages) {
      queueMicrotask(() => setPage(totalPages));
    }
  }, [query.data, query.isPlaceholderData, page, pageSize, setPage]);
}

export function useDongListQueries(
  groupId: string,
  activeTab: DongTab,
  admin: boolean,
  initialReceivedFilter: ReceiptTabFilter = 'all',
) {
  const [expenseFilter, setExpenseFilter] = useState<ExpenseFilter>('all');
  const [expensePage, setExpensePage] = useState(1);

  const [receivedFilter, setReceivedFilter] = useState(initialReceivedFilter);
  const [receivedPage, setReceivedPage] = useState(1);
  const [sentFilter, setSentFilter] = useState<ReceiptTabFilter>('all');
  const [sentPage, setSentPage] = useState(1);

  const expensesQuery = useExpenses(
    groupId,
    mapExpenseFilterToScope(expenseFilter),
    expensePage,
    EXPENSES_PAGE_SIZE,
    activeTab === 'expenses',
  );
  const incomingSettlementsQuery = useSettlements(
    groupId,
    'incoming',
    mapReceiptFilterToStatus(receivedFilter),
    receivedPage,
    RECEIPTS_PAGE_SIZE,
    activeTab === 'receipts',
  );
  const outgoingSettlementsQuery = useSettlements(
    groupId,
    'outgoing',
    mapReceiptFilterToStatus(sentFilter),
    sentPage,
    RECEIPTS_PAGE_SIZE,
    !admin && activeTab === 'receipts',
  );

  useClampQueryPage(
    expensePage,
    setExpensePage,
    expensesQuery,
    EXPENSES_PAGE_SIZE,
  );
  useClampQueryPage(
    receivedPage,
    setReceivedPage,
    incomingSettlementsQuery,
    RECEIPTS_PAGE_SIZE,
  );
  useClampQueryPage(
    sentPage,
    setSentPage,
    outgoingSettlementsQuery,
    RECEIPTS_PAGE_SIZE,
  );

  const handleExpenseFilterChange = (nextFilter: ExpenseFilter) => {
    setExpenseFilter(nextFilter);
    setExpensePage(1);
  };

  const handleReceivedFilterChange = (nextFilter: ReceiptTabFilter) => {
    setReceivedFilter(nextFilter);
    setReceivedPage(1);
  };

  const handleSentFilterChange = (nextFilter: ReceiptTabFilter) => {
    setSentFilter(nextFilter);
    setSentPage(1);
  };

  return {
    expensesQuery,
    incomingSettlementsQuery,
    outgoingSettlementsQuery,
    pagination: {
      expenseFilter,
      expensePage,
      setExpensePage,
      handleExpenseFilterChange,
      receivedFilter,
      receivedPage,
      setReceivedPage,
      handleReceivedFilterChange,
      sentFilter,
      sentPage,
      setSentPage,
      handleSentFilterChange,
    },
  };
}

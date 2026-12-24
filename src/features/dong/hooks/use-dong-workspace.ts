import { useState } from 'react';
import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import type { DongTab, ReceiptTabFilter } from '../types';
import { useDongExpenseActions } from './use-dong-expense-actions';
import { useDongReceiptActions } from './use-dong-receipt-actions';
import { useDongTabData } from './use-dong-tab-data';

export interface DongWorkspaceEntry {
  tab?: DongTab;
  receivedFilter?: ReceiptTabFilter;
  registerExpense?: boolean;
}

export function useDongWorkspace(groupId: string, entry?: DongWorkspaceEntry) {
  const admin = useGroupAdminMode();
  const [activeTab, setActiveTab] = useState<DongTab>(entry?.tab ?? 'overview');
  const { membersById, viewerMemberId, avatarLookup, view } = useDongTabData(
    groupId,
    activeTab,
    admin,
    entry?.receivedFilter,
  );
  const expenses = useDongExpenseActions(groupId, {
    canCreateExpenses: view.canCreateExpenses,
    registerExpenseOnEntry: !admin && entry?.registerExpense,
    membersById,
    viewerMemberId,
    avatarLookup,
  });
  const receipts = useDongReceiptActions(groupId, {
    canRegisterPayments: view.canRegisterPayments,
    viewerMemberId,
    avatarLookup,
  });

  return { activeTab, setActiveTab, ...view, ...expenses, ...receipts };
}

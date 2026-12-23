import { useState } from 'react';
import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import type { DongTab } from '../types';
import { useDongExpenseActions } from './use-dong-expense-actions';
import { useDongReceiptActions } from './use-dong-receipt-actions';
import { useDongTabData } from './use-dong-tab-data';

export function useDongWorkspace(groupId: string) {
  const admin = useGroupAdminMode();
  const [activeTab, setActiveTab] = useState<DongTab>('overview');
  const { membersById, viewerMemberId, avatarLookup, view } = useDongTabData(
    groupId,
    activeTab,
    admin,
  );
  const expenses = useDongExpenseActions(groupId, {
    canCreateExpenses: view.canCreateExpenses,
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

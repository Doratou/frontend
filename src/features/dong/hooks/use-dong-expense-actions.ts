import { useMemo, useRef, useState } from 'react';
import { toast } from '@/components/custom/toast';
import { getApiErrorMessage } from '@/lib/api/error';
import { mapApiExpense, type MemberAvatarLookup } from '../mappers';
import type { DongMember, Expense } from '../types';
import {
  useCreateExpense,
  useDeleteExpense,
  useExpense,
  useUpdateExpense,
} from './use-dong';

export function useDongExpenseActions(
  groupId: string,
  {
    canCreateExpenses,
    registerExpenseOnEntry = false,
    membersById,
    viewerMemberId,
    avatarLookup,
  }: {
    canCreateExpenses: boolean;
    registerExpenseOnEntry?: boolean;
    membersById: Map<string, DongMember>;
    viewerMemberId: number | undefined;
    avatarLookup: MemberAvatarLookup;
  },
) {
  const [registerExpenseRequested, setIsRegisteringExpense] =
    useState(registerExpenseOnEntry);

  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [expenseDetailsOpen, setExpenseDetailsOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const selectedExpenseQuery = useExpense(
    groupId,
    selectedExpense ? Number(selectedExpense.id) : null,
    expenseDetailsOpen && Boolean(selectedExpense),
  );

  const createExpenseMutation = useCreateExpense(groupId);
  const updateExpenseMutation = useUpdateExpense(groupId);
  const deleteExpenseMutation = useDeleteExpense(groupId);

  const resolvedSelectedExpense = useMemo(
    () =>
      selectedExpenseQuery.data
        ? mapApiExpense(
            selectedExpenseQuery.data,
            membersById,
            viewerMemberId,
            avatarLookup,
          )
        : selectedExpense,
    [
      selectedExpenseQuery.data,
      selectedExpense,
      membersById,
      viewerMemberId,
      avatarLookup,
    ],
  );

  const handleOpenRegisterExpense = () => {
    if (!canCreateExpenses) {
      toast.info('امکان ثبت هزینه جدید در وضعیت فعلی اکیپ وجود ندارد.');
      return;
    }
    setEditingExpense(null);
    setIsRegisteringExpense(true);
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setIsRegisteringExpense(true);
  };

  const deletingExpenseRef = useRef(false);

  const handleDeleteExpense = async (expense: Expense): Promise<boolean> => {
    if (deletingExpenseRef.current) return false;
    deletingExpenseRef.current = true;
    try {
      await deleteExpenseMutation.mutateAsync(Number(expense.id));
      setExpenseDetailsOpen(false);
      toast.success('هزینه حذف شد', {
        description: `هزینه «${expense.title}» با موفقیت حذف گردید.`,
      });
      return true;
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, { fallback: 'حذف هزینه انجام نشد.' }),
      );
      return false;
    } finally {
      deletingExpenseRef.current = false;
    }
  };

  const handleOpenExpenseDetails = (expense: Expense) => {
    setSelectedExpense(expense);
    setExpenseDetailsOpen(true);
  };

  return {
    isRegisteringExpense:
      registerExpenseRequested && (editingExpense !== null || canCreateExpenses),
    setIsRegisteringExpense,
    expenseDetailsOpen,
    setExpenseDetailsOpen,
    editingExpense,
    setEditingExpense,
    resolvedSelectedExpense,
    createExpense: createExpenseMutation.mutateAsync,
    updateExpense: (
      expenseId: number,
      payload: Parameters<
        typeof updateExpenseMutation.mutateAsync
      >[0]['payload'],
    ) => updateExpenseMutation.mutateAsync({ expenseId, payload }),
    isDeletingExpense: deleteExpenseMutation.isPending,
    handleOpenRegisterExpense,
    handleEditExpense,
    handleDeleteExpense,
    handleOpenExpenseDetails,
  };
}

import { useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import { getApiErrorMessage } from '@/lib/api/error';
import { formatNumber } from '@/utils/format';
import { dongKeys } from '../api/query-keys';
import { mapApiSettlementToReceipt, type MemberAvatarLookup } from '../mappers';
import type { Receipt } from '../types';
import {
  useConfirmSettlement,
  useCreateSettlement,
  useDeleteSettlement,
  useRejectSettlement,
  useSettlement,
} from './use-dong';

export function useDongReceiptActions(
  groupId: string,
  {
    canRegisterPayments,
    viewerMemberId,
    avatarLookup,
  }: {
    canRegisterPayments: boolean;
    viewerMemberId: number | undefined;
    avatarLookup: MemberAvatarLookup;
  },
) {
  const qc = useQueryClient();

  const [registerReceiptOpen, setRegisterReceiptOpen] = useState(false);
  const [registerReceiptReceiverId, setRegisterReceiptReceiverId] = useState<
    string | undefined
  >(undefined);
  const [registerReceiptAmount, setRegisterReceiptAmount] = useState<
    number | undefined
  >(undefined);

  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [receiptDetailsOpen, setReceiptDetailsOpen] = useState(false);

  const [busyReceiptIds, setBusyReceiptIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [pendingReceiptConfirm, setPendingReceiptConfirm] = useState<{
    action: 'approve' | 'reject';
    receipt: Receipt;
  } | null>(null);

  const selectedSettlementQuery = useSettlement(
    groupId,
    selectedReceipt ? Number(selectedReceipt.id) : null,
    receiptDetailsOpen && Boolean(selectedReceipt),
  );
  const pendingConfirmSettlementQuery = useSettlement(
    groupId,
    pendingReceiptConfirm ? Number(pendingReceiptConfirm.receipt.id) : null,
    Boolean(pendingReceiptConfirm),
  );

  const createSettlementMutation = useCreateSettlement(groupId);
  const confirmSettlementMutation = useConfirmSettlement(groupId);
  const rejectSettlementMutation = useRejectSettlement(groupId);
  const deleteSettlementMutation = useDeleteSettlement(groupId);

  const resolvedSelectedReceipt = useMemo(
    () =>
      selectedSettlementQuery.data
        ? mapApiSettlementToReceipt(
            selectedSettlementQuery.data,
            viewerMemberId,
            avatarLookup,
          )
        : selectedReceipt,
    [
      selectedSettlementQuery.data,
      selectedReceipt,
      viewerMemberId,
      avatarLookup,
    ],
  );

  const resolvedPendingConfirmReceipt = useMemo(() => {
    if (!pendingReceiptConfirm) return null;
    return pendingConfirmSettlementQuery.data
      ? mapApiSettlementToReceipt(
          pendingConfirmSettlementQuery.data,
          viewerMemberId,
          avatarLookup,
        )
      : pendingReceiptConfirm.receipt;
  }, [
    pendingReceiptConfirm,
    pendingConfirmSettlementQuery.data,
    viewerMemberId,
    avatarLookup,
  ]);

  const handleOpenRegisterReceipt = (receiverId?: string, amount?: number) => {
    if (!canRegisterPayments) {
      toast.info('امکان ثبت رسید جدید در وضعیت فعلی اکیپ وجود ندارد.');
      return;
    }
    setRegisterReceiptReceiverId(receiverId);
    setRegisterReceiptAmount(amount);
    setRegisterReceiptOpen(true);
  };

  const busyReceiptIdsRef = useRef<Set<string>>(new Set());
  const confirmingReceiptRef = useRef(false);

  const runBusyReceiptAction = async (
    receiptId: string,
    action: () => Promise<void>,
  ) => {
    if (busyReceiptIdsRef.current.has(receiptId)) return;
    busyReceiptIdsRef.current.add(receiptId);
    setBusyReceiptIds((prev) => {
      const next = new Set(prev);
      next.add(receiptId);
      return next;
    });
    try {
      await action();
    } finally {
      busyReceiptIdsRef.current.delete(receiptId);
      setBusyReceiptIds((prev) => {
        const next = new Set(prev);
        next.delete(receiptId);
        return next;
      });
    }
  };

  const handleDeleteReceipt = async (receipt: Receipt): Promise<boolean> => {
    let deleted = false;
    await runBusyReceiptAction(receipt.id, async () => {
      try {
        await deleteSettlementMutation.mutateAsync(Number(receipt.id));
        toast.success('رسید لغو و حذف شد', {
          description: `رسید مبلغ ${formatNumber(receipt.amount)} تومان حذف گردید.`,
        });
        deleted = true;
      } catch (err) {
        toast.error(
          getApiErrorMessage(err, { fallback: 'حذف رسید انجام نشد.' }),
        );
      }
    });
    return deleted;
  };

  const handleOpenReceiptDetails = (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    setReceiptDetailsOpen(true);
  };

  const handleApproveReceipt = (receipt: Receipt) =>
    runBusyReceiptAction(receipt.id, async () => {
      try {
        const confirmed = await confirmSettlementMutation.mutateAsync(
          Number(receipt.id),
        );
        toast.success('رسید تأیید شد', {
          description: `رسید مبلغ ${formatNumber(receipt.amount)} تومان با موفقیت تأیید گردید.`,
        });
        if (
          confirmed.warnings?.some(
            (w) => w.code === 'SETTLEMENT_BALANCE_CHANGED',
          )
        ) {
          toast.info('تراز گروه به‌روزرسانی شد', {
            description:
              'پس از ثبت این رسید تراز اعضا تغییر کرده بود؛ برنامه تسویه با ارقام جدید به‌روز شد.',
          });
        }
      } catch (err) {
        toast.error(
          getApiErrorMessage(err, { fallback: 'تأیید رسید انجام نشد.' }),
        );
      }
    });

  const handleRejectReceipt = (receipt: Receipt) =>
    runBusyReceiptAction(receipt.id, async () => {
      try {
        await rejectSettlementMutation.mutateAsync(Number(receipt.id));
        toast.info('رسید رد شد', {
          description: `رسید مبلغ ${formatNumber(receipt.amount)} تومان رد گردید.`,
        });
      } catch (err) {
        toast.error(
          getApiErrorMessage(err, { fallback: 'رد رسید انجام نشد.' }),
        );
      }
    });

  const ensureFreshSettlement = (receiptId: string) => {
    const parsedId = Number(receiptId);
    if (!Number.isSafeInteger(parsedId) || parsedId <= 0) return;
    const state = qc.getQueryState(dongKeys.settlement(groupId, parsedId));
    if (state && Date.now() - state.dataUpdatedAt > 5_000) {
      void qc.invalidateQueries({
        queryKey: dongKeys.settlement(groupId, parsedId),
      });
    }
  };

  const requestApproveReceipt = (receipt: Receipt) => {
    ensureFreshSettlement(receipt.id);
    setPendingReceiptConfirm({ action: 'approve', receipt });
  };

  const requestRejectReceipt = (receipt: Receipt) => {
    ensureFreshSettlement(receipt.id);
    setPendingReceiptConfirm({ action: 'reject', receipt });
  };

  const handleConfirmPendingReceiptAction = async () => {
    if (!pendingReceiptConfirm || confirmingReceiptRef.current) return;
    confirmingReceiptRef.current = true;
    try {
      const target =
        resolvedPendingConfirmReceipt ?? pendingReceiptConfirm.receipt;
      if (pendingReceiptConfirm.action === 'approve') {
        await handleApproveReceipt(target);
      } else {
        await handleRejectReceipt(target);
      }
      setPendingReceiptConfirm(null);
    } finally {
      confirmingReceiptRef.current = false;
    }
  };

  return {
    registerReceiptOpen,
    setRegisterReceiptOpen,
    registerReceiptReceiverId,
    registerReceiptAmount,
    receiptDetailsOpen,
    setReceiptDetailsOpen,
    busyReceiptIds,
    pendingReceiptConfirm,
    setPendingReceiptConfirm,
    resolvedPendingConfirmReceipt,
    isCheckingPendingReceipt: pendingConfirmSettlementQuery.isFetching,
    pendingConfirmError: pendingConfirmSettlementQuery.error,
    resolvedSelectedReceipt,
    createSettlement: createSettlementMutation.mutateAsync,
    isDeletingReceipt: deleteSettlementMutation.isPending,
    isConfirmingOrRejectingReceipt:
      confirmSettlementMutation.isPending || rejectSettlementMutation.isPending,
    handleOpenRegisterReceipt,
    handleDeleteReceipt,
    handleOpenReceiptDetails,
    requestApproveReceipt,
    requestRejectReceipt,
    handleConfirmPendingReceiptAction,
  };
}

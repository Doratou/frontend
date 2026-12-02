import React, { Suspense, lazy } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { ErrorState } from '@/components/custom/error-state';
import { PageLoading } from '@/components/custom/page-loading';
import { useGroupId } from '@/hooks/use-group-id';
import { formatNumber } from '@/utils/format';
import { useDongWorkspace } from '../hooks/use-dong-workspace';
import { DongExpensesTab } from './DongExpensesTab';
import { DongHeader, DongTabsBar } from './DongHeader';
import { DongOverviewTab } from './DongOverviewTab';
import { DongReceiptsTab } from './DongReceiptsTab';

const DongReportsTab = lazy(() =>
  import('./DongReportsTab').then((m) => ({ default: m.DongReportsTab })),
);
const DongRegisterExpenseView = lazy(() =>
  import('./DongRegisterExpenseView').then((m) => ({
    default: m.DongRegisterExpenseView,
  })),
);
const ExpenseDetailsModal = lazy(() =>
  import('./ExpenseDetailsModal').then((m) => ({
    default: m.ExpenseDetailsModal,
  })),
);
const ReceiptDetailsModal = lazy(() =>
  import('./ReceiptDetailsModal').then((m) => ({
    default: m.ReceiptDetailsModal,
  })),
);
const RegisterReceiptModal = lazy(() =>
  import('./RegisterReceiptModal').then((m) => ({
    default: m.RegisterReceiptModal,
  })),
);

export interface DongViewProps {
  groupName?: string;
}

export const DongView: React.FC<DongViewProps> = ({ groupName = 'اکیپ' }) => {
  const groupId = useGroupId();
  const ws = useDongWorkspace(groupId);

  if (ws.isLoading) {
    return <PageLoading />;
  }

  if (ws.firstError) {
    return (
      <ErrorState
        error={ws.firstError}
        title="خطا در دریافت اطلاعات دنگ و هزینه‌های اکیپ"
        onRetry={ws.refetchAll}
      />
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-3 p-2.5 sm:p-4 md:p-0">
        <DongHeader />

        <div className="flex flex-col gap-4 rounded-2xl border border-secondary-60/75 p-2.5 sm:gap-6 sm:rounded-3xl sm:border-secondary-60 sm:p-6">
          {ws.isRegisteringExpense ? (
            <Suspense fallback={<PageLoading />}>
              <DongRegisterExpenseView
                key={ws.editingExpense?.id ?? 'new-expense'}
                groupId={groupId}
                members={ws.members}
                initialExpense={ws.editingExpense}
                onBack={() => {
                  ws.setIsRegisteringExpense(false);
                  ws.setEditingExpense(null);
                }}
                onCreateExpense={ws.createExpense}
                onUpdateExpense={ws.updateExpense}
                onSubmitSuccess={() => {
                  ws.setIsRegisteringExpense(false);
                  ws.setEditingExpense(null);
                  ws.setActiveTab('expenses');
                }}
              />
            </Suspense>
          ) : (
            <>
              <DongTabsBar
                activeTab={ws.activeTab}
                onTabChange={(tab) => {
                  ws.setActiveTab(tab);
                  ws.setIsRegisteringExpense(false);
                }}
              />

              <motion.div
                key={ws.activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                {ws.activeTab === 'overview' && (
                  <div className="flex flex-col gap-4">
                    {ws.overviewSecondaryError && (
                      <ErrorState
                        error={ws.overviewSecondaryError}
                        title="خطا در دریافت بخشی از اطلاعات تسویه یا رسیدهای در انتظار"
                        onRetry={ws.refetchOverviewSecondary}
                      />
                    )}
                    <DongOverviewTab
                      groupName={groupName}
                      members={ws.members}
                      settlements={ws.settlements}
                      recentExpenses={ws.expenses}
                      pendingReceipts={ws.pendingReceived}
                      pendingReceiptsCount={ws.pendingIncomingCount}
                      totalGroupExpenses={ws.totalGroupExpenses}
                      myShareTotal={ws.myShareTotal}
                      myPaidTotal={ws.myNetPaidTotal}
                      myNetBalance={ws.myNetBalance}
                      canCreateExpenses={ws.canCreateExpenses}
                      canRegisterPayments={ws.canRegisterPayments}
                      busyReceiptIds={ws.busyReceiptIds}
                      onOpenRegisterReceipt={ws.handleOpenRegisterReceipt}
                      onRegisterNewExpense={ws.handleOpenRegisterExpense}
                      onOpenExpenseDetails={ws.handleOpenExpenseDetails}
                      onOpenReceiptDetails={ws.handleOpenReceiptDetails}
                      onViewReports={() => ws.setActiveTab('reports')}
                      onViewAllExpenses={() => ws.setActiveTab('expenses')}
                      onApproveReceipt={ws.requestApproveReceipt}
                      onRejectReceipt={ws.requestRejectReceipt}
                    />
                  </div>
                )}

                {ws.activeTab === 'expenses' && (
                  <DongExpensesTab
                    expenses={ws.expenses}
                    totalGroupExpenses={ws.totalGroupExpenses}
                    myShareTotal={ws.myShareTotal}
                    myPaidTotal={ws.myPaidTotal}
                    totalCount={ws.totalExpensesCount}
                    canCreateExpenses={ws.canCreateExpenses}
                    onRegisterNewExpense={ws.handleOpenRegisterExpense}
                    onOpenExpenseDetails={ws.handleOpenExpenseDetails}
                  />
                )}

                {ws.activeTab === 'receipts' &&
                  (ws.receiptsLoading ? (
                    <PageLoading />
                  ) : ws.receiptsError ? (
                    <ErrorState
                      error={ws.receiptsError}
                      title="خطا در دریافت لیست رسیدهای اکیپ"
                      onRetry={ws.refetchReceipts}
                    />
                  ) : (
                    <DongReceiptsTab
                      receivedReceipts={ws.receivedReceipts}
                      sentReceipts={ws.sentReceipts}
                      canRegisterPayments={ws.canRegisterPayments}
                      busyReceiptIds={ws.busyReceiptIds}
                      onRegisterNewReceipt={() =>
                        ws.handleOpenRegisterReceipt()
                      }
                      onOpenReceiptDetails={ws.handleOpenReceiptDetails}
                      onApproveReceipt={ws.requestApproveReceipt}
                      onRejectReceipt={ws.requestRejectReceipt}
                      onDeleteReceipt={(r) => void ws.handleDeleteReceipt(r)}
                    />
                  ))}

                {ws.activeTab === 'reports' &&
                  (ws.reportsLoading ? (
                    <PageLoading />
                  ) : ws.reportsError ? (
                    <ErrorState
                      error={ws.reportsError}
                      title="خطا در دریافت گزارش و گراف بدهی‌های اکیپ"
                      onRetry={ws.refetchReports}
                    />
                  ) : (
                    <Suspense fallback={<PageLoading />}>
                      <DongReportsTab
                        nodes={ws.graphNodes}
                        fullLinks={ws.fullGraphLinks}
                        simplifiedLinks={ws.simplifiedGraphLinks}
                        myNetBalance={ws.myNetBalance}
                      />
                    </Suspense>
                  ))}
              </motion.div>
            </>
          )}
        </div>

        {/* Modals */}
        {ws.registerReceiptOpen && (
          <Suspense fallback={null}>
            <RegisterReceiptModal
              key={`${ws.registerReceiptReceiverId ?? ''}-${ws.registerReceiptAmount ?? ''}-${String(ws.registerReceiptOpen)}`}
              open={ws.registerReceiptOpen}
              onOpenChange={ws.setRegisterReceiptOpen}
              groupId={groupId}
              members={ws.activeRecipientMembers}
              defaultReceiverId={ws.registerReceiptReceiverId}
              defaultAmount={ws.registerReceiptAmount}
              onCreateSettlement={ws.createSettlement}
            />
          </Suspense>
        )}

        {ws.receiptDetailsOpen && (
          <Suspense fallback={null}>
            <ReceiptDetailsModal
              receipt={ws.resolvedSelectedReceipt}
              open={ws.receiptDetailsOpen}
              onOpenChange={ws.setReceiptDetailsOpen}
              onApprove={ws.requestApproveReceipt}
              onReject={ws.requestRejectReceipt}
              onDelete={(r) => ws.handleDeleteReceipt(r)}
              isDeleting={ws.isDeletingReceipt}
            />
          </Suspense>
        )}

        {ws.expenseDetailsOpen && (
          <Suspense fallback={null}>
            <ExpenseDetailsModal
              expense={ws.selectedExpense}
              members={ws.members}
              open={ws.expenseDetailsOpen}
              onOpenChange={ws.setExpenseDetailsOpen}
              onEdit={ws.handleEditExpense}
              onDelete={ws.handleDeleteExpense}
              isDeleting={ws.isDeletingExpense}
            />
          </Suspense>
        )}

        <ConfirmDialog
          open={Boolean(ws.pendingReceiptConfirm)}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) ws.setPendingReceiptConfirm(null);
          }}
          title={
            ws.pendingReceiptConfirm?.action === 'approve'
              ? 'تأیید رسید پرداخت؟'
              : 'رد رسید پرداخت؟'
          }
          description={
            ws.pendingReceiptConfirm ? (
              <>
                {ws.pendingReceiptConfirm.action === 'approve'
                  ? `آیا رسید به مبلغ ${formatNumber(ws.pendingReceiptConfirm.receipt.amount)} تومان از طرف «${ws.pendingReceiptConfirm.receipt.sender.name}» را تأیید می‌کنید؟`
                  : `آیا رسید به مبلغ ${formatNumber(ws.pendingReceiptConfirm.receipt.amount)} تومان از طرف «${ws.pendingReceiptConfirm.receipt.sender.name}» رد شود؟`}
              </>
            ) : (
              ''
            )
          }
          confirmLabel={
            ws.pendingReceiptConfirm?.action === 'approve'
              ? 'تأیید نهایی رسید'
              : 'رد کردن رسید'
          }
          loadingText="در حال ثبت..."
          tone={
            ws.pendingReceiptConfirm?.action === 'reject' ? 'danger' : 'primary'
          }
          isLoading={ws.isConfirmingOrRejectingReceipt}
          onConfirm={() => void ws.handleConfirmPendingReceiptAction()}
        />
      </div>
    </MotionConfig>
  );
};

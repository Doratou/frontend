import { Suspense, lazy, useState, type FC } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { ErrorState } from '@/components/custom/error-state';
import { PageLoading } from '@/components/custom/page-loading';
import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { useGroupId } from '@/hooks/use-group-id';
import { getApiErrorMessage } from '@/lib/api/error';
import { formatNumber } from '@/utils/format';
import {
  useDongWorkspace,
  type DongWorkspaceEntry,
} from '../hooks/use-dong-workspace';
import { DongExpensesTab } from './DongExpensesTab';
import { DongHeader, DongTabsBar } from './DongHeader';
import { DongOverviewTab } from './DongOverviewTab';
import type { MobileFullscreenSection } from './overview/MobileOverviewFullscreen';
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
  entry?: DongWorkspaceEntry;
}

export const DongView: FC<DongViewProps> = ({
  groupName = 'اکیپ',
  entry,
}) => {
  const admin = useGroupAdminMode();
  const groupId = useGroupId();
  const ws = useDongWorkspace(groupId, entry);
  const [mobileDetailSection, setMobileDetailSection] =
    useState<MobileFullscreenSection>(null);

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

  const confirmTargetReceipt = ws.resolvedPendingConfirmReceipt;
  const confirmAction = ws.pendingReceiptConfirm?.action;
  const canExecutePendingConfirm = Boolean(
    !admin &&
    confirmTargetReceipt &&
    !ws.isCheckingPendingReceipt &&
    !ws.pendingConfirmError &&
    confirmTargetReceipt.status === 'pending' &&
    (confirmAction === 'approve'
      ? (confirmTargetReceipt.canConfirm ?? true)
      : (confirmTargetReceipt.canReject ?? true)),
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-3 p-4 md:p-0">
        {ws.isRegisteringExpense ? (
          <div className="hidden sm:block">
            <DongHeader />
          </div>
        ) : (
          <DongHeader />
        )}

        <div className="flex flex-col gap-4 md:gap-6 md:rounded-3xl md:border md:border-secondary-60 md:p-6">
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
              <div
                className={
                  mobileDetailSection !== null && ws.activeTab === 'overview'
                    ? 'hidden sm:block'
                    : undefined
                }
              >
                <DongTabsBar
                  activeTab={ws.activeTab}
                  onTabChange={(tab) => {
                    ws.setActiveTab(tab);
                    ws.setIsRegisteringExpense(false);
                    setMobileDetailSection(null);
                  }}
                />
              </div>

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
                      groupStatus={ws.groupStatus}
                      settlementDeadlineAt={ws.settlementDeadlineAt}
                      members={ws.members}
                      settlements={ws.settlements}
                      recentExpenses={ws.recentExpenses}
                      pendingReceipts={ws.pendingReceived}
                      pendingReceiptsCount={ws.pendingIncomingCount}
                      totalGroupExpenses={ws.totalGroupExpenses}
                      myShareTotal={ws.myShareTotal}
                      myPaidTotal={ws.myPaidTotal}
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
                      onOpenExpenses={(filter) => {
                        ws.handleExpenseFilterChange(filter);
                        ws.setActiveTab('expenses');
                      }}
                      onOpenPendingReceipts={() => {
                        ws.handleReceivedFilterChange(
                          ws.pendingIncomingCount > 0 ? 'pending' : 'all',
                        );
                        ws.setActiveTab('receipts');
                      }}
                      onApproveReceipt={ws.requestApproveReceipt}
                      onRejectReceipt={ws.requestRejectReceipt}
                      mobileDetailSection={mobileDetailSection}
                      onMobileDetailSectionChange={setMobileDetailSection}
                    />
                  </div>
                )}

                {ws.activeTab === 'expenses' &&
                  (ws.expensesLoading ? (
                    <PageLoading />
                  ) : ws.expensesError ? (
                    <ErrorState
                      error={ws.expensesError}
                      title="خطا در دریافت لیست هزینه‌های اکیپ"
                      onRetry={ws.refetchExpenses}
                    />
                  ) : (
                    <DongExpensesTab
                      expenses={ws.expenses}
                      totalGroupExpenses={ws.totalGroupExpenses}
                      myShareTotal={ws.myShareTotal}
                      myPaidTotal={ws.myPaidTotal}
                      totalCount={ws.totalExpensesCount}
                      page={ws.expensePage}
                      filter={ws.expenseFilter}
                      isFetching={ws.isExpensesFetching}
                      canCreateExpenses={ws.canCreateExpenses}
                      onFilterChange={ws.handleExpenseFilterChange}
                      onPageChange={ws.setExpensePage}
                      onRegisterNewExpense={ws.handleOpenRegisterExpense}
                      onOpenExpenseDetails={ws.handleOpenExpenseDetails}
                    />
                  ))}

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
                      isReceivedFetching={ws.isReceivedReceiptsFetching}
                      isSentFetching={ws.isSentReceiptsFetching}
                      receivedTotalCount={ws.receivedTotalCount}
                      sentTotalCount={ws.sentTotalCount}
                      receivedCounts={ws.receivedCounts}
                      sentCounts={ws.sentCounts}
                      receivedFilter={ws.receivedFilter}
                      sentFilter={ws.sentFilter}
                      receivedPage={ws.receivedPage}
                      sentPage={ws.sentPage}
                      canRegisterPayments={ws.canRegisterPayments}
                      busyReceiptIds={ws.busyReceiptIds}
                      onReceivedFilterChange={ws.handleReceivedFilterChange}
                      onSentFilterChange={ws.handleSentFilterChange}
                      onReceivedPageChange={ws.setReceivedPage}
                      onSentPageChange={ws.setSentPage}
                      onRegisterNewReceipt={() =>
                        ws.handleOpenRegisterReceipt()
                      }
                      onOpenReceiptDetails={ws.handleOpenReceiptDetails}
                      onApproveReceipt={ws.requestApproveReceipt}
                      onRejectReceipt={ws.requestRejectReceipt}
                      onDeleteReceipt={ws.handleDeleteReceipt}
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
                        rawSummary={ws.rawSummary}
                        settlementSummary={ws.settlementSummary}
                        isOptimal={ws.isOptimal}
                        isFinal={ws.isFinal}
                      />
                    </Suspense>
                  ))}
              </motion.div>
            </>
          )}
        </div>

        {/* Modals */}
        {!admin && ws.registerReceiptOpen && (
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
              onApprove={admin ? undefined : ws.requestApproveReceipt}
              onReject={admin ? undefined : ws.requestRejectReceipt}
              onDelete={admin ? undefined : (r) => ws.handleDeleteReceipt(r)}
              isDeleting={ws.isDeletingReceipt}
            />
          </Suspense>
        )}

        {ws.expenseDetailsOpen && (
          <Suspense fallback={null}>
            <ExpenseDetailsModal
              expense={ws.resolvedSelectedExpense}
              members={ws.members}
              open={ws.expenseDetailsOpen}
              onOpenChange={ws.setExpenseDetailsOpen}
              onEdit={admin ? undefined : ws.handleEditExpense}
              onDelete={admin ? undefined : ws.handleDeleteExpense}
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
            confirmAction === 'approve'
              ? 'تأیید رسید پرداخت؟'
              : 'رد رسید پرداخت؟'
          }
          description={
            confirmTargetReceipt ? (
              <span className="flex flex-col gap-2">
                <span>
                  {confirmAction === 'approve'
                    ? `آیا رسید به مبلغ ${formatNumber(confirmTargetReceipt.amount)} تومان از طرف «${confirmTargetReceipt.sender.name}» را تأیید می‌کنید؟`
                    : `آیا رسید به مبلغ ${formatNumber(confirmTargetReceipt.amount)} تومان از طرف «${confirmTargetReceipt.sender.name}» رد شود؟`}
                </span>
                {ws.isCheckingPendingReceipt && (
                  <span className="text-xs text-neutral-60">
                    در حال بررسی آخرین وضعیت رسید…
                  </span>
                )}
                {ws.pendingConfirmError && (
                  <span className="rounded-lg bg-danger-10/70 px-2.5 py-1.5 text-xs font-medium text-danger-50">
                    {getApiErrorMessage(ws.pendingConfirmError, {
                      fallback: 'دریافت آخرین وضعیت رسید انجام نشد.',
                    })}
                  </span>
                )}
                {!ws.isCheckingPendingReceipt &&
                  !ws.pendingConfirmError &&
                  !canExecutePendingConfirm && (
                    <span className="rounded-lg bg-warning-10/75 px-2.5 py-1.5 text-xs font-medium text-warning-60">
                      وضعیت این رسید تغییر کرده است و دیگر قابل{' '}
                      {confirmAction === 'approve' ? 'تأیید' : 'رد'} نیست.
                    </span>
                  )}
                {confirmTargetReceipt.warnings?.map((w) => (
                  <span
                    key={w.code}
                    className="rounded-lg bg-warning-10/75 px-2.5 py-1.5 text-xs font-medium text-warning-60"
                  >
                    {w.code === 'SETTLEMENT_BALANCE_CHANGED'
                      ? 'تراز یا اعضای اکیپ پس از ثبت این رسید تغییر کرده‌اند. پیش از تأیید مبلغ را بررسی کنید.'
                      : w.code === 'PAYMENT_EXCEEDS_CURRENT_DEBT'
                        ? 'مبلغ این رسید از بدهی فعلی بیشتر است.'
                        : w.message}
                  </span>
                ))}
              </span>
            ) : (
              ''
            )
          }
          confirmLabel={
            confirmAction === 'approve' ? 'تأیید نهایی رسید' : 'رد کردن رسید'
          }
          loadingText="در حال ثبت..."
          tone={confirmAction === 'reject' ? 'danger' : 'primary'}
          isLoading={ws.isConfirmingOrRejectingReceipt}
          confirmDisabled={!canExecutePendingConfirm}
          onConfirm={() => void ws.handleConfirmPendingReceiptAction()}
        />
      </div>
    </MotionConfig>
  );
};

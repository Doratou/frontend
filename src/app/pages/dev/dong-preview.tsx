import { useMemo, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Link } from 'react-router';
import { RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { toast } from '@/components/custom/toast';
import type {
  CreateExpensePayload,
  CreateSettlementPayload,
} from '@/features/dong/api/dong-api';
import { DongExpensesTab } from '@/features/dong/components/DongExpensesTab';
import { DongHeader, DongTabsBar } from '@/features/dong/components/DongHeader';
import { DongOverviewTab } from '@/features/dong/components/DongOverviewTab';
import { DongReceiptsTab } from '@/features/dong/components/DongReceiptsTab';
import { DongRegisterExpenseView } from '@/features/dong/components/DongRegisterExpenseView';
import { DongReportsTab } from '@/features/dong/components/DongReportsTab';
import { ExpenseDetailsModal } from '@/features/dong/components/ExpenseDetailsModal';
import { ReceiptDetailsModal } from '@/features/dong/components/ReceiptDetailsModal';
import { RegisterReceiptModal } from '@/features/dong/components/RegisterReceiptModal';
import { sortPendingFirst } from '@/features/dong/components/receipts/receipt-filters';
import {
  EXPENSES_PAGE_SIZE,
  RECEIPTS_PAGE_SIZE,
} from '@/features/dong/constants';
import {
  MOCK_EXPENSES,
  MOCK_FULL_LINKS,
  MOCK_GRAPH_NODES,
  MOCK_MEMBERS,
  MOCK_RECEIVED_RECEIPTS,
  MOCK_SENT_RECEIPTS,
  MOCK_SETTLEMENTS,
  MOCK_SIMPLIFIED_LINKS,
} from '@/features/dong/mock-data';
import type {
  DongMember,
  DongTab,
  Expense,
  ExpenseFilter,
  Receipt,
  ReceiptTabFilter,
} from '@/features/dong/types';
import { Sidebar } from '@/features/sidebar/components/Sidebar';
import { toPersianDigits } from '@/utils/format';

const EXTRA_DEV_RECEIVER_MEMBERS: DongMember[] = [
  { id: '8', name: 'زهرا کریمی', balance: 0, cardNumber: '6037997144112233' },
  { id: '9', name: 'حسین رضوان', balance: 0, cardNumber: '6219861077223344' },
  { id: '10', name: 'پویا شریفی', balance: 0, cardNumber: '6104337811998877' },
  {
    id: '11',
    name: 'نازنین طاهری',
    balance: 0,
    cardNumber: '5022291066554433',
  },
  {
    id: '12',
    name: 'سینا محمدپور',
    balance: 0,
    cardNumber: '6221061299887766',
  },
  {
    id: '13',
    name: 'المیرا نادری',
    balance: 0,
    cardNumber: '5892101133445566',
  },
  {
    id: '14',
    name: 'کیوان صالحی',
    balance: 0,
    cardNumber: '6274129188776655',
  },
  {
    id: '15',
    name: 'فرناز عباسی',
    balance: 0,
    cardNumber: '6037701022334455',
  },
];

type DevScenario = 'debtor' | 'creditor' | 'large' | 'settled';

const EXTRA_MOCK_EXPENSES: Expense[] = [
  {
    id: 'e9',
    title: 'کافه و نوشیدنی',
    subtitle: 'عصرانه ساحل',
    description: 'اسپرسو، موهیتو و کیک شکلاتی برای کل اکیپ',
    amount: 920000,
    payerId: '3',
    payer: MOCK_MEMBERS[2]!,
    date: '۲۴ آبان',
    myShare: 153000,
    category: 'خوراکی',
    splitMethod: 'equal',
    participants: MOCK_MEMBERS.map((m) => ({
      memberId: m.id,
      share: 153000,
    })),
  },
  {
    id: 'e10',
    title: 'خرید سوغاتی و کلوچه',
    subtitle: 'مسیر برگشت لاهیجان',
    description: 'کلوچه سنتی، چای بهاره و زیتون پرورده',
    amount: 1500000,
    payerId: '1',
    payer: MOCK_MEMBERS[0]!,
    date: '۲۸ آبان',
    myShare: 250000,
    category: 'خرید',
    splitMethod: 'equal',
    participants: MOCK_MEMBERS.map((m) => ({
      memberId: m.id,
      share: 250000,
    })),
  },
];

const INITIAL_EXPENSES: Expense[] = [...MOCK_EXPENSES, ...EXTRA_MOCK_EXPENSES];

const SCENARIO_PRESETS: Record<
  DevScenario,
  {
    label: string;
    groupName: string;
    netBalance: number;
    instruction?: string;
    hidePending?: boolean;
  }
> = {
  debtor: {
    label: 'بدهکار',
    groupName: 'سفر شمال و چالوس',
    netBalance: -450000,
  },
  creditor: {
    label: 'طلبکار',
    groupName: 'سفر شمال و چالوس',
    netBalance: 1850000,
    instruction: 'مجموعاً ۱,۸۵۰,۰۰۰ تومان از اعضای اکیپ طلبکار هستید.',
  },
  large: {
    label: 'مبلغ کلان',
    groupName: 'پروژه مشترک دانشگاهی',
    netBalance: -20000000,
    instruction: 'برای تسویه، ۲۰,۰۰۰,۰۰۰ تومان به مریم احمدی بپردازید.',
  },
  settled: {
    label: 'تسویه کامل',
    groupName: 'دورهمی آخر هفته',
    netBalance: 0,
    instruction: 'حساب شما در این اکیپ تسویه است.',
    hidePending: true,
  },
};

export function Component() {
  const [scenario, setScenario] = useState<DevScenario>('debtor');
  const [devToolbarOpen, setDevToolbarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<DongTab>('overview');
  const [isRegisteringExpense, setIsRegisteringExpense] = useState(false);

  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [receivedReceipts, setReceivedReceipts] = useState<Receipt[]>(
    MOCK_RECEIVED_RECEIPTS,
  );
  const [sentReceipts, setSentReceipts] =
    useState<Receipt[]>(MOCK_SENT_RECEIPTS);

  const [registerReceiptOpen, setRegisterReceiptOpen] = useState(false);
  const [registerReceiptReceiverId, setRegisterReceiptReceiverId] = useState<
    string | undefined
  >(undefined);
  const [registerReceiptAmount, setRegisterReceiptAmount] = useState<
    number | undefined
  >(undefined);

  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [receiptDetailsOpen, setReceiptDetailsOpen] = useState(false);

  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [expenseDetailsOpen, setExpenseDetailsOpen] = useState(false);
  const [expenseFilter, setExpenseFilter] = useState<ExpenseFilter>('all');
  const [expensePage, setExpensePage] = useState(1);
  const [receivedFilter, setReceivedFilter] = useState<ReceiptTabFilter>('all');
  const [sentFilter, setSentFilter] = useState<ReceiptTabFilter>('all');
  const [receivedPage, setReceivedPage] = useState(1);
  const [sentPage, setSentPage] = useState(1);
  const [pendingReceiptConfirm, setPendingReceiptConfirm] = useState<{
    action: 'approve' | 'reject';
    receipt: Receipt;
  } | null>(null);

  const preset = SCENARIO_PRESETS[scenario];

  const filteredExpenses = useMemo(
    () =>
      expenses.filter((e) => {
        if (expenseFilter === 'created_by_me') return e.payer.isCurrentUser;
        if (expenseFilter === 'my_presence') {
          return e.viewerParticipated ?? e.myShare > 0;
        }
        return true;
      }),
    [expenses, expenseFilter],
  );
  const paginatedExpenses = useMemo(
    () =>
      filteredExpenses.slice(
        (expensePage - 1) * EXPENSES_PAGE_SIZE,
        expensePage * EXPENSES_PAGE_SIZE,
      ),
    [filteredExpenses, expensePage],
  );

  const baseReceivedReceipts = useMemo(
    () =>
      SCENARIO_PRESETS[scenario].hidePending
        ? receivedReceipts.filter((r) => r.status !== 'pending')
        : receivedReceipts,
    [scenario, receivedReceipts],
  );
  const receivedCounts = useMemo(() => {
    const counts = { pending: 0, confirmed: 0, rejected: 0, canceled: 0 };
    for (const r of baseReceivedReceipts) {
      if (r.status === 'pending') counts.pending += 1;
      else if (r.status === 'approved') counts.confirmed += 1;
      else if (r.status === 'rejected') counts.rejected += 1;
      else if (r.status === 'canceled') counts.canceled += 1;
    }
    return counts;
  }, [baseReceivedReceipts]);
  const filteredReceivedReceipts = useMemo(
    () =>
      sortPendingFirst(
        baseReceivedReceipts.filter(
          (r) => receivedFilter === 'all' || r.status === receivedFilter,
        ),
      ),
    [baseReceivedReceipts, receivedFilter],
  );
  const safeReceivedPage = Math.min(
    receivedPage,
    Math.max(
      1,
      Math.ceil(filteredReceivedReceipts.length / RECEIPTS_PAGE_SIZE),
    ),
  );
  const paginatedReceivedReceipts = useMemo(
    () =>
      filteredReceivedReceipts.slice(
        (safeReceivedPage - 1) * RECEIPTS_PAGE_SIZE,
        safeReceivedPage * RECEIPTS_PAGE_SIZE,
      ),
    [filteredReceivedReceipts, safeReceivedPage],
  );

  const sentCounts = useMemo(() => {
    const counts = { pending: 0, confirmed: 0, rejected: 0, canceled: 0 };
    for (const r of sentReceipts) {
      if (r.status === 'pending') counts.pending += 1;
      else if (r.status === 'approved') counts.confirmed += 1;
      else if (r.status === 'rejected') counts.rejected += 1;
      else if (r.status === 'canceled') counts.canceled += 1;
    }
    return counts;
  }, [sentReceipts]);
  const filteredSentReceipts = useMemo(
    () =>
      sortPendingFirst(
        sentReceipts.filter(
          (r) => sentFilter === 'all' || r.status === sentFilter,
        ),
      ),
    [sentReceipts, sentFilter],
  );
  const safeSentPage = Math.min(
    sentPage,
    Math.max(1, Math.ceil(filteredSentReceipts.length / RECEIPTS_PAGE_SIZE)),
  );
  const paginatedSentReceipts = useMemo(
    () =>
      filteredSentReceipts.slice(
        (safeSentPage - 1) * RECEIPTS_PAGE_SIZE,
        safeSentPage * RECEIPTS_PAGE_SIZE,
      ),
    [filteredSentReceipts, safeSentPage],
  );

  const totalGroupExpenses = useMemo(
    () => expenses.reduce((sum, item) => sum + item.amount, 0),
    [expenses],
  );
  const myShareTotal = useMemo(
    () => expenses.reduce((sum, item) => sum + item.myShare, 0),
    [expenses],
  );
  const myPaidTotal = useMemo(
    () =>
      expenses
        .filter((item) => item.payer.isCurrentUser)
        .reduce((sum, item) => sum + item.amount, 0),
    [expenses],
  );

  const pendingReceived = useMemo(
    () =>
      preset.hidePending
        ? []
        : receivedReceipts.filter((r) => r.status === 'pending'),
    [preset.hidePending, receivedReceipts],
  );

  const activeSettlements = useMemo(
    () => (scenario === 'settled' ? [] : MOCK_SETTLEMENTS),
    [scenario],
  );

  const handleOpenRegisterReceipt = (receiverId?: string, amount?: number) => {
    setRegisterReceiptReceiverId(receiverId);
    setRegisterReceiptAmount(amount);
    setRegisterReceiptOpen(true);
  };

  const handleApproveReceipt = (receipt: Receipt) => {
    setReceivedReceipts((prev) =>
      prev.map((item) =>
        item.id === receipt.id ? { ...item, status: 'approved' } : item,
      ),
    );
    toast.success(`رسید ${receipt.sender.name} در حالت پیش‌نمایش تأیید شد.`);
  };

  const handleRejectReceipt = (receipt: Receipt) => {
    setReceivedReceipts((prev) =>
      prev.map((item) =>
        item.id === receipt.id ? { ...item, status: 'rejected' } : item,
      ),
    );
    toast.info(`رسید ${receipt.sender.name} در حالت پیش‌نمایش رد شد.`);
  };

  const handleMockCreateExpense = (payload: CreateExpensePayload) => {
    const payer = MOCK_MEMBERS[0]!;
    const myShareEntry = payload.shares.find(
      (s) => String(s.member_id) === payer.id,
    );
    const totalParticipants = Math.max(payload.shares.length, 1);
    const totalWeight = payload.shares.reduce(
      (sum, s) => sum + (s.value ?? 1),
      0,
    );
    const computeShare = (value?: number | null) => {
      if (payload.split_type === 'EXACT') return value ?? 0;
      if (payload.split_type === 'PERCENTAGE') {
        return Math.round((payload.total_amount_toman * (value ?? 0)) / 100);
      }
      if (payload.split_type === 'WEIGHTED') {
        return totalWeight > 0
          ? Math.round(
              (payload.total_amount_toman * (value ?? 1)) / totalWeight,
            )
          : 0;
      }
      return Math.round(payload.total_amount_toman / totalParticipants);
    };
    const estimatedShare = myShareEntry ? computeShare(myShareEntry.value) : 0;

    const nextExpense: Expense = {
      id: `mock-exp-${Date.now()}`,
      title: payload.title,
      subtitle: 'ثبت آزمایشی',
      description: payload.description ?? '',
      amount: payload.total_amount_toman,
      payerId: payer.id,
      payer,
      date: 'امروز',
      myShare: estimatedShare,
      category: 'سایر',
      splitMethod:
        payload.split_type === 'EXACT'
          ? 'amount'
          : payload.split_type === 'PERCENTAGE'
            ? 'percentage'
            : payload.split_type === 'WEIGHTED'
              ? 'weight'
              : 'equal',
      participants: payload.shares.map((s) => ({
        memberId: String(s.member_id),
        share: computeShare(s.value),
        percentage:
          payload.split_type === 'PERCENTAGE'
            ? (s.value ?? undefined)
            : undefined,
        weight:
          payload.split_type === 'WEIGHTED'
            ? (s.value ?? undefined)
            : undefined,
      })),
    };

    setExpenses((prev) => [nextExpense, ...prev]);
    return Promise.resolve(nextExpense);
  };

  const handleMockCreateSettlement = (payload: CreateSettlementPayload) => {
    const receiver =
      MOCK_MEMBERS.find((m) => Number(m.id) === payload.to_member_id) ??
      MOCK_MEMBERS[2]!;
    const nextReceipt: Receipt = {
      id: `mock-sent-${Date.now()}`,
      senderId: MOCK_MEMBERS[0]!.id,
      sender: MOCK_MEMBERS[0]!,
      receiverId: receiver.id,
      receiver,
      amount: payload.amount_toman,
      date: 'امروز',
      time: toPersianDigits('18:30'),
      status: 'pending',
      trackingCode: `TRX-${Math.floor(100000 + Math.random() * 899999)}`,
      note: payload.note ?? undefined,
    };

    setSentReceipts((prev) => [nextReceipt, ...prev]);
    return Promise.resolve(nextReceipt);
  };

  const handleResetMock = () => {
    setScenario('debtor');
    setExpenses(INITIAL_EXPENSES);
    setReceivedReceipts(MOCK_RECEIVED_RECEIPTS);
    setSentReceipts(MOCK_SENT_RECEIPTS);
    setIsRegisteringExpense(false);
    setActiveTab('overview');
    toast.success('داده‌های پیش‌نمایش بازنشانی شد.');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        dir="rtl"
        className="fixed inset-0 box-border flex h-dvh w-full items-stretch overflow-hidden overscroll-none bg-white p-0 md:gap-2.5 md:p-2"
      >
        <div className="h-full min-h-0 shrink-0">
          <Sidebar page="group" />
        </div>

        <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5">
          <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain xl:p-2.5">
            <div className="flex flex-col gap-3 p-2.5 sm:p-4 md:p-0">
              <DongHeader />

              <div className="flex flex-col gap-4 rounded-2xl border border-secondary-60/75 p-2.5 sm:gap-6 sm:rounded-3xl sm:border-secondary-60 sm:p-6">
                {isRegisteringExpense ? (
                  <DongRegisterExpenseView
                    groupId="dev-mock-group"
                    members={MOCK_MEMBERS}
                    onBack={() => setIsRegisteringExpense(false)}
                    onUploadAttachment={() =>
                      Promise.resolve({ id: Date.now() })
                    }
                    onCreateExpense={handleMockCreateExpense}
                    onSubmitSuccess={() => {
                      setIsRegisteringExpense(false);
                      setActiveTab('expenses');
                    }}
                  />
                ) : (
                  <>
                    <DongTabsBar
                      activeTab={activeTab}
                      onTabChange={(tab) => {
                        setActiveTab(tab);
                        setIsRegisteringExpense(false);
                      }}
                    />

                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {activeTab === 'overview' && (
                        <DongOverviewTab
                          groupName={preset.groupName}
                          members={MOCK_MEMBERS}
                          settlements={activeSettlements}
                          recentExpenses={expenses}
                          pendingReceipts={pendingReceived}
                          totalGroupExpenses={totalGroupExpenses}
                          myShareTotal={myShareTotal}
                          myPaidTotal={myPaidTotal}
                          myNetBalance={preset.netBalance}
                          settlementInstruction={preset.instruction}
                          onOpenRegisterReceipt={handleOpenRegisterReceipt}
                          onRegisterNewExpense={() =>
                            setIsRegisteringExpense(true)
                          }
                          onOpenExpenseDetails={(expense) => {
                            setSelectedExpense(expense);
                            setExpenseDetailsOpen(true);
                          }}
                          onOpenReceiptDetails={(receipt) => {
                            setSelectedReceipt(receipt);
                            setReceiptDetailsOpen(true);
                          }}
                          onViewReports={() => setActiveTab('reports')}
                          onViewAllExpenses={() => setActiveTab('expenses')}
                          onApproveReceipt={(receipt) =>
                            setPendingReceiptConfirm({
                              action: 'approve',
                              receipt,
                            })
                          }
                          onRejectReceipt={(receipt) =>
                            setPendingReceiptConfirm({
                              action: 'reject',
                              receipt,
                            })
                          }
                        />
                      )}

                      {activeTab === 'expenses' && (
                        <DongExpensesTab
                          expenses={paginatedExpenses}
                          totalGroupExpenses={totalGroupExpenses}
                          myShareTotal={myShareTotal}
                          myPaidTotal={myPaidTotal}
                          totalCount={filteredExpenses.length}
                          page={expensePage}
                          filter={expenseFilter}
                          onFilterChange={(next) => {
                            setExpenseFilter(next);
                            setExpensePage(1);
                          }}
                          onPageChange={setExpensePage}
                          onRegisterNewExpense={() =>
                            setIsRegisteringExpense(true)
                          }
                          onOpenExpenseDetails={(expense) => {
                            setSelectedExpense(expense);
                            setExpenseDetailsOpen(true);
                          }}
                        />
                      )}

                      {activeTab === 'receipts' && (
                        <DongReceiptsTab
                          receivedReceipts={paginatedReceivedReceipts}
                          sentReceipts={paginatedSentReceipts}
                          receivedTotalCount={filteredReceivedReceipts.length}
                          sentTotalCount={filteredSentReceipts.length}
                          receivedCounts={receivedCounts}
                          sentCounts={sentCounts}
                          receivedFilter={receivedFilter}
                          sentFilter={sentFilter}
                          receivedPage={safeReceivedPage}
                          sentPage={safeSentPage}
                          onReceivedFilterChange={(next) => {
                            setReceivedFilter(next);
                            setReceivedPage(1);
                          }}
                          onSentFilterChange={(next) => {
                            setSentFilter(next);
                            setSentPage(1);
                          }}
                          onReceivedPageChange={setReceivedPage}
                          onSentPageChange={setSentPage}
                          onRegisterNewReceipt={() =>
                            handleOpenRegisterReceipt()
                          }
                          onOpenReceiptDetails={(receipt) => {
                            setSelectedReceipt(receipt);
                            setReceiptDetailsOpen(true);
                          }}
                          onApproveReceipt={(receipt) =>
                            setPendingReceiptConfirm({
                              action: 'approve',
                              receipt,
                            })
                          }
                          onRejectReceipt={(receipt) =>
                            setPendingReceiptConfirm({
                              action: 'reject',
                              receipt,
                            })
                          }
                        />
                      )}

                      {activeTab === 'reports' && (
                        <DongReportsTab
                          nodes={MOCK_GRAPH_NODES}
                          fullLinks={MOCK_FULL_LINKS}
                          simplifiedLinks={MOCK_SIMPLIFIED_LINKS}
                          myNetBalance={preset.netBalance}
                        />
                      )}
                    </motion.div>
                  </>
                )}
              </div>

              <RegisterReceiptModal
                key={`${registerReceiptReceiverId ?? ''}-${registerReceiptAmount ?? ''}-${scenario}-${String(registerReceiptOpen)}`}
                open={registerReceiptOpen}
                onOpenChange={setRegisterReceiptOpen}
                groupId="dev-mock-group"
                members={
                  scenario === 'large'
                    ? [...MOCK_MEMBERS, ...EXTRA_DEV_RECEIVER_MEMBERS]
                    : MOCK_MEMBERS
                }
                defaultReceiverId={registerReceiptReceiverId}
                defaultAmount={registerReceiptAmount}
                onUploadAttachment={() => Promise.resolve({ id: Date.now() })}
                onCreateSettlement={handleMockCreateSettlement}
              />

              <ReceiptDetailsModal
                receipt={selectedReceipt}
                open={receiptDetailsOpen}
                onOpenChange={setReceiptDetailsOpen}
                onApprove={handleApproveReceipt}
                onReject={handleRejectReceipt}
              />

              <ExpenseDetailsModal
                expense={selectedExpense}
                members={MOCK_MEMBERS}
                open={expenseDetailsOpen}
                onOpenChange={setExpenseDetailsOpen}
              />
            </div>
          </div>
        </main>

        {/* Floating Dev Scenario Switcher */}
        <div className="fixed bottom-3 left-3 z-40">
          {devToolbarOpen ? (
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-primary-30 bg-white/95 p-2 shadow-lg backdrop-blur-md">
              <span className="px-1.5 text-[11px] font-bold text-primary-80">
                حالت تست:
              </span>
              {(Object.keys(SCENARIO_PRESETS) as DevScenario[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScenario(key)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    scenario === key
                      ? 'bg-secondary-70 text-white'
                      : 'bg-neutral-10 text-neutral-70 hover:bg-secondary-10'
                  }`}
                >
                  {SCENARIO_PRESETS[key].label}
                </button>
              ))}
              <button
                type="button"
                onClick={handleResetMock}
                title="بازنشانی داده‌ها"
                className="flex size-7 cursor-pointer items-center justify-center rounded-lg border border-neutral-20 text-neutral-60 hover:bg-neutral-10"
              >
                <RotateCcw className="size-3.5" />
              </button>
              <Link
                to="/dev/components"
                className="rounded-lg border border-primary-20 bg-primary-10 px-2.5 py-1 text-[11px] font-medium text-primary-80 hover:bg-primary-20/60"
              >
                کامپوننت‌ها
              </Link>
              <button
                type="button"
                onClick={() => setDevToolbarOpen(false)}
                aria-label="بستن نوار تست"
                className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-neutral-50 hover:bg-neutral-10"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setDevToolbarOpen(true)}
              className="flex cursor-pointer items-center gap-1.5 rounded-full border border-secondary-60/40 bg-white/95 px-3 py-1.5 text-xs font-bold text-secondary-80 shadow-md backdrop-blur-md hover:bg-secondary-10"
            >
              <SlidersHorizontal className="size-3.5" />
              حالت تست
            </button>
          )}
        </div>

        <ConfirmDialog
          open={Boolean(pendingReceiptConfirm)}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setPendingReceiptConfirm(null);
          }}
          title={
            pendingReceiptConfirm?.action === 'approve'
              ? 'تأیید رسید پرداخت؟'
              : 'رد رسید پرداخت؟'
          }
          description={
            pendingReceiptConfirm
              ? pendingReceiptConfirm.action === 'approve'
                ? `آیا رسید از طرف «${pendingReceiptConfirm.receipt.sender.name}» را تأیید می‌کنید؟`
                : `آیا رسید از طرف «${pendingReceiptConfirm.receipt.sender.name}» رد شود؟`
              : ''
          }
          confirmLabel={
            pendingReceiptConfirm?.action === 'approve'
              ? 'تأیید نهایی رسید'
              : 'رد کردن رسید'
          }
          tone={
            pendingReceiptConfirm?.action === 'reject' ? 'danger' : 'primary'
          }
          onConfirm={() => {
            if (!pendingReceiptConfirm) return;
            if (pendingReceiptConfirm.action === 'approve') {
              handleApproveReceipt(pendingReceiptConfirm.receipt);
            } else {
              handleRejectReceipt(pendingReceiptConfirm.receipt);
            }
            setPendingReceiptConfirm(null);
          }}
        />
      </div>
    </MotionConfig>
  );
}

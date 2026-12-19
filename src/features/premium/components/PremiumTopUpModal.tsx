import {
  useMemo,
  useState,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { Calendar, HardDrive, Sparkles, Users, Wallet, X } from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { useBottomSheetDrag } from '@/hooks/use-bottom-sheet-drag';
import { getPremiumErrorMessage } from '../api/premium-error';
import { DEFAULT_TOPUP_AMOUNT, QUOTE_DEBOUNCE_MS } from '../config';
import { useDebouncedValue } from '../hooks/use-debounced-value';
import { usePremiumQuote } from '../hooks/use-premium-quote';
import {
  buildTopUpQuoteRequest,
  formatTopUpNewMetric,
  getTopUpModalMeta,
} from '../top-up-meta';
import type { GroupPlan, PremiumTopUpKind } from '../types';
import { PremiumStepper } from './PremiumStepper';
import { PremiumTopUpPreview } from './PremiumTopUpPreview';

export interface PremiumTopUpModalProps {
  groupId: string;
  plan: GroupPlan;
  kind: PremiumTopUpKind | null;
  initialAmount?: number;
  isPurchasing: boolean;
  onPurchaseQuote: (quoteId: string) => Promise<unknown>;
  onClose: () => void;
  onTopUpWallet: (
    kind: PremiumTopUpKind,
    amount: number,
    neededTokens?: number,
  ) => void;
}

const TOP_UP_ICONS: Record<PremiumTopUpKind, ReactNode> = {
  duration: <Calendar className="size-6" />,
  members: <Users className="size-6" />,
  storage: <HardDrive className="size-6" />,
  hamyar: <Sparkles className="size-6" />,
};

function TopUpModalBody({
  groupId,
  plan,
  kind,
  initialAmount,
  isPurchasing,
  onPurchaseQuote,
  onClose,
  onTopUpWallet,
  headerRef,
  dragHandlers,
}: {
  groupId: string;
  plan: GroupPlan;
  kind: PremiumTopUpKind;
  initialAmount?: number;
  isPurchasing: boolean;
  onPurchaseQuote: (quoteId: string) => Promise<unknown>;
  onClose: () => void;
  onTopUpWallet: (
    kind: PremiumTopUpKind,
    amount: number,
    neededTokens?: number,
  ) => void;
  headerRef: Ref<HTMLDivElement>;
  dragHandlers: {
    onPointerDown: (e: PointerEvent<HTMLElement>) => void;
  };
}) {
  const [amount, setAmount] = useState<number>(
    () => initialAmount ?? DEFAULT_TOPUP_AMOUNT[kind],
  );
  const debouncedAmount = useDebouncedValue(amount, QUOTE_DEBOUNCE_MS);
  const isQuotePendingDebounce = amount !== debouncedAmount;

  const meta = getTopUpModalMeta(kind, plan);
  const icon = TOP_UP_ICONS[kind];

  const quoteRequest = useMemo(
    () => buildTopUpQuoteRequest(kind, plan, debouncedAmount),
    [kind, plan, debouncedAmount],
  );
  const quoteQuery = usePremiumQuote(groupId, quoteRequest, true);

  const quote = quoteQuery.data;
  const isQuoteUpdating = quoteQuery.isFetching || isQuotePendingDebounce;
  const hasEnoughBalance = quote ? quote.missingTokens <= 0 : true;
  const quoteError = quoteQuery.isError
    ? getPremiumErrorMessage(
        quoteQuery.error,
        'محاسبه‌ی قیمت انجام نشد. دوباره تلاش کنید.',
      )
    : null;

  const newMetricValue = useMemo(
    () => formatTopUpNewMetric(kind, plan, amount, quote),
    [kind, plan, amount, quote],
  );

  const handleSafeClose = () => {
    if (isPurchasing) return;
    onClose();
  };

  const handleConfirm = async () => {
    if (!quote || isQuoteUpdating) return;
    try {
      await onPurchaseQuote(quote.quoteId);
      toast.success(meta.successTitle);
      onClose();
    } catch (error) {
      toast.error(
        getPremiumErrorMessage(error, 'پرداخت انجام نشد. دوباره تلاش کنید.'),
      );
    }
  };

  return (
    <>
      <div
        ref={headerRef}
        {...dragHandlers}
        className="cursor-grab touch-none select-none active:cursor-grabbing"
      >
        <div
          aria-hidden="true"
          className="mx-auto mt-2.5 mb-0.5 h-1.5 w-10 shrink-0 rounded-full bg-neutral-30 md:hidden"
        />
        <header className="flex items-center justify-between gap-3 border-b border-neutral-10 bg-white px-4 py-2.5 md:px-5 md:py-3.5">
          <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center text-accent-70 md:size-10"
            >
              {icon}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <DialogTitle className="text-sm font-bold text-accent-80 md:text-heading-5">
                {meta.title}
              </DialogTitle>
              <DialogDescription className="truncate text-[11px] text-neutral-60 md:text-caption">
                {meta.subtitle}
              </DialogDescription>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            tone="accent"
            size="icon-md"
            radius="md"
            aria-label="بستن"
            disabled={isPurchasing}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={handleSafeClose}
            className="relative z-10 size-10 shrink-0 touch-manipulation rounded-lg border-accent-20 bg-accent-10/40 text-accent-70 after:absolute after:-inset-2 after:content-[''] hover:border-accent-30 hover:bg-accent-10 hover:text-accent-80 focus-visible:outline-accent-50"
          >
            <X className="size-5" />
          </Button>
        </header>
      </div>

      <div className="flex flex-col gap-5 overflow-y-auto p-5 sm:p-6">
        <PremiumStepper
          title={meta.stepperTitle}
          subtitle={meta.stepperSubtitle}
          helperText={meta.helperText}
          unit={meta.unit}
          value={amount}
          min={meta.min}
          step={meta.step}
          presets={meta.presets}
          icon={icon}
          onChange={setAmount}
          disabled={isPurchasing}
        />

        <PremiumTopUpPreview
          newMetricLabel={meta.newMetricLabel}
          newMetricValue={newMetricValue}
          costLabel={meta.costLabel}
          afterBalanceLabel={meta.afterBalanceLabel}
          fallbackMemberCount={plan.activeMembers}
          quote={quote}
          isLoading={quoteQuery.isLoading}
          isFetching={isQuoteUpdating}
          errorMessage={quoteError}
          onRetry={() => void quoteQuery.refetch()}
        />
      </div>

      <div className="h-px w-full bg-neutral-20" />

      <div className="flex items-center gap-3 px-4 py-3 pb-[max(1rem,env(safe-area-inset-bottom))] md:p-5">
        {hasEnoughBalance ? (
          <LoadingButton
            type="button"
            tone="accent"
            size="lg"
            radius="lg"
            isLoading={isPurchasing}
            loadingText="در حال پرداخت…"
            disabled={!quote || isQuoteUpdating || Boolean(quoteError)}
            onClick={() => void handleConfirm()}
            startIcon={icon}
            className="flex-1"
          >
            {meta.buttonVerb}
          </LoadingButton>
        ) : (
          <Button
            type="button"
            tone="primary"
            size="lg"
            radius="lg"
            onClick={() => onTopUpWallet(kind, amount, quote?.missingTokens)}
            startIcon={<Wallet className="size-5" />}
            className="flex-1"
          >
            افزایش موجودی توکن
          </Button>
        )}

        <Button
          type="button"
          variant="outline"
          tone="accent"
          size="lg"
          radius="lg"
          disabled={isPurchasing}
          onClick={handleSafeClose}
          className="border-accent-40 px-5 text-accent-70 hover:bg-accent-10 focus-visible:outline-accent-50"
        >
          انصراف
        </Button>
      </div>
    </>
  );
}

export function PremiumTopUpModal({
  groupId,
  plan,
  kind,
  initialAmount,
  isPurchasing,
  onPurchaseQuote,
  onClose,
  onTopUpWallet,
}: PremiumTopUpModalProps) {
  const handleClose = () => {
    onClose();
  };

  const { popupRef, backdropRef, headerRef, dragHandlers } = useBottomSheetDrag(
    {
      open: kind !== null,
      onClose: () => {
        if (!isPurchasing) handleClose();
      },
    },
  );

  return (
    <Dialog
      open={kind !== null}
      onOpenChange={(open) => {
        if (!open && !isPurchasing) handleClose();
      }}
    >
      <DialogContent
        ref={popupRef}
        backdropRef={backdropRef}
        className="top-auto right-0 bottom-0 left-0 max-h-[92dvh] w-full max-w-none translate-x-0 translate-y-0 rounded-t-3xl rounded-b-none border-0 bg-white data-ending-style:translate-y-full data-ending-style:scale-100 data-ending-style:opacity-100 data-starting-style:translate-y-full data-starting-style:scale-100 data-starting-style:opacity-100 md:top-1/2 md:right-auto md:bottom-auto md:left-1/2 md:max-h-[calc(100dvh-2rem)] md:w-[calc(100%-2rem)] md:max-w-140 md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl md:border md:border-neutral-30 md:data-ending-style:-translate-y-1/2 md:data-ending-style:scale-95 md:data-ending-style:opacity-0 md:data-starting-style:-translate-y-1/2 md:data-starting-style:scale-95 md:data-starting-style:opacity-0"
      >
        {kind !== null && (
          <TopUpModalBody
            key={`${kind}-${initialAmount ?? 'default'}`}
            groupId={groupId}
            plan={plan}
            kind={kind}
            initialAmount={initialAmount}
            isPurchasing={isPurchasing}
            onPurchaseQuote={onPurchaseQuote}
            onClose={handleClose}
            onTopUpWallet={onTopUpWallet}
            headerRef={headerRef}
            dragHandlers={dragHandlers}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

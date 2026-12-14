import { useMemo, useState, type ReactNode } from 'react';
import { Calendar, HardDrive, Sparkles, Users, Wallet } from 'lucide-react';
import { DialogTitleBar } from '@/components/custom/dialog-title-bar';
import { LoadingButton } from '@/components/custom/loading-button';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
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
      <DialogTitleBar
        tone="accent"
        icon={icon}
        title={meta.title}
        description={meta.subtitle}
        onClose={handleSafeClose}
      />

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

      <div className="flex items-center gap-3 p-5">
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
            className="flex-1 text-accent-80 hover:text-accent-80"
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
          tone="primary"
          size="lg"
          radius="lg"
          disabled={isPurchasing}
          onClick={handleSafeClose}
          className="px-5"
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
  return (
    <Dialog
      open={kind !== null}
      onOpenChange={(open) => {
        if (!open && !isPurchasing) onClose();
      }}
    >
      <DialogContent className="max-w-140 border border-neutral-30 bg-white">
        {kind !== null && (
          <TopUpModalBody
            key={`${kind}-${initialAmount ?? 'default'}`}
            groupId={groupId}
            plan={plan}
            kind={kind}
            initialAmount={initialAmount}
            isPurchasing={isPurchasing}
            onPurchaseQuote={onPurchaseQuote}
            onClose={onClose}
            onTopUpWallet={onTopUpWallet}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

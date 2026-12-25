import { useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { SlidersVertical } from 'lucide-react';
import { DialogTitleBar } from '@/components/custom/dialog-title-bar';
import { LoadingButton } from '@/components/custom/loading-button';
import { NumberField } from '@/components/custom/number-field';
import { SegmentedSwitch } from '@/components/custom/segmented-switch';
import { TextareaField } from '@/components/custom/textarea-field';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { resolveApiErrorMessage } from '@/lib/api/error';
import { createIdempotencyKey } from '@/lib/api/idempotency';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import {
  ADJUSTMENT_REASONS,
  adjustWallet,
  type AdjustmentBody,
  type WalletTransaction,
} from '../api/admin-user-wallet-api';

interface Props {
  userId: number;
  balance: number;
  tokenPrice?: number | null;
  onClose: () => void;
  onSuccess: (transaction: WalletTransaction) => void;
}

export function AdminWalletAdjustDialog({
  userId,
  balance,
  tokenPrice,
  onClose,
  onSuccess,
}: Props) {
  const [direction, setDirection] =
    useState<AdjustmentBody['direction']>('INCREASE');
  const [amount, setAmount] = useState<number | null>(0);
  const [reason, setReason] = useState<AdjustmentBody['reason']>();
  const [note, setNote] = useState('');
  // The same key is reused while retrying an identical request.
  const attempt = useRef({ signature: '', key: '' });

  const tokens = amount ?? 0;
  const increase = direction === 'INCREASE';
  const next = balance + (increase ? tokens : -tokens);
  const insufficient = next < 0;

  const mutation = useMutation({
    mutationFn: (body: AdjustmentBody) => {
      const signature = JSON.stringify(body);
      if (attempt.current.signature !== signature) {
        attempt.current = { signature, key: createIdempotencyKey('adjust') };
      }
      return adjustWallet(userId, body, attempt.current.key);
    },
    onSuccess,
    onError: (error) =>
      toast.error('تعدیل ثبت نشد', {
        description: resolveApiErrorMessage(error, {
          messages: {
            WALLET_INSUFFICIENT_BALANCE: 'موجودی کاربر کافی نیست.',
            WALLET_BALANCE_OVERFLOW: 'مقدار از سقف موجودی بیشتر است.',
          },
        }),
      }),
  });

  return (
    <Dialog open onOpenChange={(open) => !open && !mutation.isPending && onClose()}>
      <DialogContent className="max-w-md max-sm:top-auto max-sm:bottom-0 max-sm:w-full max-sm:max-w-none max-sm:translate-y-0 max-sm:rounded-b-none">
        <DialogTitleBar
          tone="primary"
          icon={<SlidersVertical className="size-6" />}
          title="تعدیل موجودی"
          description="ثبت تعدیل دستی"
          onClose={() => !mutation.isPending && onClose()}
        />
        <div className="flex min-h-0 flex-col gap-4 overflow-y-auto p-4">
          <SegmentedSwitch
            role="radiogroup"
            tone="primary"
            equalGrid
            value={direction}
            onChange={setDirection}
            options={[
              { id: 'INCREASE', label: 'افزایش' },
              { id: 'DECREASE', label: 'کاهش' },
            ]}
          />
          <NumberField
            label="مقدار توکن"
            min={0}
            step={1}
            format={{ maximumFractionDigits: 0 }}
            value={amount}
            onValueChange={setAmount}
            error={
              insufficient
                ? `کاهش نمی‌تواند بیشتر از موجودی (${formatNumber(balance)} توکن) باشد.`
                : undefined
            }
          />
          {tokenPrice != null && (
            <p className="text-caption text-neutral-60">
              معادل تومانی: {formatNumber(tokens * tokenPrice)} تومان
            </p>
          )}
          <fieldset>
            <legend className="mb-2 text-sm font-bold text-primary-80">
              دلیل تعدیل (الزامی)
            </legend>
            <div className="flex flex-wrap gap-2">
              {Object.entries(ADJUSTMENT_REASONS).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={reason === value}
                  onClick={() => setReason(value as AdjustmentBody['reason'])}
                  className={cn(
                    'h-10 cursor-pointer rounded-xl border px-3.5 text-xs font-semibold',
                    reason === value
                      ? 'border-primary-70 bg-primary-70 text-white'
                      : 'border-primary-20 text-primary-80',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          <TextareaField
            label="توضیحات"
            rows={2}
            maxLength={1000}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <div className="flex justify-between rounded-2xl bg-primary-10 p-4 text-sm text-primary-80">
            <span>موجودی فعلی: {formatNumber(balance)}</span>
            <span aria-hidden="true">←</span>
            <strong className={cn(insufficient && 'text-danger-60')}>
              موجودی جدید: {formatNumber(next)}
            </strong>
          </div>
        </div>
        <footer className="flex gap-3 border-t border-primary-20 p-4">
          <LoadingButton
            size="lg"
            className="flex-1"
            isLoading={mutation.isPending}
            disabled={
              !reason ||
              !Number.isInteger(tokens) ||
              tokens <= 0 ||
              insufficient
            }
            onClick={() =>
              reason &&
              mutation.mutate({
                direction,
                token_amount: tokens,
                reason,
                note: note.trim() || undefined,
              })
            }
          >
            ثبت تعدیل
          </LoadingButton>
          <Button
            size="lg"
            variant="outline"
            className="flex-1"
            disabled={mutation.isPending}
            onClick={onClose}
          >
            انصراف
          </Button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, RefreshCw, X } from 'lucide-react';
import telegramIcon from '@/assets/profile/telegram.svg';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import { copyToClipboard } from '@/utils/clipboard';
import { telegramKeys } from '../api/query-keys';
import { getTelegramErrorMessage } from '../api/telegram-error';
import {
  useCreateTelegramLinkTokenMutation,
  useTelegramStatusQuery,
} from '../hooks/use-telegram';
import type { TelegramStatus } from '../types';
import { TelegramDirectLinkCard } from './TelegramDirectLinkCard';
import { TelegramLinkStatusBar } from './TelegramLinkStatusBar';
import { TelegramManualLinkCard } from './TelegramManualLinkCard';
import { TelegramMobileQrCard } from './TelegramMobileQrCard';

const POLL_INTERVAL_MS = 3_000;

export interface TelegramLinkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConnected?: (status: TelegramStatus) => void;
}

export interface TelegramLinkPanelProps {
  active: boolean;
  onClose: () => void;
  onConnected?: (status: TelegramStatus) => void;
  asDialog?: boolean;
}

export function TelegramLinkPanel({
  active,
  onClose,
  onConnected,
  asDialog = false,
}: TelegramLinkPanelProps) {
  const queryClient = useQueryClient();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [copiedField, setCopiedField] = useState<'code' | 'command' | null>(
    null,
  );
  const handledLinkedRef = useRef(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const createTokenMutation = useCreateTelegramLinkTokenMutation();
  const {
    data: token,
    mutate: generateToken,
    reset: resetToken,
  } = createTokenMutation;

  useEffect(() => {
    if (!active) {
      handledLinkedRef.current = false;
      resetToken();
      return;
    }
    generateToken(undefined, {
      onSuccess: () => {
        setNowMs(Date.now());
      },
    });
  }, [active, generateToken, resetToken]);

  const requestNewToken = () => {
    setCopiedField(null);
    resetToken();
    generateToken(undefined, {
      onSuccess: () => {
        setNowMs(Date.now());
      },
    });
  };

  const expiresAtMs = token ? Date.parse(token.expiresAt) : NaN;
  const remainingSeconds =
    token && Number.isFinite(expiresAtMs)
      ? Math.max(0, Math.ceil((expiresAtMs - nowMs) / 1000))
      : 0;
  const totalSeconds = token?.expiresInSeconds ?? 300;
  const progressPercent = Math.min(
    100,
    Math.max(
      0,
      Math.round((remainingSeconds / Math.max(1, totalSeconds)) * 100),
    ),
  );
  const isExpired = Boolean(token) && remainingSeconds <= 0;

  useEffect(() => {
    if (!active || !token || isExpired) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1_000);
    return () => window.clearInterval(timer);
  }, [active, token, isExpired]);

  const statusQuery = useTelegramStatusQuery({
    enabled: active && Boolean(token) && !isExpired,
    refetchInterval:
      active && Boolean(token) && !isExpired ? POLL_INTERVAL_MS : false,
  });

  useEffect(() => {
    if (!active || handledLinkedRef.current) return;
    if (statusQuery.data?.linked) {
      handledLinkedRef.current = true;
      void queryClient.invalidateQueries({ queryKey: ROOT_QUERY_KEYS.profile });
      void queryClient.invalidateQueries({ queryKey: telegramKeys.status() });
      void queryClient.invalidateQueries({ queryKey: ROOT_QUERY_KEYS.wallet });
      void queryClient.invalidateQueries({
        queryKey: ROOT_QUERY_KEYS.notificationPreferences,
      });
      toast.success('حساب تلگرام شما با موفقیت متصل شد.');
      onConnected?.(statusQuery.data);
      onClose();
    }
  }, [active, statusQuery.data, queryClient, onConnected, onClose]);

  const handleCopy = (value: string, field: 'code' | 'command') => {
    void copyToClipboard(value).then((ok) => {
      if (!ok) {
        toast.error('کپی انجام نشد. لطفاً دستی انتخاب و کپی کنید.');
        return;
      }
      setCopiedField(field);
      toast.success(
        field === 'command' ? 'دستور اتصال کپی شد.' : 'کد تأیید کپی شد.',
      );
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2_000);
    });
  };

  const errorMessage = createTokenMutation.isError
    ? (getTelegramErrorMessage(createTokenMutation.error, 'linkToken') ??
      'دریافت کد اتصال تلگرام انجام نشد.')
    : null;

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-20/80 bg-white px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-info-10 ring-4 ring-info-10/60 sm:size-11"
          >
            <img
              src={telegramIcon}
              alt=""
              width={26}
              height={26}
              className="size-6 object-contain sm:size-6.5"
            />
          </span>
          <div className="min-w-0">
            {asDialog ? (
              <>
                <DialogTitle className="truncate text-heading-6 font-bold text-neutral-90">
                  اتصال به ربات تلگرام
                </DialogTitle>
                <DialogDescription className="truncate text-caption text-neutral-60">
                  حساب دوراتو خود را در دو گام ساده متصل کنید
                </DialogDescription>
              </>
            ) : (
              <>
                <h2 className="truncate text-heading-6 font-bold text-neutral-90">
                  اتصال به ربات تلگرام
                </h2>
                <p className="truncate text-caption text-neutral-60">
                  حساب دوراتو خود را در دو گام ساده متصل کنید
                </p>
              </>
            )}
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon-md"
          aria-label="بستن"
          onClick={onClose}
          className="shrink-0 rounded-md text-neutral-60 hover:bg-neutral-10 hover:text-neutral-90"
        >
          <ArrowLeft className="size-5 sm:hidden" strokeWidth={2} />
          <X className="hidden size-4.5 sm:block" strokeWidth={2} />
        </Button>
      </div>

      {/* Scrollable Body */}
      <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto bg-[#fafaff] p-4 sm:bg-transparent sm:p-5">
        {createTokenMutation.isPending || (!token && !errorMessage) ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2.5 py-14 text-muted-foreground">
            <Spinner className="size-6 text-primary-70" />
            <span className="text-caption font-medium">
              در حال ایجاد کد اتصال یک‌بارمصرف…
            </span>
          </div>
        ) : errorMessage ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-danger-20 bg-danger-10/40 p-5 text-center">
            <p className="text-caption font-medium text-danger-60">
              {errorMessage}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={requestNewToken}
              startIcon={<RefreshCw className="size-4" />}
              className="h-9 rounded-md border-danger-40 text-danger-60 hover:bg-danger-10"
            >
              تلاش مجدد
            </Button>
          </div>
        ) : token ? (
          <>
            <p className="text-caption font-bold text-neutral-90 sm:hidden">
              گام اول: اتصال سریع
            </p>

            <TelegramDirectLinkCard deepLink={token.deepLink} />

            <div className="flex items-center gap-3 px-2">
              <span aria-hidden="true" className="h-px flex-1 bg-neutral-20" />
              <span className="text-[11px] font-medium text-neutral-60">
                یا
              </span>
              <span aria-hidden="true" className="h-px flex-1 bg-neutral-20" />
            </div>

            <TelegramManualLinkCard
              botUsername={token.botUsername}
              deepLink={token.deepLink}
              manualCommand={token.manualCommand}
              otpCode={token.otpCode}
              copiedField={copiedField}
              onCopy={handleCopy}
            />

            <TelegramMobileQrCard deepLink={token.deepLink} />
          </>
        ) : null}
      </div>

      {token && !errorMessage ? (
        <TelegramLinkStatusBar
          isExpired={isExpired}
          isFetching={statusQuery.isFetching}
          remainingSeconds={remainingSeconds}
          progressPercent={progressPercent}
          onRecheck={() => void statusQuery.refetch()}
          onRequestNewToken={requestNewToken}
        />
      ) : null}
    </div>
  );
}

export function TelegramLinkDialog({
  open,
  onOpenChange,
  onConnected,
}: TelegramLinkDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border border-primary-20/80 bg-card p-0 shadow-[0_18px_48px_rgba(58,53,135,0.14)] max-sm:inset-0 max-sm:top-0 max-sm:left-0 max-sm:h-[100dvh] max-sm:max-h-[100dvh] max-sm:w-screen max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:border-0">
        <TelegramLinkPanel
          active={open}
          asDialog
          onClose={() => onOpenChange(false)}
          onConnected={onConnected}
        />
      </DialogContent>
    </Dialog>
  );
}

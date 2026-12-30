import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Share2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useAuthStore } from '@/stores/auth-store';
import { getShareSessionId, subscribeSharedMedia } from '@/lib/shared-media';
import { toast } from '@/components/custom/toast';

type Props = {
  label: string;
  prepare: (signal: AbortSignal) => Promise<File[]>;
  children?: ReactNode;
  disabled?: boolean;
  onClose?: () => void;
};

export function ShareFiles({ label, ...props }: Props) {
  const [session, setSession] = useState<string>();
  const { onClose } = props;
  const close = useCallback(() => {
    setSession(undefined);
    onClose?.();
  }, [onClose]);
  const owner = useAuthStore((state) => state.user?.id);
  useEffect(() => {
    if (!session) return;
    return useAuthStore.subscribe((next, previous) => {
      if (next.user?.id !== previous.user?.id) close();
    });
  }, [session, close]);
  if (
    !owner ||
    typeof navigator.share !== 'function' ||
    typeof navigator.canShare !== 'function'
  )
    return null;
  return (
    <>
      <button
        type="button"
        className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-xl border border-secondary-30 bg-card px-3 text-button-sm text-secondary-80"
        onClick={() => {
          const id = getShareSessionId(owner);
          if (id) setSession(id);
          else toast.error('نشست معتبر نیست. دوباره وارد حساب شوید.');
        }}
      >
        <Share2 className="size-4" />
        {label}
      </button>
      {session && (
        <Dialog
          open
          onOpenChange={(next) => {
            if (!next) close();
          }}
        >
          <DialogContent className="gap-4 p-5">
            <DialogTitle className="font-bold">{label}</DialogTitle>
            <ShareContent
              {...props}
              owner={owner}
              session={session}
              close={close}
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

function ShareContent({
  owner,
  session,
  close,
  prepare,
  children,
  disabled,
}: Omit<Props, 'label'> & {
  owner: string;
  session: string;
  close: () => void;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const task = useRef<AbortController | null>(null);
  useEffect(() => {
    const unsubscribe = subscribeSharedMedia(() => {
      if (getShareSessionId(owner) !== session) {
        task.current?.abort();
        close();
      }
    });
    return () => {
      unsubscribe();
      task.current?.abort();
    };
  }, [owner, session, close]);
  async function submit() {
    if (session !== getShareSessionId(owner)) return close();
    setBusy(true);
    setError('');
    const controller = new AbortController();
    task.current = controller;
    try {
      if (files.length) {
        await navigator.share({ files });
        if (!controller.signal.aborted) close();
        return;
      }
      const result = await prepare(controller.signal);
      if (controller.signal.aborted) return;
      if (session !== getShareSessionId(owner)) return close();
      if (!result.length || !navigator.canShare({ files: result })) {
        setError('این دستگاه از اشتراک این فایل‌ها پشتیبانی نمی‌کند.');
        return;
      }
      setFiles(result);
    } catch (e) {
      if (
        controller.signal.aborted ||
        (e instanceof Error && e.name === 'AbortError')
      )
        return;
      setError(
        e instanceof RangeError
          ? e.message
          : 'اشتراک فایل انجام نشد. دوباره تلاش کنید.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <fieldset
        disabled={busy || files.length > 0}
        className="min-h-0 overflow-y-auto"
      >
        {children}
      </fieldset>
      {error && (
        <p role="alert" className="text-danger-60">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          disabled={disabled || busy}
          onClick={() => void submit()}
          className="min-h-11 flex-1 rounded-xl bg-primary px-3 text-primary-foreground disabled:opacity-50"
        >
          {busy
            ? 'لطفاً صبر کنید…'
            : files.length
              ? 'ارسال با برنامه‌های گوشی'
              : 'آماده‌سازی فایل'}
        </button>
        <button type="button" className="px-3" onClick={close}>
          بستن
        </button>
      </div>
    </>
  );
}

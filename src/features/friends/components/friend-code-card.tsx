import { useEffect, useId, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';

const COPIED_FEEDBACK_MS = 1800;

interface FriendCodeCardProps {
  friendCode: string | null;
  /** `compact` is a single slim row, used where vertical space is limited. */
  variant?: 'card' | 'compact';
}

/** Copies the code and shows a short "copied" state on the button. */
function useCopyFriendCode(friendCode: string | null) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    if (!friendCode) return;
    try {
      await navigator.clipboard.writeText(friendCode);
      toast.success('کد دوستی کپی شد');
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(
        () => setCopied(false),
        COPIED_FEEDBACK_MS,
      );
    } catch {
      toast.error('کپی انجام نشد', {
        description: 'کد را به‌صورت دستی کپی کنید.',
      });
    }
  }

  return { copied, copy };
}

/** Shows the current user's own friend code with a copy button. */
export function FriendCodeCard({
  friendCode,
  variant = 'card',
}: FriendCodeCardProps) {
  const titleId = useId();
  const { copied, copy } = useCopyFriendCode(friendCode);

  const copyButton = (
    <Button
      type="button"
      variant={copied ? 'default' : 'outline'}
      tone={copied ? 'secondary' : 'primary'}
      radius="md"
      startIcon={
        copied ? (
          <Check className="size-4 motion-safe:animate-in motion-safe:zoom-in-50" />
        ) : (
          <Copy className="size-4" />
        )
      }
      disabled={!friendCode}
      onClick={() => void copy()}
      className="h-9 min-w-24 justify-center text-button-sm"
    >
      {copied ? 'کپی شد' : 'کپی کد'}
    </Button>
  );

  if (variant === 'compact') {
    return (
      <section
        aria-labelledby={titleId}
        className="flex items-center justify-between gap-3 rounded-2xl border border-primary-20 bg-linear-to-br from-primary-10 to-secondary-10 px-3 py-2 dark:from-primary-80/60 dark:to-secondary-80/40"
      >
        <div className="flex min-w-0 flex-col">
          <h2 id={titleId} className="text-caption font-normal text-neutral-60">
            کد دوستی شما
          </h2>
          <bdi
            dir="ltr"
            className="text-start text-button-md font-bold text-primary-80 select-all"
          >
            {friendCode ?? '—'}
          </bdi>
        </div>
        {copyButton}
      </section>
    );
  }

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-3 rounded-2xl border border-primary-20 bg-linear-to-br from-primary-10 to-secondary-10 p-4 shadow-xs dark:from-primary-80/60 dark:to-secondary-80/40"
    >
      <div className="flex flex-col gap-1">
        <h2 id={titleId} className="text-heading-5 text-primary-80">
          کد دوستی شما
        </h2>
        <p className="text-caption text-neutral-60">
          دوستانت با این کد می‌توانند تو را در بخش افزودن دوست پیدا کنند و برایت
          درخواست بفرستند.
        </p>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-primary-20 bg-card p-2">
        {copyButton}
        <bdi
          dir="ltr"
          className="px-2 text-button-md font-bold text-primary-80 select-all"
        >
          {friendCode ?? '—'}
        </bdi>
      </div>
    </section>
  );
}

import { useEffect, useId, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { copyToClipboard } from '@/utils/clipboard';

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
    const ok = await copyToClipboard(friendCode);
    if (!ok) {
      toast.error('کپی انجام نشد', {
        description: 'کد را به‌صورت دستی کپی کنید.',
      });
      return;
    }
    toast.success('کد دوستی کپی شد');
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => setCopied(false),
      COPIED_FEEDBACK_MS,
    );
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
  const compact = variant === 'compact';

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'rounded-2xl border border-primary-20 bg-linear-to-br from-primary-10 to-secondary-10 shadow-xs',
        compact ? 'px-3 py-2' : 'flex flex-col gap-3 p-4',
      )}
    >
      {!compact && (
        <div className="flex flex-col gap-1">
          <h2 id={titleId} className="text-heading-5 text-primary-80">
            کد دوستی شما
          </h2>
          <p className="text-caption text-neutral-60">
            دوستانت با این کد می‌توانند تو را در بخش افزودن دوست پیدا کنند و
            برایت درخواست بفرستند.
          </p>
        </div>
      )}
      <div
        className={cn(
          'flex items-center justify-between gap-2',
          !compact &&
            'rounded-xl border border-primary-20 bg-card py-2 ps-3 pe-2',
        )}
      >
        <div className="min-w-0">
          {compact && (
            <h2
              id={titleId}
              className="text-caption font-normal text-neutral-60"
            >
              کد دوستی شما
            </h2>
          )}
          <bdi
            dir="ltr"
            className="inline-block max-w-full font-mono text-sm/6 font-bold break-all text-primary-80 select-all"
          >
            {friendCode ?? '—'}
          </bdi>
        </div>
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
          className={cn(
            'min-w-23 gap-1.5 text-button-sm',
            compact ? 'h-8.5' : 'h-9',
          )}
        >
          {copied ? 'کپی شد' : 'کپی کد'}
        </Button>
      </div>
    </section>
  );
}

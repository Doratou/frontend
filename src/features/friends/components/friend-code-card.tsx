import { useId } from 'react';
import { Copy } from 'lucide-react';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/features/auth/stores/auth-store';

/** Shows the current user's own friend code with a copy button. */
export function FriendCodeCard() {
  const titleId = useId();
  const friendCode = useAuthStore((state) => state.user?.friendCode ?? null);

  async function copyCode() {
    if (!friendCode) return;
    try {
      await navigator.clipboard.writeText(friendCode);
      toast.success('کد دوستی کپی شد');
    } catch {
      toast.error('کپی انجام نشد', {
        description: 'کد را به‌صورت دستی کپی کنید.',
      });
    }
  }

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-3 rounded-2xl border border-primary-20 bg-primary-10 p-4 dark:bg-primary-80/40"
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
        <Button
          type="button"
          variant="outline"
          radius="md"
          startIcon={<Copy className="size-4" />}
          disabled={!friendCode}
          onClick={() => void copyCode()}
          className="h-9 text-button-sm"
        >
          کپی کد
        </Button>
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

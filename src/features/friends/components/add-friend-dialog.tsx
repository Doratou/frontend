import { useState } from 'react';
import { Send, Users } from 'lucide-react';
import { DialogTitleBar } from '@/components/custom/dialog-title-bar';
import { LoadingButton } from '@/components/custom/loading-button';
import { TextField } from '@/components/custom/text-field';
import { UserAvatar } from '@/components/custom/user-avatar';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/features/auth/stores/auth-store';
import { FRIEND_CODE_EXAMPLE } from '@/features/friends/config';
import { useFriendCodeLookup } from '@/features/friends/hooks/use-friend-code-lookup';
import { useSendFriendRequest } from '@/features/friends/hooks/use-friend-mutations';
import { getApiErrorMessage } from '@/lib/api/error';

function AddFriendForm({ onDone }: { onDone: () => void }) {
  const [input, setInput] = useState('');
  const [touched, setTouched] = useState(false);
  const currentUserId = useAuthStore((state) => state.user?.id);
  const lookup = useFriendCodeLookup(input);
  const sendRequest = useSendFriendRequest();

  const formatError =
    touched && lookup.code !== '' && !lookup.isCodeValid
      ? `کد دوستی معتبر نیست. نمونه: ${FRIEND_CODE_EXAMPLE}`
      : undefined;
  const lookupError = lookup.error
    ? getApiErrorMessage(lookup.error)
    : undefined;
  const foundUser = lookup.user;
  const isSelf = foundUser !== undefined && foundUser.id === currentUserId;

  return (
    <div className="flex flex-col gap-4 p-4">
      <TextField
        label="کد دوستی"
        value={input}
        placeholder={FRIEND_CODE_EXAMPLE}
        dir="ltr"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        status={foundUser ? 'success' : 'default'}
        error={formatError ?? lookupError}
        description="کد دوستی با DR- شروع می‌شود."
        onChange={(event) => setInput(event.target.value)}
        onBlur={() => setTouched(true)}
      />

      <div aria-live="polite" className="flex flex-col gap-2">
        {lookup.isSearching ? (
          <>
            <p role="status" className="sr-only">
              در حال جستجوی کاربر…
            </p>
            <Skeleton className="h-20 rounded-2xl" />
          </>
        ) : foundUser ? (
          <>
            <p className="text-caption text-neutral-70">کاربر یافت‌شده</p>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary-20 bg-primary-10 p-3 dark:bg-primary-80/40">
              <div className="flex min-w-0 items-center gap-3">
                <UserAvatar
                  name={foundUser.name}
                  avatarUrl={foundUser.avatarUrl}
                  size="lg"
                />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-button-sm text-primary-80">
                    <bdi>{foundUser.name}</bdi>
                  </span>
                  <bdi
                    dir="ltr"
                    className="text-start text-caption text-neutral-60"
                  >
                    {lookup.code}
                  </bdi>
                </div>
              </div>
              <LoadingButton
                type="button"
                size="lg"
                radius="md"
                startIcon={<Send className="size-4 rtl:-scale-x-100" />}
                isLoading={sendRequest.isPending}
                loadingText="در حال ارسال…"
                disabled={isSelf}
                onClick={() =>
                  sendRequest.mutate(foundUser.id, { onSuccess: onDone })
                }
              >
                ارسال درخواست
              </LoadingButton>
            </div>
            {isSelf && (
              <p className="text-caption text-neutral-60">
                این کد دوستی خودتان است.
              </p>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}

interface AddFriendDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// The form lives inside the popup, so its state is discarded whenever the dialog closes.
export function AddFriendDialog({ open, onOpenChange }: AddFriendDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitleBar
          icon={<Users className="size-6" />}
          title="افزودن دوست"
          description="کد دوستی کاربر را وارد کنید و درخواست دوستی بفرستید"
          onClose={() => onOpenChange(false)}
        />
        <AddFriendForm onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

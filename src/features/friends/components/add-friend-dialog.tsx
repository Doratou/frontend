import { useState } from 'react';
import { Send, Users } from 'lucide-react';
import { DialogTitleBar } from '@/components/custom/dialog-title-bar';
import { LoadingButton } from '@/components/custom/loading-button';
import { TextField } from '@/components/custom/text-field';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useFriendRequests } from '@/features/friends/api/get-friend-requests';
import { useFriends } from '@/features/friends/api/get-friends';
import { FRIEND_CODE_EXAMPLE } from '@/features/friends/config';
import { useFriendCodeLookup } from '@/features/friends/hooks/use-friend-code-lookup';
import { useSendFriendRequest } from '@/features/friends/hooks/use-friend-mutations';
import { getApiErrorMessage } from '@/lib/api/error';
import { FriendAvatar } from './friend-avatar';

function AddFriendForm({
  onDone,
  onPendingChange,
  currentUserId,
}: {
  onDone: () => void;
  onPendingChange: (pending: boolean) => void;
  currentUserId: string | null;
}) {
  const [input, setInput] = useState('');
  const [touched, setTouched] = useState(false);
  const lookup = useFriendCodeLookup(input);
  const sendRequest = useSendFriendRequest();
  const { data: friends = [] } = useFriends();
  const { data: outgoing = [] } = useFriendRequests('outgoing');
  const { data: incoming = [] } = useFriendRequests('incoming');

  const formatError =
    touched && lookup.code !== '' && !lookup.isCodeValid
      ? `کد دوستی معتبر نیست. نمونه: ${FRIEND_CODE_EXAMPLE}`
      : undefined;
  const lookupError = lookup.error
    ? getApiErrorMessage(lookup.error)
    : undefined;
  const foundUser = lookup.user;
  const isSelf = foundUser !== undefined && foundUser.id === currentUserId;
  const isAlreadyFriend =
    foundUser !== undefined && friends.some((f) => f.user.id === foundUser.id);
  const hasOutgoingRequest =
    foundUser !== undefined && outgoing.some((r) => r.user.id === foundUser.id);
  const hasIncomingRequest =
    foundUser !== undefined && incoming.some((r) => r.user.id === foundUser.id);

  const relationNotice = isSelf
    ? 'این کد دوستی خودتان است.'
    : isAlreadyFriend
      ? 'شما هم‌اکنون با این کاربر دوست هستید.'
      : hasOutgoingRequest
        ? 'قبلاً برای این کاربر درخواست دوستی فرستاده‌اید.'
        : hasIncomingRequest
          ? 'این کاربر قبلاً برای شما درخواست فرستاده است؛ می‌توانید از بخش درخواست‌های دریافتی تاییدش کنید.'
          : null;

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
            <div className="flex flex-col gap-3 rounded-2xl border border-primary-20 bg-primary-10 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <FriendAvatar user={foundUser} size="lg" />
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
                endIcon={<Send className="size-4 rtl:-scale-x-100" />}
                isLoading={sendRequest.isPending}
                loadingText="در حال ارسال…"
                disabled={relationNotice !== null}
                className="w-full sm:w-auto"
                onClick={() => {
                  onPendingChange(true);
                  sendRequest.mutate(foundUser.id, {
                    onSuccess: onDone,
                    onSettled: () => onPendingChange(false),
                  });
                }}
              >
                ارسال درخواست
              </LoadingButton>
            </div>
            {relationNotice && (
              <p className="text-caption text-neutral-60">{relationNotice}</p>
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
  /** Used to block sending a request to yourself. */
  currentUserId: string | null;
}

// The form lives inside the popup, so its state is discarded whenever the dialog closes.
export function AddFriendDialog({
  open,
  onOpenChange,
  currentUserId,
}: AddFriendDialogProps) {
  const [isSending, setIsSending] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isSending) onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogTitleBar
          icon={<Users className="size-6" />}
          title="افزودن دوست"
          description="کد دوستی کاربر را وارد کنید و درخواست دوستی بفرستید"
          onClose={() => {
            if (!isSending) onOpenChange(false);
          }}
        />
        <AddFriendForm
          onDone={() => onOpenChange(false)}
          onPendingChange={setIsSending}
          currentUserId={currentUserId}
        />
      </DialogContent>
    </Dialog>
  );
}

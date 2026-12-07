import { UserMinus } from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Friend } from '@/features/friends/types';
import { FriendAvatar } from './friend-avatar';
import { DANGER_SOLID_CLASS } from './friend-styles';

interface RemoveFriendDialogProps {
  friend: Friend;
  open: boolean;
  isLoading: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

/** Confirmation before removing a friend; both buttons share the same size. */
export function RemoveFriendDialog({
  friend,
  open,
  isLoading,
  onOpenChange,
  onConfirm,
}: RemoveFriendDialogProps) {
  return (
    <Dialog
      open={open}
      // Closing is blocked while the request runs so the result is never lost.
      onOpenChange={(next) => {
        if (!isLoading) onOpenChange(next);
      }}
    >
      <DialogContent className="max-w-sm">
        <div className="flex flex-col items-center gap-4 px-6 pt-7 pb-6 text-center">
          <span
            aria-hidden="true"
            className="grid size-14 place-items-center rounded-full bg-danger-10 text-danger-40 ring-8 ring-danger-10/60 motion-safe:animate-in motion-safe:duration-300 motion-safe:zoom-in-50 dark:bg-danger-60 dark:text-danger-20 dark:ring-danger-60/50"
          >
            <UserMinus className="size-7" />
          </span>

          <div className="flex flex-col items-center gap-1.5">
            <DialogTitle className="text-heading-5 text-primary-80">
              حذف دوست
            </DialogTitle>
            <DialogDescription className="text-paragraph-sm text-neutral-70">
              این دوست از فهرست شما حذف می‌شود. برای دوست شدن دوباره باید
              درخواست جدیدی بفرستید.
            </DialogDescription>
          </div>

          <div className="flex max-w-full items-center gap-3 rounded-2xl border border-danger-20/70 bg-danger-10/50 py-2 ps-2 pe-4 dark:border-danger-60 dark:bg-danger-60/20">
            <FriendAvatar user={friend.user} size="lg" />
            <span className="truncate text-button-md text-primary-80">
              <bdi>{friend.user.name}</bdi>
            </span>
          </div>
        </div>

        <footer className="grid grid-cols-2 gap-3 border-t border-neutral-20 p-4">
          <Button
            type="button"
            variant="outline"
            size="lg"
            radius="md"
            disabled={isLoading}
            onClick={() => onOpenChange(false)}
            className="w-full justify-center"
          >
            انصراف
          </Button>
          <LoadingButton
            type="button"
            size="lg"
            radius="md"
            isLoading={isLoading}
            loadingText="در حال حذف…"
            onClick={onConfirm}
            className={`w-full justify-center ${DANGER_SOLID_CLASS}`}
          >
            حذف دوست
          </LoadingButton>
        </footer>
      </DialogContent>
    </Dialog>
  );
}

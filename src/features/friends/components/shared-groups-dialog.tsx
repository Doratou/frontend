import { useState } from 'react';
import { Users } from 'lucide-react';
import { DialogTitleBar } from '@/components/custom/dialog-title-bar';
import { EmptyState } from '@/components/custom/empty-state';
import { ErrorState } from '@/components/custom/error-state';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useAttachmentUrl } from '@/hooks/use-attachment-url';
import { useMutualGroups } from '@/features/friends/api/get-mutual-groups';
import type { Friend, MutualGroup } from '@/features/friends/types';
import { formatNumber } from '@/utils/format';
import { FriendListSkeleton } from './friend-list-skeleton';
import { SCROLL_AREA_CLASS } from './friend-styles';

/**
 * Group picture. The resolved attachment URL is preferred, the URL from the API
 * is a fallback, and an icon is shown instead of a broken image.
 */
function GroupCover({ group }: { group: MutualGroup }) {
  const { data: accessUrl } = useAttachmentUrl(group.coverAttachmentId);
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const src = [accessUrl, group.coverUrl].find(
    (url): url is string => Boolean(url) && !failedUrls.includes(url as string),
  );

  if (!src) return <Users className="size-5" />;
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      onError={() => setFailedUrls((previous) => [...previous, src])}
      className="size-full object-cover"
    />
  );
}

interface SharedGroupsDialogProps {
  friend: Friend;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Groups that both the current user and the selected friend belong to. */
export function SharedGroupsDialog({
  friend,
  open,
  onOpenChange,
}: SharedGroupsDialogProps) {
  const { data, isPending, isError, error, refetch, isRefetching } =
    useMutualGroups(friend.friendshipId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitleBar
          icon={<Users className="size-6" />}
          title="اکیپ‌های مشترک"
          description={`اکیپ‌هایی که شما و ${friend.user.name} هر دو عضو آن‌ها هستید`}
          onClose={() => onOpenChange(false)}
        />
        <div
          className={`flex flex-col gap-3 overflow-y-auto p-4 ${SCROLL_AREA_CLASS}`}
        >
          {isPending ? (
            <FriendListSkeleton rows={3} />
          ) : isError ? (
            <ErrorState
              error={error}
              onRetry={() => void refetch()}
              isRetrying={isRefetching}
            />
          ) : data.length === 0 ? (
            <EmptyState title="اکیپ مشترکی ندارید" />
          ) : (
            <>
              <p className="text-caption text-neutral-70">
                {formatNumber(data.length)} اکیپ مشترک
              </p>
              <ul className="flex flex-col gap-2 rounded-2xl bg-primary-10 p-3 dark:bg-primary-80/40">
                {data.map((group, index) => (
                  <li
                    key={group.id}
                    style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                    className="flex items-center gap-3 rounded-xl border border-primary-20 bg-card p-2.5 transition-shadow hover:shadow-sm motion-safe:animate-in motion-safe:duration-300 motion-safe:fill-mode-backwards motion-safe:fade-in motion-safe:slide-in-from-bottom-1"
                  >
                    <span
                      aria-hidden="true"
                      className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-primary-20 text-primary-60"
                    >
                      <GroupCover group={group} />
                    </span>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-button-sm text-primary-80">
                        <bdi>{group.title}</bdi>
                      </span>
                      <span className="text-caption text-neutral-60">
                        {formatNumber(group.memberCount)} عضو
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

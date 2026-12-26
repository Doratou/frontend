import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { UserAvatar } from '@/components/custom/user-avatar';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { formatNumber } from '@/utils/format';
import { ErrorState } from '@/components/custom/error-state';
import { Button } from '@/components/ui/button';
import { useAdminGroupMemberRemoval } from '../../hooks/use-admin-group-settings';

export function AdminGroupMembersSection({
  groupId,
  canRemove,
}: {
  groupId: string;
  canRemove: boolean;
}) {
  const [target, setTarget] = useState<{ id: string; name: string } | null>(
    null,
  );
  const { members, isLoading, isError, error, refetch } =
    useGroupMembersCache(groupId);
  const remove = useAdminGroupMemberRemoval(groupId);
  return (
    <>
      <section
        aria-labelledby="admin-group-members-heading"
        className="rounded-md border border-primary-20 bg-card p-4 sm:p-5"
      >
        <div className="flex items-center gap-2.5 border-b border-primary-20 pb-3">
          <h2
            id="admin-group-members-heading"
            className="text-paragraph-md font-bold text-primary-80"
          >
            اعضای اکیپ
          </h2>
          {!isLoading && !isError && (
            <span className="rounded-md bg-primary-10 px-2 py-0.5 text-caption font-semibold text-primary-70 tabular-nums">
              {formatNumber(members.length)} نفر
            </span>
          )}
        </div>
        {isLoading ? (
          <p role="status" className="pt-4 text-caption text-neutral-70">
            در حال دریافت اعضا…
          </p>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : members.length === 0 ? (
          <p className="pt-4 text-caption text-neutral-70">
            عضو فعالی در این اکیپ ثبت نشده است.
          </p>
        ) : (
          <ul className="grid gap-x-6 md:grid-cols-2">
            {members.map((member) => (
              <li
                key={member.memberId}
                className="flex min-h-15 min-w-0 items-center gap-2.5 border-b border-primary-10 py-2"
              >
                <UserAvatar
                  name={member.name}
                  avatarUrl={member.avatarUrl}
                  fallbackAvatarUrl={member.fallbackAvatarUrl}
                  size="sm"
                  className="rounded-md"
                />
                <span className="min-w-0 grow text-paragraph-sm font-medium break-words text-primary-80">
                  <bdi>{member.name}</bdi>
                  {member.role === 'OWNER' && (
                    <span className="ms-1.5 inline-block rounded-md bg-secondary-10 px-1.5 text-caption font-semibold text-secondary-80">
                      مالک
                    </span>
                  )}
                </span>
                {canRemove && member.role !== 'OWNER' && (
                  <Button
                    variant="ghost"
                    size="icon-md"
                    radius="md"
                    className="min-h-11 text-danger-50 hover:bg-danger-10"
                    aria-label={`حذف ${member.name}`}
                    onClick={() =>
                      setTarget({ id: member.memberId, name: member.name })
                    }
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
        {remove.isError && <ErrorState error={remove.error} />}
      </section>
      <ConfirmDialog
        open={canRemove && target !== null}
        onOpenChange={(open) => {
          if (!open && !remove.isPending) setTarget(null);
        }}
        title="حذف عضو اکیپ"
        description={
          target ? `«${target.name}» از اعضای فعال اکیپ حذف می‌شود.` : ''
        }
        tone="danger"
        confirmLabel="حذف عضو"
        isLoading={remove.isPending}
        onConfirm={() => {
          if (canRemove && target && !remove.isPending)
            remove.mutate(target.id, { onSuccess: () => setTarget(null) });
        }}
      />
    </>
  );
}

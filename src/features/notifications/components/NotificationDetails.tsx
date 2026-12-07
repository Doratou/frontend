import { useState, type ReactNode } from 'react';
import { ArrowRight, Calendar, Trash2, Users, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import emptyInboxUrl from '@/assets/notifications/empty-inbox.png';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { UserAvatar } from '@/components/custom/user-avatar';
import { Button } from '@/components/ui/button';
import { useAttachmentUrl } from '@/hooks/use-attachment-url';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import { cn } from '@/lib/utils';
import { formatNotificationFullDate } from '../format';
import { NOTIFICATION_CATEGORY_META } from '../notifications.config';
import type { NotificationInviter, NotificationItem } from '../types';

export interface NotificationDetailsProps {
  notification: NotificationItem | null;
  isDeleting?: boolean;
  onBack?: () => void;
  onDelete: (id: string) => void;
}

function NotificationsIdleIllustration() {
  return (
    <div
      aria-hidden="true"
      className="relative flex w-60 items-center justify-center sm:w-68"
    >
      <div className="pointer-events-none absolute inset-x-4 bottom-2 h-24 rounded-full bg-primary-10/80 blur-2xl" />
      <img
        src={emptyInboxUrl}
        alt=""
        loading="lazy"
        decoding="async"
        className="relative z-10 h-auto w-full object-contain select-none"
      />
    </div>
  );
}

function InviterAvatar({ inviter }: { inviter: NotificationInviter }) {
  const attachmentId = inviter.avatarAttachmentId ?? null;
  const { data: resolvedUrl } = useAttachmentUrl(attachmentId);
  const fallbackUrl = attachmentId
    ? getAttachmentDownloadUrl(attachmentId)
    : null;

  return (
    <UserAvatar
      name={inviter.name}
      avatarUrl={resolvedUrl}
      fallbackAvatarUrl={fallbackUrl}
      size="sm"
    />
  );
}

function MetaCard({
  label,
  icon,
  value,
  tabular = false,
}: {
  label: string;
  icon: ReactNode;
  value: string;
  tabular?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-[14px] border border-primary-20 bg-primary-10 p-3">
      <span className="text-caption text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        {icon}
        <span
          dir="auto"
          className={cn(
            'truncate text-heading-mobile-6 text-primary-80',
            tabular && 'tabular-nums',
          )}
        >
          {value}
        </span>
      </div>
    </div>
  );
}

export function NotificationDetails({
  notification,
  isDeleting = false,
  onBack,
  onDelete,
}: NotificationDetailsProps) {
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const reducedMotion = useReducedMotion();

  if (!notification) {
    return (
      <section
        aria-label="جزئیات اعلان"
        className="flex h-full min-h-0 flex-col items-center justify-center rounded-2xl border border-primary-30 bg-card p-6 text-center"
      >
        <div className="flex max-w-xs flex-col items-center gap-3">
          <NotificationsIdleIllustration />
          <div className="flex flex-col items-center gap-1.5">
            <h2 className="text-heading-4 font-bold text-primary-80">
              اعلان‌های شما
            </h2>
            <p className="mt-1 text-caption text-neutral-50">
              برای مشاهده جزئیات، یکی از اعلان‌های فهرست را انتخاب کنید.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const meta = NOTIFICATION_CATEGORY_META[notification.category];
  const CategoryIcon = meta.icon;
  const isFriendRequest = notification.category === 'friend_request';
  const inviterLabel =
    notification.event === 'friend_request.responded'
      ? 'پاسخ‌دهنده'
      : isFriendRequest
        ? 'ارسال‌کننده'
        : 'دعوت‌کننده';
  const hasGroupName = notification.groupName.trim().length > 0;

  return (
    <>
      <motion.section
        key={notification.id}
        aria-label="جزئیات اعلان"
        initial={reducedMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-primary-30 bg-card"
      >
        {/* Details Header */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-primary-20 bg-primary-10 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {onBack ? (
              <Button
                type="button"
                variant="outline"
                size="icon-md"
                radius="lg"
                onClick={onBack}
                aria-label="بازگشت به فهرست اعلانات"
                className="size-9.5 shrink-0 touch-manipulation rounded-xl border-primary-20 bg-card text-primary-80 hover:bg-primary-10 lg:hidden"
              >
                <ArrowRight
                  aria-hidden="true"
                  className="size-4.5!"
                  strokeWidth={2}
                />
              </Button>
            ) : null}

            <span
              aria-hidden="true"
              className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-[14px] md:size-11',
                meta.tileClass,
                meta.iconClass,
              )}
            >
              <CategoryIcon className="size-5 md:size-5.5" strokeWidth={2} />
            </span>

            <div className="flex min-w-0 flex-col gap-0.5 text-start">
              <p className="truncate text-heading-mobile-5 text-primary-80 md:text-heading-mobile-4">
                {meta.label}
              </p>
              <p className="text-caption text-muted-foreground">جزئیات اعلان</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="md"
              radius="lg"
              disabled={isDeleting}
              onClick={() => setConfirmDeleteOpen(true)}
              aria-label="حذف اعلان"
              endIcon={
                <Trash2
                  aria-hidden="true"
                  className="size-4!"
                  strokeWidth={2}
                />
              }
              className="h-9 shrink-0 touch-manipulation gap-1.5 rounded-[10px] border-danger-50 bg-danger-10 px-3 text-button-sm text-danger-50 hover:bg-danger-20/40 max-lg:w-9 max-lg:gap-0 max-lg:px-0"
            >
              <span className="max-lg:sr-only">حذف اعلان</span>
            </Button>

            {onBack ? (
              <Button
                type="button"
                variant="outline"
                size="icon-md"
                radius="lg"
                onClick={onBack}
                aria-label="بستن جزئیات اعلان"
                className="hidden size-9 shrink-0 touch-manipulation rounded-[10px] border-primary-20 bg-card text-primary-70 hover:bg-primary-10 lg:inline-flex"
              >
                <X aria-hidden="true" className="size-4!" strokeWidth={2} />
              </Button>
            ) : null}
          </div>
        </header>

        {/* Details Body */}
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4 text-start md:p-5">
          <h2 className="text-heading-mobile-4 text-primary-80 md:text-heading-5">
            {notification.title}
          </h2>

          {/* Meta Cards */}
          <div
            className={cn(
              'grid grid-cols-1 gap-2.5 lg:grid-cols-2',
              notification.inviter && hasGroupName && 'xl:grid-cols-3',
            )}
          >
            {notification.inviter ? (
              <MetaCard
                label={inviterLabel}
                value={notification.inviter.name}
                icon={<InviterAvatar inviter={notification.inviter} />}
              />
            ) : null}

            {hasGroupName ? (
              <MetaCard
                label="اکیپ ارسال‌کننده"
                value={notification.groupName}
                icon={
                  <span
                    aria-hidden="true"
                    className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent-10 text-accent-60"
                  >
                    <Users className="size-3.5" strokeWidth={2} />
                  </span>
                }
              />
            ) : null}

            <MetaCard
              label="تاریخ و ساعت ارسال"
              value={formatNotificationFullDate(notification.createdAt)}
              tabular
              icon={
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70"
                >
                  <Calendar className="size-3.5" strokeWidth={2} />
                </span>
              }
            />
          </div>

          <p className="text-paragraph-sm leading-7 whitespace-pre-line text-neutral-70">
            {notification.description}
          </p>
        </div>
      </motion.section>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title="حذف اعلان"
        description={
          <>
            آیا از حذف اعلان «<bdi>{notification.title}</bdi>» مطمئن هستید؟
          </>
        }
        confirmLabel="حذف اعلان"
        tone="danger"
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          onDelete(notification.id);
        }}
      />
    </>
  );
}

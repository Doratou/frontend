import {
  useContext,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { onlineManager } from '@tanstack/react-query';
import { CheckSquare } from 'lucide-react';
import { ErrorState } from '@/components/custom/error-state';
import { GroupPageHeader } from '@/components/custom/group-page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { useChecklist } from '@/features/checklist/api/get-checklist';
import { CHECKLIST_SECTIONS } from '@/features/checklist/config';
import { useDeleteChecklistItem } from '@/features/checklist/hooks/use-delete-checklist-item';
import {
  checklistTabId,
  getTabCounts,
  groupChecklistItems,
} from '@/features/checklist/utils';
import { useGroupId } from '@/hooks/use-group-id';
import {
  GroupAdminModeration,
  useGroupAdminMode,
} from '@/hooks/use-group-admin-mode';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { useMediaQuery } from '@/hooks/use-media-query';
import { readOfflineChecklist } from '@/lib/offline-checklists';
import {
  getAuthenticatedOwnerId,
  subscribeOfflineSession,
} from '@/lib/offline-session';
import { useAuthStore } from '@/stores/auth-store';
import { ChecklistAddForm } from './checklist-add-form';
import { ChecklistMemberShares } from './checklist-member-shares';
import { ChecklistOfflineView } from './checklist-offline-view';
import { ChecklistSection } from './checklist-section';
import { ChecklistStatusCard } from './checklist-status-card';
import { ChecklistTabs } from './checklist-tabs';
import type {
  ChecklistItem,
  ChecklistSectionKey,
  ChecklistTab,
} from '@/features/checklist/types';

const ALL_TAB_SECTIONS: ChecklistSectionKey[] = [
  'unclaimed',
  'claimed',
  'personal',
];

const MOBILE_GROUP_ALL_SECTIONS: ChecklistSectionKey[] = [
  'unclaimed',
  'claimed',
];

const subscribeToOnline = (onChange: () => void) =>
  onlineManager.subscribe(onChange);
const isOnline = () => onlineManager.isOnline();

function ChecklistSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <p role="status" className="sr-only">
        در حال بارگذاری…
      </p>
      <div className="grid gap-3 lg:grid-cols-2">
        <Skeleton className="h-60 rounded-2xl" />
        <Skeleton className="h-60 rounded-2xl" />
      </div>
      <Skeleton className="h-10 rounded-xl" />
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}

export function ChecklistView() {
  'use memo';

  const groupId = useGroupId();
  const online = useSyncExternalStore(subscribeToOnline, isOnline, () => true);
  const admin = useGroupAdminMode();
  const canModerate = useContext(GroupAdminModeration);
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const deletingRef = useRef(false);
  const creatorSwitchId = useId();
  const creatorSwitchLabelId = `${creatorSwitchId}-label`;
  const viewerUserId = useAuthStore((state) => state.user?.id ?? '');
  const offlineOwnerId = useSyncExternalStore(
    subscribeOfflineSession,
    getAuthenticatedOwnerId,
    () => undefined,
  );
  const { byUserId } = useGroupMembersCache(groupId);
  const isGroupOwner = byUserId.get(viewerUserId)?.role === 'OWNER';
  const { data, isPending, isError, error, refetch, isRefetching } =
    useChecklist(groupId, viewerUserId, admin);
  const remove = useDeleteChecklistItem(groupId, viewerUserId);
  const isDesktop = useMediaQuery('(min-width: 40rem)');
  const [tab, setTab] = useState<ChecklistTab>('all');
  const [showCreator, setShowCreator] = useState(false);
  const [deletedItemIds, setDeletedItemIds] = useState(() => new Set<string>());
  const [removedTitle, setRemovedTitle] = useState('');

  const canDeleteItem = (item: ChecklistItem) =>
    item.canDelete &&
    (admin
      ? canModerate
      : isGroupOwner || item.creator?.userId === viewerUserId);

  const clearDeletedItem = (itemId: string) => {
    setDeletedItemIds((current) => {
      const next = new Set(current);
      next.delete(itemId);
      return next;
    });
  };

  const handleDelete = (itemId: string) => {
    if (isError || deletingRef.current) return;
    const item = data?.items.find(
      (entry) => entry.id === itemId && canDeleteItem(entry),
    );
    if (!item) return;
    const { id, title } = item;
    const trigger = document.activeElement;
    deletingRef.current = true;
    setDeletedItemIds((current) => new Set(current).add(id));
    remove.mutate(id, {
      onSuccess: () => {
        setRemovedTitle(title);
        if (
          document.activeElement === trigger ||
          document.activeElement === document.body
        ) {
          panelRef.current?.focus({ preventScroll: true });
        }
      },
      onError: () => clearDeletedItem(id),
      onSettled: () => {
        deletingRef.current = false;
      },
    });
  };

  const renderBody = () => {
    if (!online) {
      return (
        <ChecklistOfflineView
          checklist={
            !admin && offlineOwnerId === viewerUserId
              ? readOfflineChecklist(groupId)
              : undefined
          }
        />
      );
    }
    if (isPending) return <ChecklistSkeleton />;
    if (isError) {
      return (
        <ErrorState
          error={error}
          onRetry={() => void refetch()}
          isRetrying={isRefetching}
        />
      );
    }

    const checklist = data;
    const groups = groupChecklistItems(
      checklist.items,
      checklist.viewerMemberId,
    );
    const sectionKeys: ChecklistSectionKey[] =
      tab === 'all'
        ? isDesktop
          ? ALL_TAB_SECTIONS
          : MOBILE_GROUP_ALL_SECTIONS
        : [tab];

    return (
      <>
        {checklist.isFrozen && (
          <p
            role="status"
            className="rounded-xl border border-accent-30 bg-accent-10 px-3 py-2 text-caption text-accent-80"
          >
            {admin && canModerate
              ? 'چک‌لیست برای اعضا فقط‌خواندنی است. ادمین می‌تواند مواردی را که اجازهٔ حذف دارند حذف کند.'
              : 'چک‌لیست این اکیپ فقط‌خواندنی است و تغییر نمی‌کند.'}
          </p>
        )}

        <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-2">
          <ChecklistStatusCard
            summary={checklist.summary}
            hidePersonal={admin}
          />
          <ChecklistMemberShares
            members={checklist.memberClaims}
            items={checklist.items}
            viewerMemberId={checklist.viewerMemberId}
            claimedTotal={checklist.summary.claimedItemCount}
          />
        </div>

        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <div className="min-w-0 flex-1">
            <ChecklistTabs
              value={tab}
              counts={getTabCounts(checklist.summary)}
              groupItemCount={checklist.summary.groupItemCount}
              onChange={setTab}
              panelId={panelId}
              hidePersonalScope={admin}
            />
          </div>
          <label
            htmlFor={creatorSwitchId}
            className="flex shrink-0 cursor-pointer items-center justify-between gap-4 rounded-xl border border-primary-20 px-3 py-2 text-caption text-primary-80"
          >
            <span id={creatorSwitchLabelId}>نمایش سازنده هر آیتم</span>
            <Switch
              id={creatorSwitchId}
              aria-labelledby={creatorSwitchLabelId}
              checked={showCreator}
              onCheckedChange={setShowCreator}
              className="rotate-180"
            />
          </label>
        </div>

        <div
          ref={panelRef}
          id={panelId}
          role="tabpanel"
          tabIndex={-1}
          aria-labelledby={checklistTabId(tab)}
          className="flex flex-col gap-4"
        >
          {sectionKeys.map((key) => {
            const meta = CHECKLIST_SECTIONS[key];
            return (
              <ChecklistSection
                key={`${tab}-${key}`}
                sectionKey={key}
                title={meta.title}
                dotClass={meta.dotClass}
                description={meta.description}
                emptyText={meta.emptyText}
                items={groups[key]}
                viewerMemberId={checklist.viewerMemberId}
                showCreator={showCreator}
                groupItemCount={checklist.summary.groupItemCount}
                defaultOpen={tab !== 'all' || key === 'unclaimed'}
                canDeleteItem={canDeleteItem}
                onDeleteItem={handleDelete}
                isDeleting={remove.isPending}
                deletedItemIds={deletedItemIds}
                onDustComplete={clearDeletedItem}
                form={
                  !admin &&
                  !checklist.isFrozen &&
                  meta.addType &&
                  meta.addLabel ? (
                    <ChecklistAddForm
                      type={meta.addType}
                      label={meta.addLabel}
                    />
                  ) : null
                }
              />
            );
          })}
        </div>
      </>
    );
  };

  return (
    // p-4 is the mobile page margin; from md up the layout provides its own spacing.
    <div className="flex flex-col gap-3 p-4 md:p-0">
      <GroupPageHeader
        title="چک‌لیست"
        logo={<CheckSquare className="size-5" />}
      />

      <div className="flex flex-col gap-4 md:rounded-3xl md:border md:border-secondary-60 md:p-6">
        {renderBody()}
      </div>
      <p role="status" className="sr-only">
        {removedTitle && `«${removedTitle}» از چک‌لیست حذف شد.`}
      </p>
    </div>
  );
}

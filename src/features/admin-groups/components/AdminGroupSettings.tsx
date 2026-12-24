import { Settings } from 'lucide-react';
import { GroupPageHeader } from '@/components/custom/group-page-header';
import type { AdminGroupRecord } from '../types';
import { AdminGroupInfoForm } from './settings/AdminGroupInfoForm';
import { AdminGroupMembersSection } from './settings/AdminGroupMembersSection';
import { AdminGroupStatusSection } from './settings/AdminGroupStatusSection';

export function AdminGroupSettings({
  group,
  canMutate,
}: {
  group: AdminGroupRecord;
  canMutate: boolean;
}) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4 md:px-4 md:pt-0 md:pb-6 xl:gap-5">
      <GroupPageHeader
        title="تنظیمات اکیپ"
        logo={<Settings className="size-5" />}
        className="rounded-md border-primary-20 md:border-primary-20 md:bg-card md:backdrop-blur-none"
      />
      {!canMutate && (
        <p
          role="status"
          className="rounded-md border border-accent-30 bg-accent-10 px-4 py-3 text-paragraph-sm text-accent-80"
        >
          {group.status === 'ARCHIVED'
            ? 'این اکیپ آرشیو شده و فقط‌خواندنی است.'
            : group.status === 'SETTLING'
              ? 'این اکیپ در حال تسویه است؛ ویرایش محتوا و حذف عضو غیرفعال است.'
              : 'اشتراک پریمیوم این اکیپ منقضی شده؛ تغییرات محتوا غیرفعال است.'}
        </p>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:gap-5">
        {group.canEdit && canMutate && <AdminGroupInfoForm group={group} />}
        <AdminGroupStatusSection group={group} />
      </div>
      <AdminGroupMembersSection
        groupId={group.id}
        canRemove={group.canRemoveMembers && canMutate}
      />
    </div>
  );
}

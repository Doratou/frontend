import { useNavigate, useParams } from 'react-router';
import { AdminModeBanner } from '@/features/admin-groups/components/AdminModeBanner';
import { ADMIN_GROUPS_MOCK } from '@/features/admin-groups/mock-data';

export function Component() {
  const { groupId } = useParams();
  const navigate = useNavigate();

  const group = ADMIN_GROUPS_MOCK.find((item) => item.id === groupId);
  const groupTitle = group?.title ?? 'اکیپ انتخاب‌شده';

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col overflow-hidden rounded-3xl border border-primary-20/75 bg-white shadow-[0_2px_10px_-3px_rgba(35,31,94,0.06)]">
      <AdminModeBanner
        groupTitle={groupTitle}
        onExit={() => void navigate('/admin/groups')}
      />

      <div className="flex min-h-64 flex-col items-center justify-center gap-2 p-8 text-center">
        <p className="text-sm font-bold text-primary-80">
          داشبورد اکیپ در حالت ادمین هنوز آماده نیست
        </p>
        <p className="text-xs font-medium text-neutral-50">
          پس از تکمیل صفحهٔ داشبورد اکیپ، محتوای آن زیر همین نوار نمایش داده
          خواهد شد.
        </p>
      </div>
    </div>
  );
}

export default Component;

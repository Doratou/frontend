import { Link } from 'react-router';
import { UsersRound } from 'lucide-react';
import { toPersianDigits } from '@/utils/format';
import type { LatestGroupItem } from '../types';
import { AdminSectionCard } from '@/components/custom/admin-section-card';

export interface LatestGroupsCardProps {
  groups: readonly LatestGroupItem[];
  className?: string;
}

export function LatestGroupsCard({ groups, className }: LatestGroupsCardProps) {
  return (
    <AdminSectionCard
      title="آخرین اکیپ‌ها"
      subtitle="تازه ساخته‌شده"
      icon={UsersRound}
      className={className}
    >
      <div className="flex flex-col gap-2.5">
        {groups.length === 0 ? (
          <div className="flex min-h-[120px] items-center justify-center rounded-xl border border-dashed border-primary-20 bg-primary-10/30 p-4 text-sm font-medium text-neutral-50">
            هنوز اکیپی ثبت نشده است.
          </div>
        ) : (
          groups.map((group) => (
            <Link
              key={group.id}
              to="/admin/groups"
              className="flex items-center justify-between gap-3 rounded-xl border border-primary-20/50 bg-primary-10/55 px-4 py-3.5 transition-[border-color,background-color] duration-200 hover:border-primary-30 hover:bg-primary-10/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60"
            >
              <span className="truncate text-sm font-bold text-primary-80">
                {group.name}
              </span>
              <span className="shrink-0 text-xs font-medium text-neutral-50 tabular-nums">
                {group.ownerName} · {toPersianDigits(group.memberCount)} عضو
              </span>
            </Link>
          ))
        )}
      </div>
    </AdminSectionCard>
  );
}

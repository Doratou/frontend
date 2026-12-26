import { Link } from 'react-router';
import {
  ChartLine,
  Coins,
  LayoutGrid,
  Users,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import { AdminSectionCard } from '@/components/custom/admin-section-card';

interface QuickAccessItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
}

const QUICK_ACCESS_ITEMS: readonly QuickAccessItem[] = [
  { id: 'users', label: 'کاربران', href: '/admin/users', icon: Users },
  { id: 'groups', label: 'اکیپ‌ها', href: '/admin/groups', icon: UsersRound },
  { id: 'stats', label: 'آمار سامانه', href: '/admin/stats', icon: ChartLine },
  { id: 'tokens', label: 'توکن و قیمت‌ها', href: '/admin/tokens', icon: Coins },
];

export interface QuickAccessCardProps {
  className?: string;
}

export function QuickAccessCard({ className }: QuickAccessCardProps) {
  return (
    <AdminSectionCard
      title="دسترسی سریع"
      subtitle="بخش‌های پرکاربرد پنل"
      icon={LayoutGrid}
      className={className}
    >
      <div className="grid grid-cols-2 gap-3">
        {QUICK_ACCESS_ITEMS.map(({ id, label, href, icon: Icon }) => (
          <Link
            key={id}
            to={href}
            className="group flex min-h-[76px] items-center justify-center gap-2 rounded-2xl border border-primary-20/70 bg-primary-10/50 px-3 py-4 text-sm font-bold text-primary-80 transition-[border-color,background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary-30 hover:bg-primary-10 hover:shadow-[0_6px_16px_-8px_rgba(86,80,176,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60 motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:min-h-[84px]"
          >
            <Icon
              className="size-4.5 shrink-0 text-primary-70 transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span className="truncate">{label}</span>
          </Link>
        ))}
      </div>
    </AdminSectionCard>
  );
}

import { Skeleton } from '@/components/ui/skeleton';

const SKELETON_SECTIONS = [0, 1, 2];

export function AdminStatsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="در حال بارگذاری آمار سامانه"
      className="flex flex-col gap-3.5"
    >
      {SKELETON_SECTIONS.map((index) => (
        <div
          key={index}
          className="rounded-3xl border border-primary-20/75 bg-white p-4 shadow-[0_2px_10px_-3px_rgba(35,31,94,0.06)] md:p-5"
        >
          <Skeleton className="mb-3.5 h-3.5 w-full rounded-full bg-primary-20/65" />
          <div className="flex flex-col gap-2.5">
            <Skeleton className="h-20 w-full rounded-2xl bg-primary-10/85" />
            <Skeleton className="h-20 w-full rounded-2xl bg-primary-10/85" />
          </div>
        </div>
      ))}
    </div>
  );
}

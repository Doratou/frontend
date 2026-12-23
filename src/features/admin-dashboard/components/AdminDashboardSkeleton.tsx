function SkeletonBlock({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-primary-20/45 ${className}`}
    />
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="در حال بارگذاری داشبورد مدیریت"
      className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-3 pb-4 xl:grid-cols-12"
    >
      {/* KPI row white container skeleton */}
      <div className="rounded-2xl border border-primary-20/75 bg-white p-3.5 shadow-[0_2px_10px_-3px_rgba(35,31,94,0.06)] md:rounded-3xl md:p-4 xl:col-span-12">
        <div className="grid grid-cols-2 gap-2.5 md:gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonBlock
              key={i}
              className="h-[108px] rounded-2xl md:h-[116px]"
            />
          ))}
        </div>
      </div>

      {/* Tickets card skeleton */}
      <div className="rounded-2xl border border-primary-20/75 bg-white p-4 shadow-[0_2px_10px_-3px_rgba(35,31,94,0.06)] md:rounded-3xl xl:col-span-7">
        <SkeletonBlock className="mb-3 h-10 w-48" />
        <div className="flex flex-col gap-2.5">
          <SkeletonBlock className="h-[68px] rounded-2xl" />
          <SkeletonBlock className="h-[68px] rounded-2xl" />
          <SkeletonBlock className="h-[68px] rounded-2xl" />
          <SkeletonBlock className="mt-1 h-11 w-full rounded-xl" />
        </div>
      </div>

      {/* Chart card skeleton */}
      <div className="rounded-2xl border border-primary-20/75 bg-white p-4 shadow-[0_2px_10px_-3px_rgba(35,31,94,0.06)] md:rounded-3xl xl:col-span-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <SkeletonBlock className="h-10 w-36" />
          <SkeletonBlock className="h-9 w-40" />
        </div>
        <SkeletonBlock className="h-60 w-full md:h-68" />
      </div>

      {/* Latest groups card skeleton */}
      <div className="rounded-2xl border border-primary-20/75 bg-white p-4 shadow-[0_2px_10px_-3px_rgba(35,31,94,0.06)] md:rounded-3xl xl:col-span-7">
        <SkeletonBlock className="mb-3 h-10 w-40" />
        <div className="flex flex-col gap-2.5">
          <SkeletonBlock className="h-12" />
          <SkeletonBlock className="h-12" />
          <SkeletonBlock className="h-12" />
        </div>
      </div>

      {/* Quick access card skeleton */}
      <div className="rounded-2xl border border-primary-20/75 bg-white p-4 shadow-[0_2px_10px_-3px_rgba(35,31,94,0.06)] md:rounded-3xl xl:col-span-5">
        <SkeletonBlock className="mb-3 h-10 w-40" />
        <div className="grid grid-cols-2 gap-3">
          <SkeletonBlock className="h-[76px] rounded-2xl md:h-[84px]" />
          <SkeletonBlock className="h-[76px] rounded-2xl md:h-[84px]" />
          <SkeletonBlock className="h-[76px] rounded-2xl md:h-[84px]" />
          <SkeletonBlock className="h-[76px] rounded-2xl md:h-[84px]" />
        </div>
      </div>
    </div>
  );
}

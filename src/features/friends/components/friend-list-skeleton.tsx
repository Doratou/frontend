import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface FriendListSkeletonProps {
  rows?: number;
  className?: string;
}

export function FriendListSkeleton({
  rows = 4,
  className,
}: FriendListSkeletonProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <p role="status" className="sr-only">
        در حال بارگذاری…
      </p>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-12 rounded-xl" />
      ))}
    </div>
  );
}

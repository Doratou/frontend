import { useGroupCoverPhoto } from '@/hooks/use-group-cover-photo';
import { cn } from '@/lib/utils';
import type { AdminGroupRecord } from '../types';

export function AdminGroupCover({
  group,
  className,
}: {
  group: Pick<AdminGroupRecord, 'title' | 'coverUrl' | 'coverAttachmentId'>;
  className?: string;
}) {
  const { src, onError } = useGroupCoverPhoto(
    group.coverUrl ?? undefined,
    group.coverAttachmentId,
  );

  return (
    <div
      className={cn(
        'grid size-9 shrink-0 place-items-center overflow-hidden rounded-md border border-primary-20 bg-primary-10 font-bold text-primary-80',
        className,
      )}
    >
      {src ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={onError}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{Array.from(group.title.trim())[0]}</span>
      )}
    </div>
  );
}

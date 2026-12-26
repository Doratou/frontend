import { useEffect, type ReactNode } from 'react';
import { usePresence, usePresenceData } from 'motion/react';
import { DustDelete } from '@/components/ui/dust-delete';

interface ChecklistDustRowProps {
  itemId: string;
  className: string;
  children: ReactNode;
  dustEnabled: boolean;
  onDustComplete: (itemId: string) => void;
}

export function ChecklistDustRow({
  itemId,
  className,
  children,
  dustEnabled,
  onDustComplete,
}: ChecklistDustRowProps) {
  const [isPresent, safeToRemove] = usePresence();
  const deletedItemIds: unknown = usePresenceData();
  const dissolving =
    !isPresent && deletedItemIds instanceof Set && deletedItemIds.has(itemId);

  useEffect(() => {
    if (!isPresent && !dissolving) safeToRemove?.();
  }, [dissolving, isPresent, safeToRemove]);

  return (
    <DustDelete
      deleted={dissolving}
      effect={dustEnabled ? 'dust' : 'fade'}
      inert={!isPresent}
      announcement=""
      onDeleted={() => {
        safeToRemove?.();
        onDustComplete(itemId);
      }}
    >
      <div className={className}>{children}</div>
    </DustDelete>
  );
}

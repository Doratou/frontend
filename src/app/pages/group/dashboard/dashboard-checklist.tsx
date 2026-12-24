import { useState } from 'react';
import { Plus, SquareCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import type { useChecklist } from '@/features/checklist/api/get-checklist';
import { ChecklistAddForm } from '@/features/checklist/components/checklist-add-form';
import { ChecklistItemRow } from '@/features/checklist/components/checklist-item-row';
import { checklistItemRowClass } from '@/features/checklist/components/checklist-item-row-styles';
import { ChecklistStatusCard } from '@/features/checklist/components/checklist-status-card';
import { DashboardCard, DashboardMessage } from './dashboard-card';

export function DashboardChecklist({
  checklist,
}: {
  checklist: ReturnType<typeof useChecklist>;
}) {
  const [addOpen, setAddOpen] = useState(false);
  const data = checklist.data;
  const items =
    data?.items.filter((item) => item.type === 'GROUP').slice(0, 2) ?? [];

  return (
    <DashboardCard
      title="چک‌لیست"
      icon={SquareCheck}
      iconClassName="bg-secondary-10 text-secondary-70"
      to="checklist"
      linkLabel="مشاهده همه"
    >
      {data && <ChecklistStatusCard summary={data.summary} compact />}
      {data && items.length ? (
        <ul className="grid gap-2">
          {items.map((item) => (
            <li
              key={item.id}
              className={checklistItemRowClass(item, data.viewerMemberId)}
            >
              <ChecklistItemRow
                item={item}
                viewerMemberId={data.viewerMemberId}
                showCreator
              />
            </li>
          ))}
        </ul>
      ) : (
        !data && (
          <DashboardMessage
            pending={checklist.isPending}
            retry={
              checklist.isError ? () => void checklist.refetch() : undefined
            }
          >
            دریافت چک‌لیست انجام نشد.
          </DashboardMessage>
        )
      )}
      {data && !data.isFrozen && (
        <Button
          variant="outline"
          tone="secondary"
          className="mt-auto w-full"
          endIcon={<Plus className="size-4" />}
          onClick={() => setAddOpen(true)}
        >
          افزودن آیتم جدید
        </Button>
      )}
      <Dialog
        open={addOpen && Boolean(data && !data.isFrozen)}
        onOpenChange={setAddOpen}
      >
        <DialogContent className="gap-3 p-5">
          <DialogTitle className="text-base font-bold text-primary-80">
            افزودن آیتم جدید
          </DialogTitle>
          <DialogDescription className="text-sm text-neutral-70">
            آیتم جدید به چک‌لیست گروهی اضافه می‌شود.
          </DialogDescription>
          <ChecklistAddForm type="GROUP" label="عنوان آیتم" />
          <Button
            variant="outline"
            className="self-end"
            onClick={() => setAddOpen(false)}
          >
            بستن
          </Button>
        </DialogContent>
      </Dialog>
    </DashboardCard>
  );
}

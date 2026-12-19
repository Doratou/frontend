import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { LoadingButton } from '@/components/custom/loading-button';
import { TextField } from '@/components/custom/text-field';
import { useCreateChecklistItem } from '@/features/checklist/hooks/use-create-checklist-item';
import { checklistTitleSchema } from '@/features/checklist/schemas';
import { useGroupId } from '@/hooks/use-group-id';
import type { ChecklistItemType } from '@/features/checklist/types';

const addItemSchema = z.object({
  title: checklistTitleSchema,
});

type AddItemValues = z.infer<typeof addItemSchema>;

interface ChecklistAddFormProps {
  type: ChecklistItemType;
  // A noun phrase: it becomes the floating label of the field.
  label: string;
}

export function ChecklistAddForm({ type, label }: ChecklistAddFormProps) {
  const groupId = useGroupId();
  const create = useCreateChecklistItem(groupId);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddItemValues>({
    resolver: zodResolver(addItemSchema),
    defaultValues: { title: '' },
  });

  const titleValue = useWatch({ control, name: 'title' });

  const onSubmit = handleSubmit(({ title }) => {
    create.mutate({ title, type }, { onSuccess: () => reset() });
  });

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex items-start gap-1.5 md:gap-2"
    >
      <TextField
        label={label}
        error={errors.title?.message}
        disabled={create.isPending}
        autoComplete="off"
        containerClassName="min-w-0 flex-1"
        {...register('title')}
      />
      <LoadingButton
        type="submit"
        tone="secondary"
        radius="md"
        endIcon={<Plus className="size-3.5 md:size-4" />}
        isLoading={create.isPending}
        disabled={titleValue.trim() === ''}
        className="mt-[0.45rem] h-9 shrink-0 gap-1 px-2.5 text-[11px] font-bold md:h-10 md:gap-1.5 md:px-3 md:text-button-sm"
      >
        افزودن
      </LoadingButton>
    </form>
  );
}

import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderPinwheel, Plus, X } from 'lucide-react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { FormField } from '@/components/custom/form-field';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  LOTTERY_MAX_OPTIONS,
  LOTTERY_TITLE_MAX_LENGTH,
} from '@/features/lottery/config';
import { emptyLotteryDraft, type LotteryDraft } from '@/features/lottery/draft';
import { formatNumber } from '@/utils/format';
import { useBottomSheetDrag } from '@/hooks/use-bottom-sheet-drag';
import { useCreateLottery } from '@/features/lottery/hooks/use-create-lottery';
import { CreateCustomOption } from '@/features/lottery/components/create-custom-option';
import { CreateMembersPicker } from '@/features/lottery/components/create-members-picker';
import { CreateModeSwitch } from '@/features/lottery/components/create-mode-switch';
import {
  CreateOptionsList,
  type OptionRow,
} from '@/features/lottery/components/create-options-list';
import {
  createLotterySchema,
  type CreateLotteryFormValues,
} from '@/features/lottery/schemas';
import type {
  Lottery,
  LotteryMember,
  LotteryMode,
} from '@/features/lottery/types';
import { getLastWeight, withEvenWeights } from '@/features/lottery/utils';

type OptionValue = CreateLotteryFormValues['options'][number];

interface LotteryCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  members: LotteryMember[];
  membersStatus: 'pending' | 'error' | 'success';
  onCreated?: (lottery: Lottery) => void;
  // Values the form starts with the first time it is shown (for example a lottery
  // built from a poll). Closing the dialog always clears the form afterwards.
  draft?: LotteryDraft | null;
}

export function LotteryCreateDialog({
  open,
  onOpenChange,
  groupId,
  members,
  membersStatus,
  onCreated,
  draft = null,
}: LotteryCreateDialogProps) {
  const createLottery = useCreateLottery(groupId);
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm<CreateLotteryFormValues>({
    resolver: zodResolver(createLotterySchema),
    defaultValues: draft ?? emptyLotteryDraft(),
  });
  const { fields, replace } = useFieldArray({ control, name: 'options' });
  const options = useWatch({ control, name: 'options' });
  const mode = useWatch({ control, name: 'mode' });

  const selectedMemberIds = useMemo(
    () =>
      new Set(
        options.flatMap((option) => (option.memberId ? [option.memberId] : [])),
      ),
    [options],
  );

  const rows: OptionRow[] = fields.map((field, index) => ({
    key: field.id,
    index,
    label: field.label,
    member: members.find((member) => member.id === field.memberId) ?? null,
  }));

  // Every structural change goes through `replace`, so the weighted mode can
  // re-split the percentages evenly and the total always stays valid.
  const updateOptions = (next: OptionValue[]) =>
    replace(mode === 'weighted' ? withEvenWeights(next) : next);

  const toggleMember = (member: LotteryMember) => {
    updateOptions(
      selectedMemberIds.has(member.id)
        ? options.filter((option) => option.memberId !== member.id)
        : [...options, { memberId: member.id, label: member.name, weight: 0 }],
    );
  };

  // Selects every member that is not an option yet, as far as the option limit
  // allows; when all of them are selected it removes them again. Custom options
  // are never touched.
  const allMembersSelected =
    members.length > 0 &&
    members.every((member) => selectedMemberIds.has(member.id));

  const toggleAllMembers = () => {
    if (allMembersSelected) {
      updateOptions(options.filter((option) => option.memberId === null));
      return;
    }
    const room = Math.max(0, LOTTERY_MAX_OPTIONS - options.length);
    const missing = members
      .filter((member) => !selectedMemberIds.has(member.id))
      .slice(0, room);
    updateOptions([
      ...options,
      ...missing.map((member) => ({
        memberId: member.id,
        label: member.name,
        weight: 0,
      })),
    ]);
  };

  const addCustomOption = (label: string): string | null => {
    if (options.length >= LOTTERY_MAX_OPTIONS) {
      return `حداکثر ${formatNumber(LOTTERY_MAX_OPTIONS)} گزینه مجاز است.`;
    }
    const exists = options.some(
      (option) => option.label.trim().toLowerCase() === label.toLowerCase(),
    );
    if (exists) return 'این گزینه قبلاً اضافه شده است.';
    updateOptions([...options, { memberId: null, label, weight: 0 }]);
    return null;
  };

  const removeOption = (index: number) =>
    updateOptions(options.filter((_, position) => position !== index));

  const changeMode = (next: LotteryMode) => {
    setValue('mode', next, { shouldDirty: true });
    // Start every mode from an even split, so no stale or empty weight survives.
    replace(withEvenWeights(options));
  };

  const handleOpenChange = (next: boolean) => {
    if (!next && createLottery.isPending) return;
    // Options are defined per lottery, so a closed dialog always starts clean
    // (an initial draft is only used the first time).
    if (!next) reset(emptyLotteryDraft());
    onOpenChange(next);
  };

  const onSubmit = (values: CreateLotteryFormValues) => {
    if (createLottery.isPending) return;
    createLottery.mutate(values, {
      onSuccess: (lottery) => {
        reset(emptyLotteryDraft());
        onOpenChange(false);
        onCreated?.(lottery);
      },
    });
  };

  const { popupRef, backdropRef, headerRef, dragHandlers } = useBottomSheetDrag(
    {
      open,
      onClose: () => handleOpenChange(false),
    },
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        ref={popupRef}
        backdropRef={backdropRef}
        className="top-auto right-0 bottom-0 left-0 max-h-[92dvh] w-full max-w-none translate-x-0 translate-y-0 rounded-t-3xl rounded-b-none data-ending-style:translate-y-full data-ending-style:scale-100 data-ending-style:opacity-100 data-starting-style:translate-y-full data-starting-style:scale-100 data-starting-style:opacity-100 md:top-1/2 md:right-auto md:bottom-auto md:left-1/2 md:max-h-[calc(100dvh-2rem)] md:w-[calc(100%-2rem)] md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl md:data-ending-style:-translate-y-1/2 md:data-ending-style:scale-95 md:data-ending-style:opacity-0 md:data-starting-style:-translate-y-1/2 md:data-starting-style:scale-95 md:data-starting-style:opacity-0"
      >
        <div
          ref={headerRef}
          {...dragHandlers}
          className="cursor-grab touch-none select-none active:cursor-grabbing"
        >
          <div
            aria-hidden="true"
            className="mx-auto mt-2.5 mb-0.5 h-1.5 w-10 shrink-0 rounded-full bg-neutral-30 md:hidden"
          />
          <header className="flex items-center justify-between gap-3 border-b border-neutral-10 bg-background px-4 py-2.5 md:px-5 md:py-3.5">
            <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center text-primary-70 md:size-10"
              >
                <LoaderPinwheel className="size-5" />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <DialogTitle className="text-sm font-bold text-primary-80 md:text-heading-5">
                  قرعه‌کشی جدید
                </DialogTitle>
                <DialogDescription className="truncate text-[11px] text-neutral-60 md:text-caption">
                  گزینه‌ها و نوع قرعه‌کشی را تنظیم کنید
                </DialogDescription>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              tone={null}
              size="icon-md"
              radius="md"
              aria-label="بستن"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => handleOpenChange(false)}
              className="relative z-10 size-10 shrink-0 touch-manipulation rounded-lg border-neutral-20 bg-background text-neutral-70 after:absolute after:-inset-2 after:content-[''] hover:bg-neutral-10"
            >
              <X className="size-5" />
            </Button>
          </header>
        </div>

        <form
          noValidate
          onSubmit={(event) => {
            // The last weighted option is calculated, so its value is stored
            // right before the form is validated.
            if (mode === 'weighted' && options.length > 0) {
              setValue(
                `options.${options.length - 1}.weight`,
                getLastWeight(options.map((option) => option.weight)),
              );
            }
            void handleSubmit(onSubmit)(event);
          }}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex flex-col divide-y divide-neutral-10 overflow-y-auto px-4 md:px-5">
            <div className="py-3.5 md:py-4">
              <FormField
                label="عنوان قرعه‌کشی"
                error={errors.title?.message}
                className="[&_label]:text-neutral-90 [&_label]:mb-2 [&_label]:text-[13px] [&_label]:font-bold md:[&_label]:text-heading-mobile-6"
              >
                <Input
                  autoComplete="off"
                  maxLength={LOTTERY_TITLE_MAX_LENGTH}
                  placeholder="مثلاً: قرعه‌کشی شام امشب"
                  className="h-10.5 rounded-lg px-3 text-[13px] md:text-sm"
                  {...register('title')}
                />
              </FormField>
            </div>

            <div className="py-3.5 md:py-4">
              <CreateCustomOption onAdd={addCustomOption} />
            </div>

            <div className="py-3.5 md:py-4">
              <CreateMembersPicker
                members={members}
                status={membersStatus}
                selectedMemberIds={selectedMemberIds}
                isFull={options.length >= LOTTERY_MAX_OPTIONS}
                allSelected={allMembersSelected}
                onToggle={toggleMember}
                onToggleAll={toggleAllMembers}
              />
            </div>

            <div className="py-3.5 md:py-4">
              <CreateModeSwitch value={mode} onChange={changeMode} />
            </div>

            <div className="py-3.5 md:py-4">
              <CreateOptionsList
                mode={mode}
                rows={rows}
                weights={options.map((option) => option.weight)}
                register={register}
                errors={errors}
                onRemove={removeOption}
              />
            </div>
          </div>

          <footer className="flex items-center gap-2.5 border-t border-neutral-20 bg-background px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:gap-3 md:p-4">
            <Button
              type="submit"
              size="lg"
              className="h-10.5 flex-1 text-[13px] font-bold md:text-button-lg"
              disabled={createLottery.isPending}
              endIcon={<Plus className="size-4" />}
            >
              {createLottery.isPending ? 'در حال ساخت…' : 'افزودن قرعه‌کشی'}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-10.5 px-4 text-[13px] font-bold md:px-5 md:text-button-lg"
              onClick={() => handleOpenChange(false)}
            >
              انصراف
            </Button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}

import { useId } from 'react';
import {
  useController,
  useFieldArray,
  useForm,
  useWatch,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Eye,
  EyeOff,
  ListChecks,
  Plus,
  Send,
  type LucideIcon,
} from 'lucide-react';
import { DeleteIconButton } from '@/components/custom/delete-icon-button';
import { FormField } from '@/components/custom/form-field';
import { LoadingButton } from '@/components/custom/loading-button';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  MAX_OPTION_LENGTH,
  MAX_POLL_OPTIONS,
  MAX_QUESTION_LENGTH,
  MIN_POLL_OPTIONS,
} from '@/features/poll/config';
import { useCreatePoll } from '@/features/poll/hooks/use-create-poll';
import { useGroupId } from '@/hooks/use-group-id';
import {
  createPollSchema,
  type CreatePollFormValues,
} from '@/features/poll/schemas';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';

// Option counters only appear once the text gets close to the limit, so rows stay clean.
const OPTION_COUNTER_THRESHOLD = Math.ceil(MAX_OPTION_LENGTH * 0.8);

function CharCounter({ length, max }: { length: number; max: number }) {
  const isFull = length >= max;
  return (
    <span
      className={cn(
        'block text-end text-[11px] text-neutral-60 tabular-nums',
        isFull && 'text-destructive',
      )}
    >
      {formatNumber(length)} / {formatNumber(max)}
      {isFull && (
        <span role="status" className="sr-only">
          به حداکثر تعداد کاراکتر رسیده‌اید
        </span>
      )}
    </span>
  );
}

function SettingSwitchCard({
  icon: Icon,
  title,
  description,
  checked,
  onCheckedChange,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-neutral-20 p-2.5 md:gap-3 md:p-3">
      <span
        aria-hidden="true"
        className="grid size-8.5 shrink-0 place-items-center rounded-lg bg-secondary-10 text-secondary-70 md:size-10"
      >
        <Icon className="size-4.5 md:size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p
          id={id}
          className="text-xs font-bold text-secondary-80 md:text-button-sm"
        >
          {title}
        </p>
        <p
          id={`${id}-description`}
          className="text-[11px] leading-relaxed text-neutral-60 md:text-caption"
        >
          {description}
        </p>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-labelledby={id}
        aria-describedby={`${id}-description`}
      />
    </div>
  );
}

export function CreatePollForm({ onDone }: { onDone: () => void }) {
  const groupId = useGroupId();
  const createPoll = useCreatePoll(groupId);
  const baseId = useId();
  const optionsHeadingId = `${baseId}-options`;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreatePollFormValues>({
    resolver: zodResolver(createPollSchema),
    defaultValues: {
      question: '',
      options: [{ text: '' }, { text: '' }],
      isAnonymous: true,
      allowMultiple: false,
    },
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'options',
  });
  const { field: anonymousField } = useController({
    control,
    name: 'isAnonymous',
  });
  const { field: multipleField } = useController({
    control,
    name: 'allowMultiple',
  });
  const question = useWatch({ control, name: 'question' });
  const optionValues = useWatch({ control, name: 'options' });

  // Eye with a slash means identities are hidden; a plain eye means they are visible.
  const AnonymousIcon = anonymousField.value ? EyeOff : Eye;

  const onSubmit = handleSubmit((values) => {
    createPoll.mutate(
      {
        question: values.question,
        options: values.options.map((option) => option.text),
        isAnonymous: values.isAnonymous,
        allowMultiple: values.allowMultiple,
      },
      { onSuccess: onDone },
    );
  });

  const settingsHeadingId = `${baseId}-settings`;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      data-tone="secondary"
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex flex-col gap-4 overflow-y-auto px-4 py-3 md:gap-5 md:p-5">
        <FormField
          label="سوال نظرسنجی"
          error={errors.question?.message}
          description={
            <CharCounter length={question.length} max={MAX_QUESTION_LENGTH} />
          }
          className="[&_label]:mb-2 [&_label]:text-[13px] [&_label]:font-bold [&_label]:text-secondary-80 md:[&_label]:text-heading-mobile-6"
        >
          <Input
            autoComplete="off"
            maxLength={MAX_QUESTION_LENGTH}
            placeholder="سوال نظرسنجی خود را بنویسید…"
            className="h-10.5 rounded-lg px-3 text-[13px] md:text-sm"
            {...register('question')}
          />
        </FormField>

        <section
          aria-labelledby={optionsHeadingId}
          className="flex flex-col gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <h3
              id={optionsHeadingId}
              className="text-[13px] font-bold text-secondary-80 md:text-button-sm"
            >
              گزینه‌ها
            </h3>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-secondary-20/90 bg-secondary-10/75 px-2.5 py-0.5 text-[11px] font-bold text-secondary-80 md:text-caption">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-secondary-60"
              />
              حداقل {formatNumber(MIN_POLL_OPTIONS)} گزینه
            </span>
          </div>

          <div className="flex flex-col gap-2.5 rounded-xl border border-neutral-20 bg-neutral-10/40 p-3">
            <ul className="flex flex-col gap-2.5">
              {fields.map((field, index) => {
                const number = formatNumber(index + 1);
                const length = optionValues[index]?.text.length ?? 0;
                const optionError = errors.options?.[index]?.text?.message;
                const optionErrorId = `${baseId}-option-${index}-error`;
                return (
                  <li key={field.id} className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="grid size-7 shrink-0 place-items-center rounded-full border border-secondary-30 bg-secondary-10 text-xs font-medium text-secondary-80 md:text-caption"
                      >
                        {number}
                      </span>
                      <Input
                        autoComplete="off"
                        maxLength={MAX_OPTION_LENGTH}
                        placeholder={`گزینه ${number}`}
                        aria-label={`گزینه ${number}`}
                        aria-invalid={Boolean(optionError)}
                        aria-describedby={
                          optionError ? optionErrorId : undefined
                        }
                        className="h-10.5 min-w-0 flex-1 rounded-lg px-3 text-[13px] md:h-10 md:text-sm"
                        {...register(`options.${index}.text`)}
                      />
                      <DeleteIconButton
                        aria-label={`حذف گزینه ${number}`}
                        disabled={fields.length <= MIN_POLL_OPTIONS}
                        onClick={() => remove(index)}
                        className="size-9"
                        iconClassName="size-4.5"
                      />
                    </div>
                    {(optionError || length >= OPTION_COUNTER_THRESHOLD) && (
                      <div className="flex items-start justify-between gap-2 ps-9 pe-11">
                        {optionError ? (
                          <p
                            id={optionErrorId}
                            role="alert"
                            className="text-xs text-destructive"
                          >
                            {optionError}
                          </p>
                        ) : (
                          <span />
                        )}
                        {length >= OPTION_COUNTER_THRESHOLD && (
                          <CharCounter
                            length={length}
                            max={MAX_OPTION_LENGTH}
                          />
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            {/* At the limit the button gives way to a note; it returns when an option is removed. */}
            {fields.length < MAX_POLL_OPTIONS ? (
              <Button
                type="button"
                variant="outline"
                radius="md"
                startIcon={<Plus className="size-4" />}
                onClick={() => append({ text: '' })}
                className="h-10 w-full justify-center gap-1.5 rounded-lg border border-dashed border-secondary-50/70 bg-background/80 text-[13px] font-bold text-secondary-70 hover:bg-secondary-10/60 focus-visible:outline-secondary-60 md:text-sm"
              >
                افزودن گزینه جدید
              </Button>
            ) : (
              <p
                role="status"
                className="text-center text-xs text-neutral-60 md:text-caption"
              >
                حداکثر {formatNumber(MAX_POLL_OPTIONS)} گزینه می‌توانید اضافه
                کنید
              </p>
            )}
          </div>
        </section>

        <section
          aria-labelledby={settingsHeadingId}
          className="flex flex-col gap-2"
        >
          <h3
            id={settingsHeadingId}
            className="text-[13px] font-bold text-secondary-80 md:text-button-sm"
          >
            تنظیمات نظرسنجی
          </h3>
          <SettingSwitchCard
            icon={AnonymousIcon}
            title="نظرسنجی ناشناس"
            description={
              anonymousField.value
                ? 'هویت رأی‌دهندگان برای دیگران نمایش داده نمی‌شود'
                : 'هویت رأی‌دهندگان برای دیگران نمایش داده می‌شود'
            }
            checked={anonymousField.value}
            onCheckedChange={anonymousField.onChange}
          />
          <SettingSwitchCard
            icon={ListChecks}
            title="امکان انتخاب چندگزینه‌ای"
            description={
              multipleField.value
                ? 'هر نفر می‌تواند چند گزینه را انتخاب کند'
                : 'رأی‌دهندگان می‌توانند یک گزینه انتخاب کنند'
            }
            checked={multipleField.value}
            onCheckedChange={multipleField.onChange}
          />
          <p className="text-[11px] text-neutral-60 md:text-caption">
            نوع رأی‌دهی و ناشناس بودن بعد از ساخت قابل تغییر نیستند.
          </p>
        </section>
      </div>

      <footer className="flex items-center gap-2.5 border-t border-neutral-20 bg-background px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:gap-3 md:p-4">
        <LoadingButton
          type="submit"
          tone="secondary"
          size="lg"
          isLoading={createPoll.isPending}
          loadingText="در حال ساخت…"
          endIcon={<Send className="size-4 -scale-x-100 md:size-5" />}
          className="h-10 flex-1 text-xs font-bold focus-visible:outline-secondary-60 md:h-10.5 md:text-button-lg"
        >
          ایجاد نظرسنجی
        </LoadingButton>
        <Button
          type="button"
          variant="outline"
          tone="secondary"
          size="lg"
          onClick={onDone}
          className="h-10 px-4 text-xs font-bold focus-visible:outline-secondary-60 md:h-10.5 md:px-5 md:text-button-lg"
        >
          انصراف
        </Button>
      </footer>
    </form>
  );
}

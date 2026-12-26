import { useId, useState } from 'react';
import { Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { LOTTERY_OPTION_MAX_LENGTH } from '@/features/lottery/config';

interface CreateCustomOptionProps {
  // Returns an error message when the option cannot be added, otherwise null.
  onAdd: (label: string) => string | null;
}

export function CreateCustomOption({ onAdd }: CreateCustomOptionProps) {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const label = value.trim();
    if (!label) {
      setError('نام گزینه را وارد کنید.');
      return;
    }
    const message = onAdd(label);
    if (message) {
      setError(message);
      return;
    }
    setValue('');
    setError(null);
  };

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={inputId}
        className="text-neutral-90 text-[13px] font-bold md:text-heading-mobile-6"
      >
        افزودن گزینه دلخواه
      </label>
      <div
        data-invalid={error ? '' : undefined}
        className="dorato-input-outline flex h-11 items-center overflow-hidden rounded-lg md:h-10.5"
      >
        <Input
          id={inputId}
          variant="bare"
          autoComplete="off"
          maxLength={LOTTERY_OPTION_MAX_LENGTH}
          placeholder="افزودن گزینه‌ی دلخواه…"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setError(null);
          }}
          onKeyDown={(event) => {
            // Enter adds the option instead of submitting the whole form.
            if (event.key === 'Enter') {
              event.preventDefault();
              submit();
            }
          }}
          className="px-3 text-(length:--text-input-mobile) placeholder:text-neutral-50 md:text-sm"
        />
        <button
          type="button"
          onClick={submit}
          className="inline-flex h-full shrink-0 cursor-pointer items-center gap-1.5 border-s border-neutral-20 px-3.5 text-[13px] font-bold text-primary-70 transition-colors hover:bg-primary-10/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>افزودن</span>
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

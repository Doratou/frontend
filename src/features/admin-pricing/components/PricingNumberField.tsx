import { useRef, useState } from 'react';
import { TextField } from '@/components/custom/text-field';
import { formatNumber, toEnglishDigits, toPersianDigits } from '@/utils/format';

interface PricingNumberFieldProps {
  label: string;
  /** Shown after the number while the field is not focused. */
  unit: string;
  value: number | null;
  onChange: (value: number | null) => void;
  error?: string;
  disabled?: boolean;
}

const MAX_DIGITS = 12;

export function PricingNumberField({
  label,
  unit,
  value,
  onChange,
  error,
  disabled,
}: PricingNumberFieldProps) {
  const [focused, setFocused] = useState(false);
  // Restored if the field is left empty, like renaming a file.
  const valueOnFocus = useRef<number | null>(null);

  let text = '';
  if (value !== null) {
    // Grouping is applied only when idle so the caret never jumps while typing.
    if (focused) text = toPersianDigits(String(value));
    else text = `${formatNumber(value)}${unit === '٪' ? '' : ' '}${unit}`;
  }

  return (
    <TextField
      label={label}
      error={error}
      disabled={disabled}
      fieldSize="lg"
      inputMode="numeric"
      autoComplete="off"
      value={text}
      onFocus={() => {
        valueOnFocus.current = value;
        setFocused(true);
      }}
      onBlur={() => {
        setFocused(false);
        if (value === null && valueOnFocus.current !== null) {
          onChange(valueOnFocus.current);
        }
      }}
      onChange={(event) => {
        const digits = toEnglishDigits(event.target.value)
          .replace(/\D/g, '')
          .slice(0, MAX_DIGITS);
        onChange(digits ? Number(digits) : null);
      }}
    />
  );
}

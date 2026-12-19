import { useId, type ReactNode } from 'react';
import { NumberField as NumberPrimitive } from '@base-ui/react/number-field';
import { Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { StepperPreset } from '../top-up-meta';

export interface PremiumStepperProps {
  title: string;
  subtitle: string;
  helperText?: string;
  unit: string;
  value: number;
  min: number;
  max?: number;
  step?: number;
  presets?: readonly StepperPreset[];
  icon: ReactNode;
  onChange: (nextValue: number) => void;
  disabled?: boolean;
  className?: string;
}

export function PremiumStepper({
  title,
  subtitle,
  helperText,
  unit,
  value,
  min,
  max,
  step = 1,
  presets,
  icon,
  onChange,
  disabled = false,
  className,
}: PremiumStepperProps) {
  const helperId = useId();

  const snapAndClamp = (raw: number): number => {
    let next = Math.max(min, raw);
    if (max !== undefined) {
      next = Math.min(max, next);
    }
    if (step > 1) {
      const offset = next - min;
      const snappedOffset = Math.max(0, Math.round(offset / step) * step);
      next = min + snappedOffset;
      if (max !== undefined) {
        next = Math.min(max, next);
      }
    }
    return next;
  };

  const validPresets = presets?.filter(
    (preset) =>
      preset.value >= min && (max === undefined || preset.value <= max),
  );

  return (
    <div className={cn('flex w-full flex-col gap-2.5', className)}>
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-accent-30 bg-accent-10 text-accent-70"
        >
          {icon}
        </span>
        <div className="min-w-0 flex-1 text-right">
          <p className="text-button-md text-neutral-90">{title}</p>
          <p className="text-caption text-neutral-70">{subtitle}</p>
        </div>
      </div>

      <NumberPrimitive.Root
        value={value}
        min={min}
        max={max}
        step={step}
        snapOnStep={step > 1}
        disabled={disabled}
        locale="fa-IR"
        onValueChange={(nextValue) => {
          if (nextValue === null || !Number.isFinite(nextValue)) return;
          onChange(snapAndClamp(nextValue));
        }}
        className="w-full"
      >
        <NumberPrimitive.Group
          dir="ltr"
          className="flex h-12 w-full items-center justify-between gap-2 rounded-full border border-neutral-20/90 bg-white px-2 transition-colors focus-within:border-accent-40 focus-within:ring-2 focus-within:ring-accent-20/60"
        >
          <NumberPrimitive.Decrement
            aria-label={`کاهش ${title}`}
            render={
              <Button
                variant="ghost"
                size="icon-md"
                radius="full"
                className="size-8.5 shrink-0 rounded-full border border-accent-40/80 bg-white p-0 text-accent-70 hover:border-accent-50 hover:bg-accent-10 hover:text-accent-80 focus-visible:outline-accent-50 active:scale-95 disabled:border-neutral-20 disabled:text-neutral-40"
              />
            }
          >
            <Minus aria-hidden="true" className="size-4 stroke-[2]" />
          </NumberPrimitive.Decrement>

          <label
            dir="rtl"
            className="flex min-w-0 flex-1 cursor-text items-baseline justify-center gap-1.5 px-2"
          >
            <NumberPrimitive.Input
              dir="ltr"
              aria-label={title}
              aria-describedby={helperText ? helperId : undefined}
              aria-roledescription="ورودی عددی"
              style={{
                width: `${Math.max(1.6, String(value).length * 1.15)}ch`,
              }}
              className="max-w-full border-0 bg-transparent text-center text-lg font-bold text-neutral-90 tabular-nums outline-hidden disabled:cursor-not-allowed disabled:text-neutral-50"
            />
            <span className="shrink-0 text-xs font-medium text-neutral-60">
              {unit}
            </span>
          </label>

          <NumberPrimitive.Increment
            aria-label={`افزایش ${title}`}
            render={
              <Button
                variant="ghost"
                size="icon-md"
                radius="full"
                className="size-8.5 shrink-0 rounded-full border border-accent-40/80 bg-white p-0 text-accent-70 hover:border-accent-50 hover:bg-accent-10 hover:text-accent-80 focus-visible:outline-accent-50 active:scale-95 disabled:border-neutral-20 disabled:text-neutral-40"
              />
            }
          >
            <Plus aria-hidden="true" className="size-4 stroke-[2]" />
          </NumberPrimitive.Increment>
        </NumberPrimitive.Group>
      </NumberPrimitive.Root>

      <div className="flex flex-wrap items-center justify-between gap-2">
        {validPresets && validPresets.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {validPresets.map((preset) => {
              const isSelected = preset.value === value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange(snapAndClamp(preset.value))}
                  className={cn(
                    'h-7 cursor-pointer rounded-full border px-2.5 text-caption font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-50 disabled:cursor-not-allowed disabled:opacity-50',
                    isSelected
                      ? 'border-accent-50 bg-accent-20 text-accent-80'
                      : 'border-neutral-20 bg-neutral-10 text-neutral-70 hover:border-accent-30 hover:bg-accent-10 hover:text-accent-80',
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        )}

        {helperText && (
          <p id={helperId} className="text-right text-caption text-neutral-60">
            {helperText}
          </p>
        )}
      </div>
    </div>
  );
}

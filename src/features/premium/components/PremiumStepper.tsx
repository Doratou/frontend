import type { ReactNode } from 'react';
import { NumberField as NumberPrimitive } from '@base-ui/react/number-field';
import { Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface PremiumStepperProps {
  title: string;
  subtitle: string;
  helperText: string;
  unit: string;
  value: number;
  min: number;
  max?: number;
  step?: number;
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
  icon,
  onChange,
  disabled = false,
  className,
}: PremiumStepperProps) {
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

  return (
    <div className={cn('flex w-full flex-col gap-3.5', className)}>
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-accent-30 bg-accent-10 text-accent-60"
        >
          {icon}
        </span>
        <div className="min-w-0 flex-1 text-right">
          <p className="text-heading-6 text-primary-80">{title}</p>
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
        <NumberPrimitive.Group className="flex w-full items-center gap-3">
          <NumberPrimitive.Decrement
            aria-label={`کاهش ${title}`}
            render={
              <Button
                variant="outline"
                tone="accent"
                size="icon-lg"
                radius="sm"
                className="w-11 shrink-0 bg-white text-accent-60"
              />
            }
          >
            <Minus aria-hidden="true" className="size-5 stroke-[2]" />
          </NumberPrimitive.Decrement>

          <label className="flex h-12 min-w-0 flex-1 cursor-text items-center justify-center gap-2 rounded-lg border border-accent-40 bg-white px-4 focus-within:ring-2 focus-within:ring-accent-30">
            <NumberPrimitive.Input
              dir="ltr"
              aria-label={title}
              aria-roledescription="ورودی عددی"
              className="w-20 min-w-0 border-0 bg-transparent text-center text-heading-4 text-primary-80 outline-hidden disabled:cursor-not-allowed disabled:text-neutral-50"
            />
            <span className="shrink-0 text-button-md text-neutral-70">
              {unit}
            </span>
          </label>

          <NumberPrimitive.Increment
            aria-label={`افزایش ${title}`}
            render={
              <Button
                variant="outline"
                tone="accent"
                size="icon-lg"
                radius="sm"
                className="w-11 shrink-0 bg-white text-accent-60"
              />
            }
          >
            <Plus aria-hidden="true" className="size-5 stroke-[2]" />
          </NumberPrimitive.Increment>
        </NumberPrimitive.Group>
      </NumberPrimitive.Root>

      <p className="text-right text-caption text-neutral-60">{helperText}</p>
    </div>
  );
}

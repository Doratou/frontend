import React from 'react';
import { Check, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface DongStepItem<T extends number> {
  id: T;
  label: string;
  icon: LucideIcon;
}

interface DongStepIndicatorProps<T extends number> {
  steps: readonly DongStepItem<T>[];
  currentStep: T;
  onStepClick: (step: T) => void;
  className?: string;
}

/**
 * Shared 3-node icon stepper with solid/dashed connectors and a checkmark badge
 * on completed steps. Only completed steps are clickable to navigate back.
 */
export function DongStepIndicator<T extends number>({
  steps,
  currentStep,
  onStepClick,
  className,
}: DongStepIndicatorProps<T>) {
  return (
    <nav
      aria-label="مراحل"
      className={cn(
        'flex shrink-0 items-start justify-between border-b border-neutral-20/80 bg-white px-6 py-3.5',
        className,
      )}
    >
      {steps.map((item, idx) => {
        const Icon = item.icon;
        const isCompleted = currentStep > item.id;
        const isActive = currentStep === item.id;
        const isLast = idx === steps.length - 1;

        return (
          <React.Fragment key={item.id}>
            <button
              type="button"
              disabled={!isCompleted}
              aria-current={isActive ? 'step' : undefined}
              onClick={() => isCompleted && onStepClick(item.id)}
              className={cn(
                'group flex w-20 shrink-0 flex-col items-center gap-1.5 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary-60',
                isCompleted ? 'cursor-pointer' : 'cursor-default',
              )}
            >
              <span
                className={cn(
                  'relative grid size-10 place-items-center rounded-full transition-all',
                  isActive &&
                    'bg-secondary-70 text-white shadow-sm ring-4 ring-secondary-10',
                  isCompleted &&
                    'border border-secondary-70/40 bg-secondary-10/60 text-secondary-70 group-hover:bg-secondary-10',
                  !isActive &&
                    !isCompleted &&
                    'border border-neutral-20 bg-neutral-10 text-neutral-50',
                )}
              >
                <Icon className="size-4.5" aria-hidden="true" />
                {isCompleted && (
                  <span
                    aria-hidden="true"
                    className="absolute -end-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-secondary-70 text-white ring-2 ring-white"
                  >
                    <Check className="size-2.5" strokeWidth={3} />
                  </span>
                )}
              </span>
              <span
                className={cn(
                  'text-[11px] whitespace-nowrap transition-colors sm:text-xs',
                  isActive
                    ? 'font-bold text-neutral-80'
                    : isCompleted
                      ? 'font-medium text-secondary-80'
                      : 'font-medium text-neutral-60',
                )}
              >
                {item.label}
              </span>
            </button>

            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  '-mx-2 mt-5 h-0 flex-1',
                  isCompleted
                    ? 'border-t-2 border-secondary-60'
                    : 'border-t-2 border-dashed border-neutral-30',
                )}
              />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

import type { ReactNode } from 'react';
import { Check, type LucideIcon } from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { cn } from '@/lib/utils';

interface PricingSectionCardProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  iconClassName?: string;
  /** Extra header action, shown next to the save button on desktop. */
  action?: ReactNode;
  dirty: boolean;
  saveDisabled?: boolean;
  isSaving: boolean;
  onSave: () => void;
  children: ReactNode;
}

export function PricingSectionCard({
  title,
  subtitle,
  icon: Icon,
  iconClassName,
  action,
  dirty,
  saveDisabled,
  isSaving,
  onSave,
  children,
}: PricingSectionCardProps) {
  // Desktop places the button in the header, mobile at the bottom of the card.
  const saveButton = (className: string) => (
    <LoadingButton
      size="lg"
      startIcon={<Check />}
      disabled={!dirty || saveDisabled}
      isLoading={isSaving}
      loadingText="در حال ذخیره…"
      onClick={onSave}
      className={cn('text-button-sm md:min-w-44', className)}
    >
      {dirty ? 'ذخیره‌ی تغییرات' : 'ذخیره'}
    </LoadingButton>
  );

  return (
    <section
      aria-label={title}
      className="shrink-0 rounded-2xl border border-primary-20/75 bg-white p-3.5 shadow-[0_2px_10px_-3px_rgba(35,31,94,0.06)] md:rounded-3xl md:p-4"
    >
      <header className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className={cn(
              'grid size-9.5 shrink-0 place-items-center rounded-xl bg-secondary-10 text-secondary-70',
              iconClassName,
            )}
          >
            <Icon className="size-5" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-primary-80">{title}</h2>
            <p className="mt-0.5 text-xs font-medium text-neutral-50 md:text-[11px]">
              {subtitle}
            </p>
          </div>
        </div>
        <div className="hidden shrink-0 items-center gap-2.5 md:flex">
          {action}
          {saveButton('')}
        </div>
      </header>
      {action && <div className="mb-3 grid md:hidden">{action}</div>}
      {children}
      {saveButton('mt-4 w-full md:hidden')}
    </section>
  );
}

// Feature-local variants of shared components, styled after the admin users design.
import { useId, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Ban,
  Check,
  Coins,
  Minus,
  Plus,
  RotateCw,
  TriangleAlert,
  X,
  LockKeyhole,
} from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { useBottomSheetDrag } from '@/hooks/use-bottom-sheet-drag';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';

export const SHEET =
  'max-md:top-auto max-md:bottom-0 max-md:w-full max-md:max-w-none max-md:translate-y-0 max-md:rounded-t-3xl max-md:rounded-b-none';

/** Dialog content that can be swiped down to close on phones. */
export function SheetContent({
  onClose,
  locked,
  header,
  className,
  children,
}: {
  onClose: () => void;
  /** Disables swiping while a request is running. */
  locked?: boolean;
  header?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const drag = useBottomSheetDrag({ open: true, onClose });
  return (
    <DialogContent
      ref={drag.popupRef}
      backdropRef={drag.backdropRef}
      className={cn(SHEET, className)}
    >
      <div
        ref={drag.headerRef}
        {...(locked ? {} : drag.dragHandlers)}
        className="shrink-0 cursor-grab touch-none md:hidden"
      >
        <span className="mx-auto my-3 block h-1 w-11 rounded-full bg-primary-20" />
        {header}
      </div>
      {children}
    </DialogContent>
  );
}

export function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="بستن"
      onClick={onClick}
      className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-primary-20 bg-primary-10 text-primary-70"
    >
      <X className="size-4" />
    </button>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  danger,
}: {
  icon: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  danger?: boolean;
}) {
  return (
    <section
      role={danger ? 'alert' : 'status'}
      className={cn(
        'flex flex-col items-center gap-4 rounded-3xl border border-primary-20 bg-white px-4 py-10 text-center',
        className,
      )}
    >
      <span
        className={cn(
          'grid size-18 place-items-center rounded-full [&_svg]:size-8',
          danger
            ? 'bg-danger-10 text-danger-50'
            : 'bg-primary-10 text-primary-70',
        )}
      >
        {icon}
      </span>
      <h2 className="text-base font-bold text-primary-80">{title}</h2>
      <p className="text-sm leading-7 text-neutral-60">{description}</p>
      {action}
    </section>
  );
}

export function ErrorState({
  title = 'دریافت اطلاعات انجام نشد',
  onRetry,
  isRetrying,
}: {
  error: unknown;
  title?: string;
  onRetry: () => void;
  isRetrying?: boolean;
}) {
  return (
    <EmptyState
      danger
      className="md:border-0"
      icon={<TriangleAlert />}
      title={title}
      description="ارتباط با سرور برقرار نشد. اتصال را بررسی کنید و دوباره تلاش کنید."
      action={
        <LoadingButton
          size="lg"
          isLoading={Boolean(isRetrying)}
          onClick={onRetry}
        >
          تلاش مجدد <RotateCw className="size-4" />
        </LoadingButton>
      }
    />
  );
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  tone,
  isLoading,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  tone: 'primary' | 'danger';
  isLoading: boolean;
  onConfirm: () => void;
  contentClassName?: string;
}) {
  const danger = tone === 'danger';
  return (
    <Dialog open={open} onOpenChange={(next) => !isLoading && onOpenChange(next)}>
      <SheetContent
        className="max-w-sm p-5 text-center max-md:pt-0"
        locked={isLoading}
        onClose={() => onOpenChange(false)}
      >
        <span
          className={cn(
            'mx-auto my-3 grid size-16 shrink-0 place-items-center rounded-full',
            danger
              ? 'bg-danger-10 text-danger-50'
              : 'bg-primary-10 text-primary-70',
          )}
        >
          {danger ? (
            <TriangleAlert className="size-8" />
          ) : (
            <Check className="size-8" />
          )}
        </span>
        <DialogTitle className="text-heading-5 text-primary-80">
          {title}
        </DialogTitle>
        <DialogDescription className="mt-3 text-sm leading-7 text-neutral-60">
          {description}
        </DialogDescription>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <LoadingButton
            size="lg"
            isLoading={isLoading}
            onClick={onConfirm}
            className={cn(danger && 'bg-danger-50 hover:bg-danger-60')}
          >
            {confirmLabel}
            {danger ? <Ban className="size-4" /> : <Check className="size-4" />}
          </LoadingButton>
          <Button size="lg" variant="outline" onClick={() => onOpenChange(false)}>
            انصراف
          </Button>
        </div>
      </SheetContent>
    </Dialog>
  );
}

export function SegmentedSwitch<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  role?: string;
  tone?: string;
  equalGrid?: boolean;
}) {
  // Unique per switch, so indicators never jump between two instances.
  const indicatorId = useId();
  const reduceMotion = useReducedMotion();

  return (
    <div className="flex max-w-full shrink-0 gap-1 overflow-x-auto rounded-2xl bg-primary-10 p-1.5">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={() => onChange(option.id)}
          className={cn(
            'relative min-h-10 flex-1 cursor-pointer rounded-xl px-3 text-xs whitespace-nowrap transition-colors',
            option.id === value
              ? 'font-bold text-primary-80'
              : 'text-neutral-70',
          )}
        >
          {option.id === value && (
            <motion.span
              layoutId={indicatorId}
              aria-hidden="true"
              className="absolute inset-0 rounded-xl bg-white"
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 450, damping: 36 }
              }
            />
          )}
          <span className="relative">{option.label}</span>
        </button>
      ))}
    </div>
  );
}

const toNumber = (text: string) =>
  Number(
    text
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/\D/g, '')
      .slice(0, 9),
  );

export function NumberField({
  label,
  description,
  value,
  onValueChange,
  error,
}: {
  label: string;
  description: string;
  value: number | null;
  onValueChange: (value: number) => void;
  error?: string;
  min?: number;
  step?: number;
  format?: Intl.NumberFormatOptions;
}) {
  const amount = value ?? 0;
  const stepper =
    'grid h-12 w-12 shrink-0 cursor-pointer place-items-center rounded-xl border border-accent-60 text-accent-80';
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-xl border border-accent-30 bg-accent-10 text-accent-80">
          <Coins className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-bold text-primary-80">{label}</p>
          <p className="text-caption text-neutral-60">{description}</p>
        </div>
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          aria-label="کاهش مقدار"
          className={stepper}
          onClick={() => onValueChange(Math.max(0, amount - 1))}
        >
          <Minus />
        </button>
        <label
          className={cn(
            'flex h-12 min-w-0 flex-1 items-center justify-center gap-1 rounded-xl border',
            error ? 'border-danger-50' : 'border-accent-40',
          )}
        >
          <input
            inputMode="numeric"
            aria-label={label}
            aria-invalid={Boolean(error)}
            value={formatNumber(amount)}
            onChange={(event) => onValueChange(toNumber(event.target.value))}
            // Sized to the digits so the number and its unit stay centered.
            style={{ width: `${formatNumber(amount).length + 1}ch` }}
            className="bg-transparent text-center text-lg font-bold text-primary-80 outline-none"
          />
          <span className="flex-none text-sm text-neutral-70">توکن</span>
        </label>
        <button
          type="button"
          aria-label="افزایش مقدار"
          className={stepper}
          onClick={() => onValueChange(amount + 1)}
        >
          <Plus />
        </button>
      </div>
      {error && <p className="text-caption text-danger-60">{error}</p>}
    </div>
  );
}

export function LockedField({
  label,
  value,
  badge,
}: {
  label: string;
  value?: string | null;
  badge?: ReactNode;
}) {
  return (
    <fieldset
      className={cn(
        'flex h-13 min-w-0 items-center gap-2 rounded-xl border border-primary-20 px-3 pb-1.5 text-neutral-50',
        !value && 'border-dashed',
      )}
    >
      <legend className="px-1 text-caption font-bold">{label}</legend>
      <LockKeyhole className="size-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate text-sm">
        <bdi dir={value ? 'ltr' : 'rtl'}>{value || 'ثبت نشده'}</bdi>
      </span>
      {badge}
    </fieldset>
  );
}

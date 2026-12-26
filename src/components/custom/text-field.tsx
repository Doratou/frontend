import { useRef, type ComponentProps, type ReactNode } from 'react';
import { Field } from '@base-ui/react/field';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/custom/form-field';
import { FieldOutline } from '@/components/custom/field-outline';
import { cn } from '@/lib/utils';

export type TextFieldProps = Omit<ComponentProps<typeof Input>, 'variant'> & {
  label: string;
  description?: ReactNode;
  error?: string;
  endAdornment?: ReactNode;
  startAdornment?: ReactNode;
  fieldSize?: 'md' | 'lg';
  surface?: 'solid' | 'transparent';
  status?: 'default' | 'success';
  iconCircle?: boolean;
  containerClassName?: string;
};

export function TextField({
  label,
  description,
  error,
  endAdornment,
  startAdornment,
  fieldSize = 'md',
  surface = 'solid',
  status = 'default',
  iconCircle = true,
  containerClassName,
  className,
  disabled,
  type = 'text',
  dir,
  placeholder,
  ...props
}: TextFieldProps) {
  const controlSlotRef = useRef<HTMLDivElement>(null);
  const invalid =
    Boolean(error) ||
    props['aria-invalid'] === true ||
    props['aria-invalid'] === 'true';
  const fieldStatus = invalid ? 'error' : status;
  const alwaysFloating =
    !['text', 'email', 'tel', 'password', 'search', 'url', 'number'].includes(
      type,
    ) || Boolean(placeholder);

  return (
    <FormField
      className={cn('dorato-text-field', containerClassName)}
      data-size={fieldSize}
      data-status={fieldStatus}
      description={description}
      error={error}
      invalid={invalid}
      disabled={disabled}
    >
      <div className="dorato-field-row flex min-w-0 items-center gap-2">
        <div
          className="dorato-floating-field relative flex min-w-0 flex-1 items-center gap-2 px-3"
          data-surface={surface}
          data-has-start={startAdornment ? '' : undefined}
          data-float={
            alwaysFloating || fieldStatus !== 'default' ? '' : undefined
          }
        >
          {startAdornment && (
            <span
              aria-hidden="true"
              className="dorato-start-adornment inline-flex aspect-square size-(--field-icon-circle) flex-none items-center justify-center"
              data-circle={iconCircle ? '' : undefined}
            >
              {startAdornment}
            </span>
          )}
          <div
            ref={controlSlotRef}
            className="flex min-w-0 flex-1 self-stretch"
          >
            <Input
              {...props}
              variant="bare"
              type={type}
              dir={
                dir ??
                (['email', 'tel', 'url', 'password'].includes(type)
                  ? 'ltr'
                  : undefined)
              }
              disabled={disabled}
              placeholder={placeholder ?? ' '}
              aria-invalid={invalid || props['aria-invalid']}
              className={cn('dorato-floating-control', className)}
            />
          </div>
          {endAdornment && (
            <span className="-me-2.25 inline-flex shrink-0 items-center">
              {endAdornment}
            </span>
          )}
          <FieldOutline label={label} controlSlotRef={controlSlotRef} />
          <Field.Label className="dorato-floating-label absolute cursor-text truncate">
            {label}
          </Field.Label>
        </div>
      </div>
      {status === 'success' && !invalid && (
        <span className="sr-only" role="status">
          مقدار معتبر است.
        </span>
      )}
    </FormField>
  );
}

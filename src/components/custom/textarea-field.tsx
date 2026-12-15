import type { ComponentProps, ReactNode } from 'react';
import { Field } from '@base-ui/react/field';
import { CircleCheck, TriangleAlert } from 'lucide-react';
import { FieldOutline } from '@/components/custom/field-outline';
import { FormField } from '@/components/custom/form-field';
import { cn } from '@/lib/utils';

export type TextareaFieldProps = ComponentProps<'textarea'> & {
  label: string;
  description?: ReactNode;
  error?: string;
  fieldSize?: 'md' | 'lg';
  surface?: 'solid' | 'transparent';
  status?: 'default' | 'success';
  statusIconPosition?: 'inside' | 'outside';
  containerClassName?: string;
};

/**
 * Multi-line description field matching `TextField`'s notched outline and floating label.
 */
export function TextareaField({
  label,
  description,
  error,
  fieldSize = 'lg',
  surface = 'solid',
  status = 'default',
  statusIconPosition = 'inside',
  containerClassName,
  className,
  disabled,
  rows = 3,
  placeholder,
  ...props
}: TextareaFieldProps) {
  const invalid =
    Boolean(error) ||
    props['aria-invalid'] === true ||
    props['aria-invalid'] === 'true';
  const fieldStatus = invalid ? 'error' : status;
  const hasStatus = fieldStatus !== 'default';
  const StatusIcon = invalid ? TriangleAlert : CircleCheck;
  const statusIcon = hasStatus ? (
    <StatusIcon
      aria-hidden="true"
      className="dorato-status-icon size-4.25 shrink-0 text-(--field-border)"
    />
  ) : null;
  const alwaysFloating = Boolean(placeholder);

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
      <div className="dorato-field-row flex min-w-0 items-start gap-2">
        <div
          className="dorato-floating-field relative flex min-w-0 flex-1 items-start gap-2 px-3"
          data-multiline=""
          data-surface={surface}
          data-float={alwaysFloating || hasStatus ? '' : undefined}
        >
          <Field.Control
            render={
              <textarea
                {...props}
                rows={rows}
                disabled={disabled}
                placeholder={placeholder ?? ' '}
                aria-invalid={invalid || props['aria-invalid']}
                className={cn(
                  'dorato-floating-control w-full min-w-0 flex-1 border-0 bg-transparent px-0 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed',
                  className,
                )}
              />
            }
          />
          {hasStatus && statusIconPosition === 'inside' && statusIcon}
          <FieldOutline label={label} />
          <Field.Label className="dorato-floating-label absolute cursor-text truncate">
            {label}
          </Field.Label>
        </div>
        {hasStatus && statusIconPosition === 'outside' && statusIcon}
      </div>
      {status === 'success' && !invalid && (
        <span className="sr-only" role="status">
          مقدار معتبر است.
        </span>
      )}
    </FormField>
  );
}

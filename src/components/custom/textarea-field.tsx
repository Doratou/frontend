import type { ComponentProps, ReactNode } from 'react';
import { Field } from '@base-ui/react/field';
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
          data-float={placeholder || fieldStatus !== 'default' ? '' : undefined}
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
          <FieldOutline label={label} />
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

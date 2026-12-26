import { useId, useState } from 'react';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { TextField, type TextFieldProps } from '@/components/custom/text-field';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type PasswordFieldProps = Omit<TextFieldProps, 'type' | 'endAdornment'>;

export function PasswordField({
  id,
  disabled,
  dir = 'ltr',
  iconCircle = false,
  containerClassName,
  startAdornment = <LockKeyhole />,
  spellCheck = false,
  autoCapitalize = 'none',
  ...props
}: PasswordFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      {...props}
      id={fieldId}
      disabled={disabled}
      dir={dir}
      iconCircle={iconCircle}
      containerClassName={cn(
        !iconCircle &&
          '[--field-icon-circle:1.25rem] [--field-icon-size:1.125rem]',
        containerClassName,
      )}
      startAdornment={startAdornment}
      spellCheck={spellCheck}
      autoCapitalize={autoCapitalize}
      type={visible ? 'text' : 'password'}
      endAdornment={
        <Button
          type="button"
          size="icon"
          variant="ghost"
          radius="full"
          tabIndex={-1}
          pressScale={1}
          className="mx-1.5 bg-clip-content p-0.5 text-(color:--field-color) focus-visible:-outline-offset-2 md:size-8 [&_svg]:size-4.5"
          disabled={disabled}
          aria-label={visible ? 'پنهان‌کردن رمز عبور' : 'نمایش رمز عبور'}
          aria-controls={fieldId}
          onMouseDown={(event) => {
            if (event.button === 0) event.preventDefault();
          }}
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </Button>
      }
    />
  );
}

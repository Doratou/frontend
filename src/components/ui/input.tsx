import type { ComponentProps } from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';
import { cn } from '@/lib/utils';

export function Input({
  className,
  variant = 'outline',
  ...props
}: ComponentProps<'input'> & { variant?: 'outline' | 'bare' }) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(
        'w-full min-w-0 outline-none disabled:cursor-not-allowed',
        variant === 'outline' &&
          'dorato-input-outline h-9.5 rounded-lg px-3 text-paragraph-md placeholder:text-muted-foreground max-md:min-h-11 max-md:text-(length:--text-input-mobile)',
        variant === 'bare' && 'h-full flex-1 border-0 bg-transparent px-0',
        className,
      )}
      {...props}
    />
  );
}

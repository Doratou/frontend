import type { ComponentProps } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const APPEARANCE_CLASSES = {
  solid:
    'border-0 bg-danger-40 text-white hover:bg-danger-50 active:bg-danger-60 disabled:bg-neutral-20 disabled:text-neutral-50',
  outline:
    'border border-danger-40 bg-background text-danger-40 hover:border-danger-50 hover:bg-danger-10 hover:text-danger-50 active:border-danger-40 active:bg-danger-40 active:text-white disabled:border-neutral-20 disabled:bg-neutral-10 disabled:text-neutral-40',
} as const;

type DeleteIconButtonProps = Omit<
  ComponentProps<typeof Button>,
  'variant' | 'tone' | 'children'
> & {
  appearance?: keyof typeof APPEARANCE_CLASSES;
  iconClassName?: string;
};

/**
 * Shared danger trash icon button with `solid` (filled red) and `outline`
 * (white background, red border and icon) appearances. Uses `variant="ghost"`
 * internally so the default primary hover/active background cannot bleed through.
 */
export function DeleteIconButton({
  className,
  iconClassName,
  appearance = 'outline',
  size = 'icon-md',
  radius = 'md',
  type = 'button',
  ...props
}: DeleteIconButtonProps) {
  return (
    <Button
      type={type}
      variant="ghost"
      size={size}
      radius={radius}
      className={cn(
        'size-8.5 shrink-0 rounded-md focus-visible:outline-danger-40 disabled:opacity-100',
        APPEARANCE_CLASSES[appearance],
        className,
      )}
      {...props}
    >
      <Trash2 className={cn('size-4', iconClassName)} aria-hidden="true" />
    </Button>
  );
}

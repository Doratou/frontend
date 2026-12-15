import type { ComponentProps, CSSProperties } from 'react';
import { Toaster as Sonner } from 'sonner';

export function Toaster({ style, ...props }: ComponentProps<typeof Sonner>) {
  return (
    <Sonner
      theme="light"
      dir="rtl"
      position="bottom-center"
      closeButton
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          ...style,
        } as CSSProperties
      }
      {...props}
    />
  );
}

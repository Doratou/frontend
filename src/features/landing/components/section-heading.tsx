import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface EyebrowProps {
  children: ReactNode;
  lines?: 'both' | 'start';
  className?: string;
}

export function Eyebrow({ children, lines = 'both', className }: EyebrowProps) {
  const line = (
    <span
      aria-hidden="true"
      className="h-0.5 w-6 rounded-full bg-secondary-60"
    />
  );
  return (
    <p
      className={cn(
        'flex items-center gap-3 text-button-sm font-bold text-secondary-70',
        lines === 'both' && 'justify-center',
        className,
      )}
    >
      {line}
      {children}
      {lines === 'both' && line}
    </p>
  );
}

interface SectionHeadingProps {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  tone?: 'light' | 'dark';
  className?: string;
}

export function SectionHeading({
  title,
  eyebrow,
  subtitle,
  tone = 'light',
  className,
}: SectionHeadingProps) {
  const dark = tone === 'dark';
  return (
    <div className={cn('mx-auto max-w-2xl text-center', className)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2
        className={cn(
          'text-heading-mobile-1 lg:text-heading-1',
          eyebrow && 'mt-3',
          dark ? 'text-white' : 'text-primary-80',
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            'mt-3 text-paragraph-sm lg:text-paragraph-md',
            dark ? 'text-primary-20' : 'text-neutral-60',
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

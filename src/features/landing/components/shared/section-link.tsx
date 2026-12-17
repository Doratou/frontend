import type { ComponentProps } from 'react';
import { scrollToSection } from '@/features/landing/lib/scroll';

type SectionLinkProps = Omit<ComponentProps<'a'>, 'href'> & {
  sectionId: string;
};

// Anchor that smooth-scrolls to a landing section while preserving real link href/middle-click.
export function SectionLink({
  sectionId,
  onClick,
  children,
  ...props
}: SectionLinkProps) {
  return (
    <a
      {...props}
      href={`#${sectionId}`}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        scrollToSection(sectionId);
      }}
    >
      {children}
    </a>
  );
}

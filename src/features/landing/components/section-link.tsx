import type { ComponentProps } from 'react';
import { scrollToSection } from '@/features/landing/lib/scroll';

type SectionLinkProps = Omit<ComponentProps<'a'>, 'href'> & {
  sectionId: string;
};

// Anchor that smooth-scrolls to a landing section. It stays a real link, so
// it also works with middle click and when scripts are blocked.
export function SectionLink({
  sectionId,
  onClick,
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
    />
  );
}

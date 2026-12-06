import { cn } from '@/lib/utils';

// Curved bottom edge. The text color of className is used as the fill, so it
// must match the background of the section that owns the curve.
export function SectionCurve({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 64"
      preserveAspectRatio="none"
      className={cn(
        'pointer-events-none absolute inset-x-0 top-full z-10 -mt-px h-8 w-full sm:h-12 lg:h-16',
        className,
      )}
    >
      <path d="M0 0H1440V16Q720 112 0 16Z" fill="currentColor" />
    </svg>
  );
}

import { cn } from '@/lib/utils';

type CurveTone = 'lavender' | 'white' | 'purple';

const TONE_CLASS: Record<CurveTone, string> = {
  lavender: 'text-primary-10',
  white: 'text-white',
  purple: 'text-primary-60',
};

// Curved bottom edge matching the background tone of the owning section.
export function SectionCurve({
  tone,
  className,
}: {
  tone: CurveTone;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 64"
      preserveAspectRatio="none"
      className={cn(
        'pointer-events-none absolute inset-x-0 top-full z-10 -mt-px h-8 w-full sm:h-12 lg:h-16',
        TONE_CLASS[tone],
        className,
      )}
    >
      <path d="M0 0H1440V16Q720 112 0 16Z" fill="currentColor" />
    </svg>
  );
}

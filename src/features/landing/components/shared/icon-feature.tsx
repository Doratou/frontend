import type { FeatureCard } from '@/features/landing/data/types';
import { cn } from '@/lib/utils';

interface IconFeatureProps extends FeatureCard {
  badgeClassName?: string;
  titleClassName?: string;
  textClassName?: string;
  className?: string;
}

export function IconFeature({
  icon: Icon,
  title,
  text,
  badgeClassName,
  titleClassName,
  textClassName,
  className,
}: IconFeatureProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span
        className={cn(
          'grid size-9 shrink-0 place-items-center rounded-full',
          badgeClassName,
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p
          className={cn(
            'text-paragraph-sm font-bold text-primary-80',
            titleClassName,
          )}
        >
          {title}
        </p>
        <p className={cn('text-caption text-neutral-60', textClassName)}>
          {text}
        </p>
      </div>
    </div>
  );
}

import { memo, useEffect, useRef, useState, type CSSProperties } from 'react';
import { User } from 'lucide-react';
import {
  getCachedAvatarMemorySrc,
  isAvatarUrlFailed,
  markAvatarUrlFailed,
  observeAvatarVisibility,
  resolveLightweightAvatarUrl,
  retainAvatarBlobUrl,
} from '@/lib/avatar-cache';
import {
  getAvatarPresetById,
  getDeterministicPresetForSeed,
} from '@/lib/avatar-presets';
import { cn } from '@/lib/utils';

const AVATAR_PIXEL_SIZES = {
  xs: 26,
  sm: 28,
  md: 32,
  lg: 38,
} as const;

const AVATAR_SIZE_CLASSES: Record<keyof typeof AVATAR_PIXEL_SIZES, string> = {
  xs: 'size-6.5 text-caption',
  sm: 'size-7 text-caption',
  md: 'size-8 text-sm',
  lg: 'size-9.5 text-heading-mobile-5',
};

export interface UserAvatarProps {
  name: string;
  /** Stable unique identifier (prefer user ID) used to pick the deterministic preset character. */
  seed?: string | null;
  avatarPresetId?: string | null;
  avatarUrl?: string | null;
  fallbackAvatarUrl?: string | null;
  size?: keyof typeof AVATAR_PIXEL_SIZES;
  style?: CSSProperties;
  className?: string;
}

export const UserAvatar = memo(function UserAvatar({
  name,
  seed,
  avatarPresetId,
  avatarUrl,
  fallbackAvatarUrl,
  size = 'md',
  style,
  className,
}: UserAvatarProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const [isVisible, setIsVisible] = useState(false);
  const [resolvedEntry, setResolvedEntry] = useState<{
    candidate: string;
    src: string | null;
  } | null>(null);

  const trimmedName = name.trim();
  const effectiveSeed = seed?.trim() || trimmedName;
  const fallbackPreset =
    getAvatarPresetById(avatarPresetId) ??
    (effectiveSeed ? getDeterministicPresetForSeed(effectiveSeed) : null);
  const px = AVATAR_PIXEL_SIZES[size];
  const activeCandidate =
    avatarUrl &&
    !failedUrls.includes(avatarUrl) &&
    !isAvatarUrlFailed(avatarUrl)
      ? avatarUrl
      : fallbackAvatarUrl &&
          !failedUrls.includes(fallbackAvatarUrl) &&
          !isAvatarUrlFailed(fallbackAvatarUrl)
        ? fallbackAvatarUrl
        : null;

  const memorySrc = activeCandidate
    ? getCachedAvatarMemorySrc(activeCandidate)
    : null;

  useEffect(() => {
    if (!activeCandidate || memorySrc || isVisible) return;
    const el = rootRef.current;
    if (!el) return;
    return observeAvatarVisibility(el, () => setIsVisible(true));
  }, [activeCandidate, memorySrc, isVisible]);

  useEffect(() => {
    if (!activeCandidate || memorySrc || !isVisible) return;
    let cancelled = false;

    void resolveLightweightAvatarUrl(activeCandidate, 'high').then((result) => {
      if (cancelled) return;
      if (result.status === 'error') {
        markAvatarUrlFailed(activeCandidate);
        setFailedUrls((prev) =>
          prev.includes(activeCandidate) ? prev : [...prev, activeCandidate],
        );
        setResolvedEntry({ candidate: activeCandidate, src: null });
        return;
      }
      setResolvedEntry({ candidate: activeCandidate, src: result.src });
    });

    return () => {
      cancelled = true;
    };
  }, [activeCandidate, memorySrc, isVisible]);

  const activeUrl =
    memorySrc ??
    (activeCandidate && resolvedEntry?.candidate === activeCandidate
      ? resolvedEntry.src
      : null);

  useEffect(() => {
    if (!activeUrl?.startsWith('blob:')) return;
    return retainAvatarBlobUrl(activeUrl);
  }, [activeUrl]);

  return (
    <span
      ref={rootRef}
      style={style}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-20 font-bold text-primary-80 select-none',
        AVATAR_SIZE_CLASSES[size],
        className,
      )}
    >
      {activeUrl && activeCandidate ? (
        <img
          src={activeUrl}
          alt={trimmedName || 'تصویر کاربر'}
          width={px}
          height={px}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => {
            markAvatarUrlFailed(activeCandidate);
            setFailedUrls((prev) =>
              prev.includes(activeCandidate)
                ? prev
                : [...prev, activeCandidate],
            );
          }}
          className="size-full object-cover"
        />
      ) : fallbackPreset ? (
        <img
          src={fallbackPreset.src}
          alt={trimmedName || fallbackPreset.label}
          width={px}
          height={px}
          decoding="async"
          draggable={false}
          className="size-full bg-white object-cover select-none"
        />
      ) : (
        <User
          aria-hidden="true"
          className="size-1/2 shrink-0 text-primary-70"
          strokeWidth={2}
        />
      )}
    </span>
  );
});

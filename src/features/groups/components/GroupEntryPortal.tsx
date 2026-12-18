import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookHeart, Compass, Crown, Users, Wallet } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { GROUP_HEADER_ASSETS } from '@/features/groups/components/groupHeaderAssets';
import { useGroupCoverPhoto } from '@/features/groups/hooks/use-group-cover-photo';
import {
  type GroupEntryMode,
  type GroupEntryPhase,
  type GroupEntryPreview,
  type PortalOrigin,
  useGroupEntryStore,
} from '@/stores/group-entry-store';
import { toPersianDigits } from '@/utils/format';

const DROPLET_EASE = [0.16, 1, 0.3, 1] as const;
const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

const ENTRY_TIMING_MS = {
  bridgeAt: 410,
  minBridgeDwell: 70,
  revealDuration: 320,
  safetyAt: 2800,
} as const;

const REDUCED_TIMING_MS = {
  bridgeAt: 160,
  minBridgeDwell: 50,
  revealDuration: 180,
  safetyAt: 2000,
} as const;

const DROPLET_SPARKS = [
  { id: 's1', dx: -46, dy: -36, size: 6, delay: 0.02, gold: false },
  { id: 's2', dx: 48, dy: -28, size: 5, delay: 0.03, gold: true },
  { id: 's3', dx: -52, dy: 26, size: 6, delay: 0.04, gold: true },
  { id: 's4', dx: 42, dy: 42, size: 6, delay: 0.02, gold: false },
  { id: 's5', dx: 2, dy: -54, size: 5, delay: 0.05, gold: false },
  { id: 's6', dx: -10, dy: 50, size: 5, delay: 0.03, gold: true },
] as const;

function getEntrySubtitle(mode: GroupEntryMode): string {
  switch (mode) {
    case 'settle':
      return 'در حال ورود به بخش تسویهٔ اکیپ…';
    case 'memories':
      return 'در حال گشودن دفتر خاطرات اکیپ…';
    default:
      return 'در حال ورود به دنیای اکیپ…';
  }
}

function getModeBadgeIcon(
  plan: GroupEntryPreview['plan'],
  mode: GroupEntryMode,
) {
  if (plan === 'PREMIUM') {
    return {
      icon: Crown,
      wrapperClass: 'border-accent-40 bg-accent-10 text-accent-60',
    };
  }
  if (mode === 'settle') {
    return {
      icon: Wallet,
      wrapperClass: 'border-info-30 bg-info-10 text-info-50',
    };
  }
  if (mode === 'memories') {
    return {
      icon: BookHeart,
      wrapperClass: 'border-primary-30 bg-primary-10 text-primary-70',
    };
  }
  return {
    icon: Compass,
    wrapperClass: 'border-secondary-50 bg-secondary-10 text-secondary-70',
  };
}

function computeMaxPortalRadius(origin: PortalOrigin): number {
  if (typeof window === 'undefined') return 1600;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxX = Math.max(origin.x, vw - origin.x);
  const maxY = Math.max(origin.y, vh - origin.y);
  return Math.ceil(Math.hypot(maxX, maxY) * 1.06);
}

interface DropletPortalContentProps {
  group: GroupEntryPreview;
  phase: Exclude<GroupEntryPhase, 'idle'>;
  mode: GroupEntryMode;
  origin: PortalOrigin;
  reducedMotion: boolean;
}

function DropletPortalContent({
  group,
  phase,
  mode,
  origin,
  reducedMotion,
}: DropletPortalContentProps) {
  const { src: resolvedPhotoSrc, onError: onPhotoError } = useGroupCoverPhoto(
    group.photoSrc,
    group.coverAttachmentId,
  );
  const photoSrc = resolvedPhotoSrc ?? group.photoSrc;
  const bannerSrc = group.bannerSrc ?? GROUP_HEADER_ASSETS.banner;
  const hasCustomPhoto = Boolean(photoSrc);

  const maxRadius = useMemo(() => computeMaxPortalRadius(origin), [origin]);
  const rippleDiameter = maxRadius * 2;
  const isRevealing = phase === 'revealing';

  const subtitle = getEntrySubtitle(mode);
  const badge = getModeBadgeIcon(group.plan, mode);
  const BadgeIcon = badge.icon;

  return (
    <motion.div
      dir="rtl"
      role="status"
      aria-live="polite"
      aria-label={`${group.title} — ${subtitle}`}
      data-testid="group-entry-portal"
      data-phase={phase}
      className={`fixed inset-0 z-100 overflow-hidden select-none ${
        isRevealing ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
      initial={
        reducedMotion
          ? { opacity: 0 }
          : {
              clipPath: `circle(14px at ${origin.x}px ${origin.y}px)`,
              opacity: 1,
              scale: 1,
            }
      }
      animate={
        reducedMotion
          ? { opacity: isRevealing ? 0 : 1 }
          : isRevealing
            ? {
                clipPath: `circle(${maxRadius}px at ${origin.x}px ${origin.y}px)`,
                opacity: 0,
                scale: 1.04,
              }
            : {
                clipPath: `circle(${maxRadius}px at ${origin.x}px ${origin.y}px)`,
                opacity: 1,
                scale: 1,
              }
      }
      transition={{
        clipPath: { duration: reducedMotion ? 0 : 0.44, ease: DROPLET_EASE },
        scale: { duration: reducedMotion ? 0 : 0.32, ease: REVEAL_EASE },
        opacity: {
          duration: reducedMotion ? 0.16 : isRevealing ? 0.3 : 0,
          ease: REVEAL_EASE,
        },
      }}
      style={{ willChange: 'clip-path, transform, opacity' }}
    >
      {/* Squad world image fills the droplet and smoothly zooms forward as you enter */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-secondary-80"
        initial={reducedMotion ? false : { scale: 1 }}
        animate={
          reducedMotion ? undefined : { scale: isRevealing ? 1.12 : 1.06 }
        }
        transition={{
          duration: isRevealing ? 0.34 : 0.52,
          ease: isRevealing ? REVEAL_EASE : DROPLET_EASE,
        }}
        style={{ willChange: 'transform' }}
      >
        <img
          src={hasCustomPhoto && photoSrc ? photoSrc : bannerSrc}
          alt=""
          draggable={false}
          decoding="async"
          onError={hasCustomPhoto ? onPhotoError : undefined}
          className={`size-full object-cover ${hasCustomPhoto ? '' : 'object-left'}`}
        />

        {/* Atmospheric camp depth scrim so title and crest remain crisp */}
        <div
          className={
            hasCustomPhoto
              ? 'absolute inset-0 bg-linear-to-b from-secondary-80/35 via-secondary-80/55 to-secondary-80/85'
              : 'absolute inset-0 bg-linear-to-b from-secondary-80/20 via-secondary-80/45 to-secondary-80/80'
          }
        />
      </motion.div>

      {/* Lightweight GPU liquid droplet ripples riding the expanding perimeter */}
      {!reducedMotion && !isRevealing && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          {/* Initial droplet impact bead */}
          <motion.span
            style={{
              left: origin.x - 16,
              top: origin.y - 16,
              width: 32,
              height: 32,
            }}
            className="absolute rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff_0%,#90fff3_50%,#14b8a6_100%)]"
            initial={{ scale: 0.3, opacity: 0.95 }}
            animate={{ scale: 2.2, opacity: 0 }}
            transition={{ duration: 0.26, ease: DROPLET_EASE }}
          />

          {/* Primary liquid ripple crest (gradient ring — zero box-shadow overdraw) */}
          <motion.span
            style={{
              left: origin.x - maxRadius,
              top: origin.y - maxRadius,
              width: rippleDiameter,
              height: rippleDiameter,
              background:
                'radial-gradient(circle closest-side, transparent 96.5%, rgba(255,255,255,0.72) 98.2%, rgba(50,235,215,0.58) 99.4%, transparent 100%)',
            }}
            className="absolute rounded-full"
            initial={{ scale: 0, opacity: 0.95 }}
            animate={{ scale: 1, opacity: 0 }}
            transition={{ duration: 0.46, ease: DROPLET_EASE }}
          />

          {/* Secondary gentle refraction wave */}
          <motion.span
            style={{
              left: origin.x - maxRadius,
              top: origin.y - maxRadius,
              width: rippleDiameter,
              height: rippleDiameter,
              background:
                'radial-gradient(circle closest-side, transparent 97%, rgba(190,255,248,0.55) 98.6%, transparent 100%)',
            }}
            className="absolute rounded-full"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 0.82, opacity: [0, 0.75, 0] }}
            transition={{
              duration: 0.48,
              delay: 0.05,
              times: [0, 0.25, 1],
              ease: DROPLET_EASE,
            }}
          />

          {/* Tiny splash micro-droplets */}
          {DROPLET_SPARKS.map((spark) => (
            <motion.span
              key={spark.id}
              style={{
                left: origin.x - spark.size / 2,
                top: origin.y - spark.size / 2,
                width: spark.size,
                height: spark.size,
              }}
              className={`absolute rounded-full ${
                spark.gold ? 'bg-accent-30' : 'bg-white'
              }`}
              initial={{ x: 0, y: 0, scale: 0.4, opacity: 0 }}
              animate={{
                x: spark.dx,
                y: spark.dy,
                scale: [0.4, 1.1, 0.3],
                opacity: [0, 0.9, 0],
              }}
              transition={{
                duration: 0.32,
                delay: spark.delay,
                ease: DROPLET_EASE,
              }}
            />
          ))}
        </div>
      )}

      {/* Centered Squad Gateway Crest & Title */}
      <div className="relative z-10 flex size-full flex-col items-center justify-center px-6 text-center">
        <motion.div
          className="flex max-w-md flex-col items-center gap-4"
          initial={
            reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.88, y: 12 }
          }
          animate={
            reducedMotion
              ? { opacity: isRevealing ? 0 : 1 }
              : isRevealing
                ? { opacity: 0, scale: 1.06, y: -10 }
                : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{
            duration: reducedMotion ? 0.16 : isRevealing ? 0.24 : 0.32,
            delay: reducedMotion || isRevealing ? 0 : 0.06,
            ease: isRevealing ? REVEAL_EASE : DROPLET_EASE,
          }}
        >
          <div className="relative flex items-center justify-center">
            <div
              className={`grid size-24 place-items-center overflow-hidden rounded-3xl border-2 border-white bg-white p-1 shadow-xl sm:size-28 ${
                group.plan === 'PREMIUM'
                  ? 'ring-2 ring-[#d0901d]'
                  : 'border-white/90'
              }`}
            >
              {photoSrc ? (
                <img
                  src={photoSrc}
                  alt={group.title}
                  onError={onPhotoError}
                  draggable={false}
                  className="size-full rounded-[18px] object-cover"
                />
              ) : (
                <div className="grid size-full place-items-center rounded-[18px] bg-linear-to-br from-primary-10 to-secondary-10 text-secondary-70">
                  <Users className="size-10 stroke-[1.7]" aria-hidden="true" />
                </div>
              )}
            </div>

            {group.plan === 'PREMIUM' ? (
              <span className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center rounded-full bg-[#d0901d] px-2.5 py-0.5 text-[11px] leading-4 font-bold whitespace-nowrap text-white shadow-xs ring-2 ring-white">
                Pro
              </span>
            ) : (
              <span
                aria-hidden="true"
                className={`absolute -top-2 -left-2 grid size-8 place-items-center rounded-xl border shadow-sm ${badge.wrapperClass}`}
              >
                <BadgeIcon className="size-4 stroke-[2]" />
              </span>
            )}
          </div>

          <div className="flex flex-col items-center gap-2">
            <h2 className="max-w-xs truncate text-2xl leading-9 font-extrabold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)] sm:max-w-lg sm:text-3xl sm:leading-10">
              {group.title}
            </h2>

            <p className="text-paragraph-sm font-medium text-secondary-10 drop-shadow-[0_1px_4px_rgba(0,0,0,0.35)] sm:text-paragraph-md">
              {subtitle}
            </p>

            <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-secondary-80/50 px-3 py-1 text-caption font-medium text-white">
              <Users
                className="size-3.5 text-secondary-20"
                aria-hidden="true"
              />
              {toPersianDigits(group.memberCount)} عضو
            </span>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

export function GroupEntryPortal() {
  const phase = useGroupEntryStore((state) => state.phase);
  const mode = useGroupEntryStore((state) => state.mode);
  const targetGroup = useGroupEntryStore((state) => state.targetGroup);
  const origin = useGroupEntryStore((state) => state.origin);
  const destinationMountedGroupId = useGroupEntryStore(
    (state) => state.destinationMountedGroupId,
  );
  const enterBridgingPhase = useGroupEntryStore(
    (state) => state.enterBridgingPhase,
  );
  const enterRevealPhase = useGroupEntryStore(
    (state) => state.enterRevealPhase,
  );
  const finishReveal = useGroupEntryStore((state) => state.finishReveal);
  const reset = useGroupEntryStore((state) => state.reset);

  const reducedMotion = useReducedMotion() ?? false;
  const isActive = phase !== 'idle' && targetGroup !== null && origin !== null;
  const activeGroupId = isActive ? targetGroup.id : null;
  const [dwellReadyGroupId, setDwellReadyGroupId] = useState<string | null>(
    null,
  );
  const bridgeDwellReady =
    activeGroupId !== null && dwellReadyGroupId === activeGroupId;

  // Step 1: Spread the droplet across the viewport, then switch routes behind the full-bleed world.
  useEffect(() => {
    if (!activeGroupId) {
      return;
    }

    const timings = reducedMotion ? REDUCED_TIMING_MS : ENTRY_TIMING_MS;

    const bridgeTimer = window.setTimeout(() => {
      setDwellReadyGroupId(null);
      enterBridgingPhase();
    }, timings.bridgeAt);

    const safetyTimer = window.setTimeout(() => {
      reset();
    }, timings.safetyAt);

    const handlePopState = () => {
      reset();
    };
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.clearTimeout(bridgeTimer);
      window.clearTimeout(safetyTimer);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [activeGroupId, reducedMotion, enterBridgingPhase, finishReveal, reset]);

  // Step 2: Ensure a brief dive dwell before passing through into the group workspace.
  useEffect(() => {
    if (phase !== 'bridging' || !activeGroupId) {
      return;
    }

    const timings = reducedMotion ? REDUCED_TIMING_MS : ENTRY_TIMING_MS;
    const dwellTimer = window.setTimeout(() => {
      setDwellReadyGroupId(activeGroupId);
    }, timings.minBridgeDwell);

    return () => {
      window.clearTimeout(dwellTimer);
    };
  }, [phase, activeGroupId, reducedMotion]);

  // Step 3: Reveal ONLY after GroupLayout has actually mounted in the DOM.
  useEffect(() => {
    if (
      phase === 'bridging' &&
      bridgeDwellReady &&
      activeGroupId !== null &&
      destinationMountedGroupId === activeGroupId
    ) {
      enterRevealPhase();
    }
  }, [
    phase,
    bridgeDwellReady,
    activeGroupId,
    destinationMountedGroupId,
    enterRevealPhase,
  ]);

  // Step 4: Unmount overlay once the pass-through fade completes.
  useEffect(() => {
    if (phase !== 'revealing') {
      return;
    }

    const timings = reducedMotion ? REDUCED_TIMING_MS : ENTRY_TIMING_MS;
    const finishTimer = window.setTimeout(() => {
      finishReveal();
    }, timings.revealDuration);

    return () => {
      window.clearTimeout(finishTimer);
    };
  }, [phase, reducedMotion, finishReveal]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isActive && (
        <DropletPortalContent
          key={targetGroup.id}
          group={targetGroup}
          phase={phase}
          mode={mode}
          origin={origin}
          reducedMotion={reducedMotion}
        />
      )}
    </AnimatePresence>,
    document.body,
  );
}

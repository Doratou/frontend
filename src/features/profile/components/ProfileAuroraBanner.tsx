import { motion, useReducedMotion } from 'motion/react';

/**
 * Code-drawn, animated aurora banner matching `hero-banner.webp`:
 * deep indigo sky, organic multi-keyframe flowing lavender silk ribbons,
 * drifting corner glows, twinkling sparkles, and a curved bottom edge with
 * a luminous rim and soft lavender aura fading into the white card below.
 */

type Ribbon = {
  frames: [string, string, string, string];
  fill: string;
  opacity: number;
  duration: number;
  delay?: number;
};

const RIBBONS: Ribbon[] = [
  // Left tall ribbon — undulating crest travels smoothly right and back
  {
    frames: [
      'M0 24 C 68 64, 102 146, 172 186 C 264 238, 382 262, 536 290 L536 370 L0 370 Z',
      'M0 44 C 92 72, 134 128, 212 178 C 296 232, 404 268, 536 292 L536 370 L0 370 Z',
      'M0 16 C 54 84, 88 164, 158 198 C 254 246, 372 256, 536 286 L536 370 L0 370 Z',
      'M0 24 C 68 64, 102 146, 172 186 C 264 238, 382 262, 536 290 L536 370 L0 370 Z',
    ],
    fill: 'url(#hero-ribbon-lilac)',
    opacity: 0.42,
    duration: 13,
  },
  // Left lower ribbon — counter-phase silk drift
  {
    frames: [
      'M0 98 C 82 96, 134 156, 214 188 C 304 224, 424 252, 576 292 L576 370 L0 370 Z',
      'M0 118 C 66 122, 122 142, 198 184 C 288 234, 412 258, 576 295 L576 370 L0 370 Z',
      'M0 88 C 102 88, 158 168, 240 198 C 328 228, 438 248, 576 289 L576 370 L0 370 Z',
      'M0 98 C 82 96, 134 156, 214 188 C 304 224, 424 252, 576 292 L576 370 L0 370 Z',
    ],
    fill: 'url(#hero-ribbon-violet)',
    opacity: 0.38,
    duration: 16,
    delay: 0.8,
  },
  // Right tall ribbon — sweeping aurora arc
  {
    frames: [
      'M1024 94 C 962 144, 902 186, 822 212 C 722 246, 622 270, 470 296 L470 370 L1024 370 Z',
      'M1024 76 C 942 128, 876 174, 792 204 C 698 238, 604 274, 470 298 L470 370 L1024 370 Z',
      'M1024 114 C 968 162, 916 198, 842 222 C 738 254, 628 266, 470 294 L470 370 L1024 370 Z',
      'M1024 94 C 962 144, 902 186, 822 212 C 722 246, 622 270, 470 296 L470 370 L1024 370 Z',
    ],
    fill: 'url(#hero-ribbon-lilac)',
    opacity: 0.42,
    duration: 14.5,
    delay: 0.4,
  },
  // Right lower ribbon — flowing cross-wave
  {
    frames: [
      'M1024 148 C 942 186, 862 198, 762 204 C 682 208, 602 258, 492 300 L492 370 L1024 370 Z',
      'M1024 166 C 954 198, 882 214, 788 218 C 698 222, 606 254, 492 302 L492 370 L1024 370 Z',
      'M1024 134 C 928 176, 846 184, 744 194 C 668 202, 594 264, 492 298 L492 370 L1024 370 Z',
      'M1024 148 C 942 186, 862 198, 762 204 C 682 208, 602 258, 492 300 L492 370 L1024 370 Z',
    ],
    fill: 'url(#hero-ribbon-violet)',
    opacity: 0.36,
    duration: 17.5,
    delay: 1.2,
  },
  // Bright violet band right above the bottom curve — gentle traveling swell
  {
    frames: [
      'M0 182 C 196 238, 378 296, 512 296 C 682 296, 862 246, 1024 186 L1024 370 L0 370 Z',
      'M0 188 C 214 248, 396 300, 526 298 C 692 294, 850 242, 1024 180 L1024 370 L0 370 Z',
      'M0 176 C 180 232, 362 298, 498 300 C 668 302, 874 252, 1024 192 L1024 370 L0 370 Z',
      'M0 182 C 196 238, 378 296, 512 296 C 682 296, 862 246, 1024 186 L1024 370 L0 370 Z',
    ],
    fill: 'url(#hero-band)',
    opacity: 0.72,
    duration: 12,
  },
];

// Bottom edge of the purple aurora banner (clips the purple sky + ribbons)
const BANNER_CLIP_FRAMES: [string, string, string] = [
  'M-10 -10 H1034 V206 C 862 266, 690 314, 512 314 C 380 314, 200 264, -10 202 Z',
  'M-10 -10 H1034 V209 C 856 268, 686 316, 516 316 C 386 316, 206 266, -10 205 Z',
  'M-10 -10 H1034 V206 C 862 266, 690 314, 512 314 C 380 314, 200 264, -10 202 Z',
];

// Glowing rim stroke tracing the bottom curve
const RIM_CURVE_FRAMES: [string, string, string] = [
  'M-10 202 C 200 264, 380 314, 512 314 C 690 314, 862 266, 1034 206',
  'M-10 205 C 206 266, 386 316, 516 316 C 686 316, 856 268, 1034 209',
  'M-10 202 C 200 264, 380 314, 512 314 C 690 314, 862 266, 1034 206',
];

// Same curve, extended well past the viewBox so the feathered mask never
// fades the left/right/top edges - only the curved bottom edge dissolves.
const BANNER_MASK_FRAMES: [string, string, string] = [
  'M-80 -80 H1104 V206 C 862 266, 690 314, 512 314 C 380 314, 200 264, -80 202 Z',
  'M-80 -80 H1104 V209 C 856 268, 686 316, 516 316 C 386 316, 206 266, -80 205 Z',
  'M-80 -80 H1104 V206 C 862 266, 690 314, 512 314 C 380 314, 200 264, -80 202 Z',
];

const SPARKLES = [
  { x: 125, y: 78, size: 9, delay: 0, duration: 3.4 },
  { x: 205, y: 140, size: 8, delay: 1.2, duration: 4.0 },
  { x: 245, y: 60, size: 5, delay: 0.6, duration: 3.0 },
  { x: 780, y: 42, size: 5, delay: 1.8, duration: 3.6 },
  { x: 853, y: 73, size: 8, delay: 0.3, duration: 3.8 },
  { x: 975, y: 48, size: 9, delay: 2.1, duration: 3.3 },
  { x: 800, y: 128, size: 4, delay: 1.5, duration: 4.2 },
  { x: 290, y: 100, size: 3.5, delay: 2.6, duration: 3.5 },
] as const;

export function ProfileAuroraBanner() {
  const reduceMotion = useReducedMotion();

  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 hidden h-[212px] overflow-hidden rounded-t-[24px] sm:block"
    >
      <svg
        viewBox="0 0 1024 370"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <radialGradient id="hero-sky" cx="50%" cy="0%" r="85%">
            <stop offset="0%" stopColor="#1e1466" />
            <stop offset="45%" stopColor="#2c1d8f" />
            <stop offset="78%" stopColor="#4a2fc4" />
            <stop offset="100%" stopColor="#6d42e6" />
          </radialGradient>
          <radialGradient id="hero-glow-left" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#c08cff" stopOpacity="0.78" />
            <stop offset="55%" stopColor="#9d6bff" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hero-glow-right" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f3e8ff" stopOpacity="0.72" />
            <stop offset="50%" stopColor="#c084fc" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hero-aurora-shimmer" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.32" />
            <stop offset="50%" stopColor="#6366f1" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hero-ribbon-lilac" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c9adff" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
          <linearGradient id="hero-ribbon-violet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a47cff" />
            <stop offset="100%" stopColor="#7c4dff" />
          </linearGradient>
          <linearGradient id="hero-band" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8f63ff" />
            <stop offset="100%" stopColor="#b18cff" />
          </linearGradient>
          <filter
            id="hero-aura-glow"
            x="-10%"
            y="-20%"
            width="120%"
            height="170%"
          >
            <feGaussianBlur stdDeviation="20" />
          </filter>
          <filter
            id="hero-rim-blur"
            x="-10%"
            y="-60%"
            width="120%"
            height="220%"
          >
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <filter
            id="hero-mask-feather"
            filterUnits="userSpaceOnUse"
            x="-120"
            y="-120"
            width="1264"
            height="620"
          >
            <feGaussianBlur stdDeviation="11" />
          </filter>
          <filter
            id="hero-ribbon-blur"
            x="-5%"
            y="-5%"
            width="110%"
            height="110%"
          >
            <feGaussianBlur stdDeviation="1.8" />
          </filter>

          {/* Feathered mask: the purple sky dissolves softly into the white card */}
          <mask
            id="hero-curve-mask"
            maskUnits="userSpaceOnUse"
            x="-20"
            y="-20"
            width="1064"
            height="420"
          >
            <motion.path
              d={BANNER_MASK_FRAMES[0]}
              fill="#ffffff"
              filter="url(#hero-mask-feather)"
              animate={reduceMotion ? undefined : { d: BANNER_MASK_FRAMES }}
              transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            />
          </mask>
        </defs>

        {/* Wide, soft lavender aura spilling downward onto the white card */}
        <motion.path
          d={BANNER_CLIP_FRAMES[0]}
          fill="#8b5cf6"
          opacity={0.4}
          transform="translate(0, 10)"
          filter="url(#hero-aura-glow)"
          animate={reduceMotion ? undefined : { d: BANNER_CLIP_FRAMES }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Purple sky & aurora ribbons, feathered along the sweeping bottom curve */}
        <g mask="url(#hero-curve-mask)">
          <rect width="1024" height="370" fill="url(#hero-sky)" />

          <motion.ellipse
            cx="512"
            cy="70"
            rx="260"
            ry="95"
            fill="url(#hero-aurora-shimmer)"
            animate={
              reduceMotion
                ? undefined
                : {
                    cx: [360, 660, 360],
                    cy: [60, 95, 60],
                    opacity: [0.45, 0.9, 0.45],
                  }
            }
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          />

          <motion.ellipse
            cx="34"
            cy="86"
            rx="200"
            ry="155"
            fill="url(#hero-glow-left)"
            animate={
              reduceMotion
                ? undefined
                : {
                    cx: [18, 68, 18],
                    cy: [74, 112, 74],
                    rx: [185, 225, 185],
                    opacity: [0.65, 1, 0.65],
                  }
            }
            transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.ellipse
            cx="996"
            cy="114"
            rx="180"
            ry="145"
            fill="url(#hero-glow-right)"
            animate={
              reduceMotion
                ? undefined
                : {
                    cx: [1010, 958, 1010],
                    cy: [102, 142, 102],
                    rx: [165, 210, 165],
                    opacity: [0.6, 1, 0.6],
                  }
            }
            transition={{
              duration: 13,
              delay: 1.4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {RIBBONS.map((ribbon, index) => (
            <motion.path
              key={index}
              d={ribbon.frames[0]}
              fill={ribbon.fill}
              opacity={ribbon.opacity}
              filter="url(#hero-ribbon-blur)"
              animate={reduceMotion ? undefined : { d: ribbon.frames }}
              transition={{
                duration: ribbon.duration,
                delay: ribbon.delay ?? 0,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </g>

        {/* Faint luminous haze hugging the curve instead of a hard rim line */}
        <motion.path
          d={RIM_CURVE_FRAMES[0]}
          fill="none"
          stroke="#e9ddff"
          strokeWidth={16}
          opacity={0.5}
          filter="url(#hero-rim-blur)"
          animate={reduceMotion ? undefined : { d: RIM_CURVE_FRAMES }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>

      {/* Round twinkling sparkles */}
      {SPARKLES.map((star, index) => (
        <motion.span
          key={index}
          style={{
            left: `${(star.x / 1024) * 100}%`,
            top: `${(star.y / 370) * 100}%`,
            width: star.size * 2,
            height: star.size * 2,
          }}
          animate={
            reduceMotion
              ? undefined
              : {
                  opacity: [0.25, 1, 0.25],
                  scale: [0.72, 1.18, 0.72],
                  rotate: [0, 18, 0],
                }
          }
          transition={{
            duration: star.duration,
            delay: star.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2"
        >
          <span className="absolute inset-0 rounded-full bg-[#d8b4fe]/45 blur-[3px]" />
          <svg
            viewBox="0 0 24 24"
            className="relative size-full fill-white drop-shadow-[0_0_4px_rgba(233,213,255,0.95)]"
          >
            <path d="M12 0 L13.4 10.6 L24 12 L13.4 13.4 L12 24 L10.6 13.4 L0 12 L10.6 10.6 Z" />
          </svg>
        </motion.span>
      ))}

      <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
    </div>
  );
}

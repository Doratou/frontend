export interface Planet {
  angle: number;
  size: string;
  color: string;
  glow: string;
  moon?: boolean;
}

export interface Orbit {
  size: number;
  duration: number;
  direction: 1 | -1;
  style: 'dotted' | 'line';
  planets: readonly Planet[];
}

export const orbits: readonly Orbit[] = [
  {
    size: 98,
    duration: 70,
    direction: 1,
    style: 'dotted',
    planets: [
      {
        angle: -40,
        size: 'size-7 sm:size-8',
        color: 'bg-accent-40',
        glow: 'shadow-[0_0_22px_6px] shadow-accent-40/50',
        moon: true,
      },
      {
        angle: 24,
        size: 'size-3 sm:size-3.5',
        color: 'bg-primary-30',
        glow: 'shadow-[0_0_12px_3px] shadow-primary-30/60',
      },
    ],
  },
  {
    size: 82,
    duration: 44,
    direction: -1,
    style: 'line',
    planets: [
      {
        angle: 168,
        size: 'size-5 sm:size-6',
        color: 'bg-secondary-50',
        glow: 'shadow-[0_0_18px_5px] shadow-secondary-50/50',
        moon: true,
      },
    ],
  },
  {
    size: 114,
    duration: 120,
    direction: 1,
    style: 'line',
    planets: [
      {
        angle: 100,
        size: 'size-3.5 sm:size-4',
        color: 'bg-primary-40',
        glow: 'shadow-[0_0_14px_4px] shadow-primary-40/50',
      },
      {
        angle: 292,
        size: 'size-2.5',
        color: 'bg-accent-30',
        glow: 'shadow-[0_0_10px_3px] shadow-accent-30/60',
      },
    ],
  },
];

export const stars = [
  { left: '8%', top: '18%', delay: 0 },
  { left: '90%', top: '30%', delay: 1.2 },
  { left: '16%', top: '82%', delay: 2.1 },
  { left: '82%', top: '86%', delay: 0.7 },
  { left: '50%', top: '2%', delay: 1.7 },
  { left: '3%', top: '52%', delay: 2.8 },
] as const;

export function planetPosition(angle: number) {
  const radians = (angle * Math.PI) / 180;
  return {
    left: `${50 + 50 * Math.cos(radians)}%`,
    top: `${50 + 50 * Math.sin(radians)}%`,
  };
}

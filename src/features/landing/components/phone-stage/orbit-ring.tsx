import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { planetPosition, type Orbit } from './orbit-data';

export function OrbitRing({
  orbit,
  light,
  animate,
}: {
  orbit: Orbit;
  light: boolean;
  animate: boolean;
}) {
  const offset = (100 - orbit.size) / 2;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{
        width: `${orbit.size}%`,
        height: `${orbit.size}%`,
        left: `${offset}%`,
        top: `${offset}%`,
      }}
      animate={
        animate
          ? {
              transform: [
                'rotate(0deg)',
                `rotate(${360 * orbit.direction}deg)`,
              ],
            }
          : undefined
      }
      transition={{
        duration: orbit.duration,
        ease: 'linear',
        repeat: Infinity,
      }}
    >
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 size-full overflow-visible"
      >
        <circle
          cx="50"
          cy="50"
          r="50"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth={orbit.style === 'dotted' ? 0.9 : 0.35}
          strokeDasharray={orbit.style === 'dotted' ? '0 4.2' : undefined}
          vectorEffect="non-scaling-stroke"
          className={cn(
            orbit.style === 'dotted'
              ? light
                ? 'text-primary-30'
                : 'text-primary-30/70'
              : light
                ? 'text-primary-30/60'
                : 'text-primary-30/35',
          )}
        />
      </svg>
      {orbit.planets.map((planet) => (
        <span
          key={planet.angle}
          className={cn(
            'absolute -translate-x-1/2 -translate-y-1/2 rounded-full',
            planet.size,
            planet.color,
            planet.glow,
          )}
          style={planetPosition(planet.angle)}
        >
          {planet.moon && (
            <motion.span
              className="absolute -inset-[110%]"
              animate={
                animate
                  ? { transform: ['rotate(0deg)', 'rotate(-360deg)'] }
                  : undefined
              }
              transition={{ duration: 7, ease: 'linear', repeat: Infinity }}
            >
              <span className="absolute top-0 left-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
            </motion.span>
          )}
        </span>
      ))}
    </motion.div>
  );
}
